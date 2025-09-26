// src/State/appStore.ts
import { create } from 'zustand'

/* ===== Types ===== */
export type RoleOpt =
  | 'ALL_ROLES'
  | 'Realtor'
  | 'General Contractor'
  | 'Business Owner'
  | 'Lender'
  | 'Real Estate Investor'

export type TaskStatus = 'pending' | 'completed' | 'snoozed'
export type Task = { id: string; title: string; due: string; notes?: string; status: TaskStatus }

export type Listing = {
  id: string
  kind: 'mls' | 'fsbo'
  address: string
  city: string
  state: string
  zip: string
  price: number
  beds: number
  baths: number
  sqft: number

  // upgraded for Admin (still fine for the rest of the app)
  photos: { url: string }[]                 // use {url} objects so Admin can manage main photo, etc.
  mainPhotoIndex?: number                   // which photo is “main”
  description?: string
  mls?: string                              // for MLS listings
  expires?: string
  status?: 'active' | 'expired' | 'not_renewing'

  // optional rich details (FSBO template + general)
  details?: {
    type?: string
    yearBuilt?: number
    lotSizeSqft?: number
    stories?: number
    garage?: string
    hvac?: string
    flooring?: string
    fireplace?: boolean
    primarySuite?: string
    kitchen?: string
    otherRooms?: string
    backyard?: string
    pool?: string
    roof?: string
    subdivision?: string
    schoolDistrict?: string
    nearby?: string
    price?: number
    taxesAnnual?: number
    hoaAnnual?: number
    sellerName?: string
    sellerContact?: string
    notes?: string
  }
}

export type PipelineStatus = 'Conversation' | 'Appointments' | 'Client' | 'Under Contract' | 'Sold' | 'Nurture'
export type PipelineItem = { id: string; name: string; phone: string; status: PipelineStatus }

export type Playbook = { id: string; title: string; role: Exclude<RoleOpt,'ALL_ROLES'>; mode: 'on' | 'off' | 'scheduled' }

export type Contact = { id: string; name: string; email: string; phone?: string; tags?: string[]; role?: string }

export type Template = {
  id: string; kind: 'email' | 'marketing' | 'playbook';
  role: Exclude<RoleOpt, 'ALL_ROLES'>;
  title: string; body: string;
}

export type Group = { id: string; name: string; memberIds: string[]; contactIds: string[] }

type User = {
  id: string; name: string;
  roles: Array<Exclude<RoleOpt,'ALL_ROLES'>>;
  socials: { facebook?: boolean; linkedin?: boolean };
  profile: {
    redirectToWebsite: boolean
    websiteUrl?: string
    profileTemplate: 'Classic' | 'Modern'
    rolesEnabled: Array<Exclude<RoleOpt,'ALL_ROLES'>> // which roles the user wants visible
  }
}

/* ===== Store ===== */
type Store = {
  currentUser: User
  rolePref: RoleOpt
  setRolePref: (r: RoleOpt) => void

  tasks: Task[]
  addTask: (t: Omit<Task,'id'>) => void
  updateTask: (id: string, patch: Partial<Task>) => void
  removeTask: (id: string) => void

  pipeline: PipelineItem[]
  updatePipelineItem: (id: string, patch: Partial<PipelineItem>) => void

  playbooks: Playbook[]
  setPlaybookMode: (id: string, mode: Playbook['mode']) => void

  contacts: Contact[]
  membersDirectory: Contact[]

  templates: Template[]
  upsertTemplate: (tpl: Partial<Template> & { id?: string }) => string

  groups: Group[]
  saveGroup: (name: string, memberIds: string[], contactIds: string[]) => string

  // Listings (Admin + public search mock)
  listings: Listing[]         // canonical source (both MLS + FSBO)
  fsboListings: Listing[]     // derived for back-compat with FSBO pages
  favorites: string[]         // listing ids (works for both kinds)
  toggleFavorite: (listingId: string) => void

  // Admin edits (mock persistence)
  upsertListing: (l: Partial<Listing> & { id?: string; kind: 'mls' | 'fsbo' }) => string
  updateListing: (id: string, patch: Partial<Listing>) => void
  removeListing: (id: string) => void

  resetAll: () => void
}

/* ===== Helpers ===== */
function id(prefix: string='id') { return `${prefix}_${Math.random().toString(36).slice(2,9)}` }
const today = '2026-09-17'
const img = (seed: string|number)=>({ url: `https://picsum.photos/seed/${seed}/800/500` })

/* ===== Seed ===== */
const seedListings: Listing[] = [
  // Detailed FSBO sample (Plano)
  {
    id: id('fsbo'),
    kind: 'fsbo',
    address: '5949 Davenhill Drive',
    city: 'Plano',
    state: 'TX',
    zip: '75093',
    price: 749900,
    beds: 4,
    baths: 3.5,
    sqft: 3205,
    photos: [img('plano1'), img('plano2'), img('plano3'), img('plano4'), img('plano5'), img('plano6')],
    mainPhotoIndex: 0,
    description: 'Willow Bend neighborhood, updated roof, pool & spa.',
    status: 'active',
    details: {
      type: 'Single Family Home',
      yearBuilt: 1991,
      lotSizeSqft: 8276,
      stories: 2,
      garage: '2-car attached',
      hvac: 'Central HVAC',
      primarySuite: 'Large with ensuite bathroom',
      kitchen: 'Granite counters, stainless appliances, breakfast nook',
      flooring: 'Hardwood, tile, carpet',
      fireplace: true,
      otherRooms: 'Formal dining, family room, game room, office',
      backyard: 'Fenced yard, patio, mature landscaping',
      pool: 'In-ground pool with spa',
      roof: 'Composition shingles (recently replaced)',
      subdivision: 'Willow Bend neighborhood',
      schoolDistrict: 'Plano ISD',
      nearby: 'Shopping, restaurants, major highways',
      price: 749900,
      taxesAnnual: 9850,
      hoaAnnual: 720,
      notes: 'Roof recently done, W/D included, water heater 2005, AC 2022',
    },
  },

  // MLS examples & more cities (alphabetize by city easily)
  { id:id('mls'), kind:'mls', address:'123 Oak St', city:'Apex',       state:'NC', zip:'27502', price:475000, beds:3, baths:2,   sqft:1780, photos:[img(1),img(2)], description:'Charming bungalow near downtown.', mls:'MLS#118540', expires:'2026-10-01', status:'active' },
  { id:id('mls'), kind:'mls', address:'900 Lakeview Dr', city:'Apex',   state:'NC', zip:'27502', price:512000, beds:4, baths:2.5, sqft:2100, photos:[img(3),img(4)], description:'Lake access, trails nearby.',      mls:'MLS#118541', status:'active' },

  { id:id('mls'), kind:'mls', address:'47 Meadow Ln',   city:'Brookfield', state:'WI', zip:'53005', price:589000, beds:4, baths:2.5, sqft:2300, photos:[img(5),img(6)], description:'Quiet street, fenced yard.', mls:'MLS#365221', status:'active' },
  { id:id('mls'), kind:'mls', address:'5 Riverbend Ln', city:'Brookfield', state:'WI', zip:'53005', price:615000, beds:4, baths:3,   sqft:2450, photos:[img(7),img(8)], description:'Near parks & schools.', mls:'MLS#441122', status:'active' },

  { id:id('mls'), kind:'mls', address:'55 Pine Ave',    city:'Cary',    state:'NC', zip:'27513', price:585000, beds:4, baths:3,   sqft:2300, photos:[img(9),img(10)], description:'Great schools & cul-de-sac.' , mls:'MLS#492233', expires:'2026-10-15', status:'active' },
  { id:id('mls'), kind:'mls', address:'81 Garden Pl',   city:'Cary',    state:'NC', zip:'27519', price:629000, beds:5, baths:3.5, sqft:2800, photos:[img(11),img(12)], description:'Walkable to greenway.',       mls:'MLS#552211', status:'active' },

  { id:id('mls'), kind:'mls', address:'222 Bay St',     city:'Tampa',   state:'FL', zip:'33602', price:699000, beds:3, baths:2.5, sqft:2200, photos:[img(13),img(14)], description:'Bayshore views.',  mls:'MLS#778899', status:'active' },

  { id:id('mls'), kind:'mls', address:'660 Hilltop Trl', city:'Raleigh', state:'NC', zip:'27607', price:525000, beds:3, baths:2.5, sqft:1950, photos:[img(15),img(16)], description:'Close to NCSU & Village District.', mls:'MLS#776655', status:'active' },

  { id:id('mls'), kind:'mls', address:'777 Sunset Blvd', city:'Los Angeles', state:'CA', zip:'90069', price:1500000, beds:3, baths:3, sqft:2600, photos:[img(17),img(18)], description:'Views for days.', mls:'MLS#902010', status:'active' },
  { id:id('mls'), kind:'mls', address:'9 Ocean Way',     city:'San Diego',   state:'CA', zip:'92109', price:1295000, beds:4, baths:3, sqft:2400, photos:[img(19),img(20)], description:'Beach life.',    mls:'MLS#220031', status:'active' },

  // More Plano (so city filter/scroll works well)
  { id:id('mls'), kind:'mls', address:'14 Willow Rd', city:'Plano', state:'TX', zip:'75024', price:689000, beds:4, baths:3, sqft:2550, photos:[img('pl2a'),img('pl2b')], description:'Updated kitchen.', mls:'MLS#445566', status:'active' },
  { id:id('mls'), kind:'mls', address:'305 Elm Dr',   city:'Plano', state:'TX', zip:'75074', price:469000, beds:3, baths:2, sqft:1750, photos:[img('pl3a'),img('pl3b')], description:'Great starter home.', mls:'MLS#990011', status:'active' },

  // Riverton UT
  { id:id('mls'), kind:'mls', address:'33 Cedar St',   city:'Riverton', state:'UT', zip:'84065', price:549000, beds:4, baths:2.5, sqft:2200, photos:[img('riv1'),img('riv2')], description:'Quiet cul-de-sac.', mls:'MLS#113355', status:'active' },

  // FSBO examples besides Plano
  { id:id('fsbo'), kind:'fsbo', address:'47 Meadow Ln', city:'Durham', state:'NC', zip:'27703', price:449000, beds:4, baths:2.5, sqft:2100, photos:[img('fsbo1'),img('fsbo2')], description:'Owner listed; fenced yard.', status:'active' },
]

const initial = {
  currentUser: {
    id: 'u1',
    name: 'Jordan Member',
    roles: ['Realtor','General Contractor','Lender','Real Estate Investor'],
    socials: { facebook: true, linkedin: false },
    profile: {
      redirectToWebsite: false,
      websiteUrl: 'https://example-broker-site.test/jordan',
      profileTemplate: 'Modern',
      rolesEnabled: ['Realtor','General Contractor','Real Estate Investor'],
    }
  },
  rolePref: (localStorage.getItem('role.pref') as RoleOpt) || 'ALL_ROLES',

  tasks: [
    { id: id('t'), title:'Call new lead from open house', due: today, status:'pending' },
    { id: id('t'), title:'Prepare CMA for 123 Oak St',    due:'2026-09-18', status:'pending' },
    { id: id('t'), title:'Confirm showing schedule',       due:'2026-09-18', status:'pending' },
    { id: id('t'), title:'Send listing agreement draft',   due:'2026-09-19', status:'pending' },
  ],

  pipeline: [
    { id:id('p'), name:'Alex Rivera',  phone:'(919) 555-0142', status:'Conversation' },
    { id:id('p'), name:'Chris Morgan', phone:'(919) 555-1111', status:'Appointments' },
    { id:id('p'), name:'Leslie Shaw',  phone:'(919) 555-2222', status:'Client' },
    { id:id('p'), name:'Maya Flores',  phone:'(919) 555-3333', status:'Under Contract' },
    { id:id('p'), name:'Liam Reed',    phone:'(919) 555-4444', status:'Sold' },
    { id:id('p'), name:'Amir Khan',    phone:'(919) 555-5555', status:'Nurture' },
  ],

  playbooks: [
    { id:id('pb'), title:'Open House Weekend Plan',        role:'Realtor',             mode:'on' },
    { id:id('pb'), title:'New Buyer Onboarding',           role:'Realtor',             mode:'off' },
    { id:id('pb'), title:'Pre-Con Checklist',              role:'General Contractor',  mode:'scheduled' },
  ],

  contacts: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((L, i) => ({
    id: id('c'),
    name: `${L}—Sample Contact`,
    email: `${L.toLowerCase()}@example.com`,
    phone: `(919) 555-${String(1000 + i).padStart(4,'0')}`,
    role: ['Buyer','Seller','Investor'][i%3],
    tags: i%2 ? ['hot'] : ['warm'],
  })),

  membersDirectory: Array.from({length: 30}).map((_,i) => ({
    id: id('m'),
    name: `Member ${i+1}`,
    email: `member${i+1}@platform.test`,
    phone: `(919) 777-${String(1000+i).padStart(4,'0')}`,
    role: ['Realtor','General Contractor','Business Owner','Lender'][i%4],
    tags: ['plumber','roofer','photography','stager','lender'][i%5].split(),
  })),

  templates: [
    { id:id('tpl'), kind:'email',    role:'Realtor',            title:'Welcome to your new home', body:'Hi {{firstName}}, congrats on your new home…' },
    { id:id('tpl'), kind:'marketing',role:'Realtor',            title:'Fall Market Update',       body:'Subject: Fall Market Trends…' },
    { id:id('tpl'), kind:'playbook', role:'Realtor',            title:'60-Day Nurture Sequence',  body:'Step 1: Day 1 email…' },
    { id:id('tpl'), kind:'email',    role:'General Contractor', title:'Proposal Follow-up',       body:'Hi {{firstName}}, checking in on the proposal…' },
    { id:id('tpl'), kind:'playbook', role:'General Contractor', title:'Change Order Mgmt',        body:'CO workflow…' },
  ],

  groups: [] as Group[],

  listings: seedListings,
  fsboListings: seedListings.filter(l => l.kind === 'fsbo'),
  favorites: [] as string[],
} as const

/* ===== Store Impl ===== */
export const useAppStore = create<Store>((set, get) => ({
  ...initial,

  setRolePref: (r) => { localStorage.setItem('role.pref', r); set({ rolePref: r }) },

  addTask: (t) => set(s => ({ tasks: [{ id:id('t'), ...t }, ...s.tasks] })),
  updateTask: (id, patch) => set(s => ({ tasks: s.tasks.map(x => x.id===id ? { ...x, ...patch } : x) })),
  removeTask: (id) => set(s => ({ tasks: s.tasks.filter(x => x.id !== id) })),

  updatePipelineItem: (id, patch) => set(s => ({ pipeline: s.pipeline.map(p => p.id===id ? { ...p, ...patch } : p) })),

  setPlaybookMode: (id, mode) => set(s => ({ playbooks: s.playbooks.map(pb => pb.id===id ? { ...pb, mode } : pb) })),

  upsertTemplate: (tpl) => {
    const existing = get().templates
    if (tpl.id) {
      set({ templates: existing.map(t => t.id===tpl.id ? { ...t, ...tpl } as Template : t) })
      return tpl.id
    }
    const nid = id('tpl')
    set({ templates: [{ ...(tpl as Omit<Template,'id'>), id: nid } as Template, ...existing] })
    return nid
  },

  saveGroup: (name, memberIds, contactIds) => {
    const gid = id('grp')
    const next: Group = { id: gid, name, memberIds: Array.from(new Set(memberIds)), contactIds: Array.from(new Set(contactIds)) }
    set(s => ({ groups: [next, ...s.groups] }))
    return gid
  },

  toggleFavorite: (listingId) => set(s => {
    const has = s.favorites.includes(listingId)
    return { favorites: has ? s.favorites.filter(id => id!==listingId) : [listingId, ...s.favorites] }
  }),

  upsertListing: (l) => {
    const nid = l.id ?? id(l.kind === 'mls' ? 'mls' : 'fsbo')
    const existing = get().listings
    const full: Listing = {
      id: nid,
      kind: l.kind,
      address: l.address || 'New Address',
      city: l.city || 'City',
      state: l.state || 'ST',
      zip: l.zip || '00000',
      price: l.price ?? 0,
      beds: l.beds ?? 0,
      baths: l.baths ?? 0,
      sqft: l.sqft ?? 0,
      photos: (l.photos as {url:string}[] | undefined) ?? [img(Math.random())],
      mainPhotoIndex: typeof l.mainPhotoIndex === 'number' ? l.mainPhotoIndex : 0,
      description: l.description ?? '',
      mls: l.kind==='mls' ? (l.mls || 'MLS# TBD') : undefined,
      expires: l.expires,
      status: l.status ?? 'active',
      details: l.details ?? {},
    }
    const nextAll = [full, ...existing.filter(x=>x.id!==nid)]
    set({
      listings: nextAll,
      fsboListings: nextAll.filter(x=>x.kind==='fsbo'),
    })
    return nid
  },

  updateListing: (idToUpdate, patch) => {
    const all = get().listings
    const nextAll = all.map(l => l.id === idToUpdate ? { ...l, ...patch } : l)
    set({
      listings: nextAll,
      fsboListings: nextAll.filter(x=>x.kind==='fsbo'),
    })
  },

  removeListing: (idToRemove) => {
    const nextAll = get().listings.filter(l => l.id !== idToRemove)
    set({
      listings: nextAll,
      fsboListings: nextAll.filter(x=>x.kind==='fsbo'),
      favorites: get().favorites.filter(fid => fid !== idToRemove),
    })
  },

  resetAll: () => set({ ...initial }),
}))
