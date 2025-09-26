// src/i18n/i18n.tsx
import { createContext, useContext, useMemo, useState } from 'react'

type Lang = 'en' | 'es'
type Dictionary = Record<string, string>
type Catalog = Record<Lang, Dictionary>

const catalog: Catalog = {
  en: {
    // nav / header
    brand: 'ConnectAPro',
    nav_post_job: 'Post a Job',
    nav_public_jobs: 'Job Opportunities',
    nav_how_it_works: 'How It Works',
    nav_my_jobs: 'My Jobs',
    nav_my_profile: 'My Profile',
    role_current: 'Current',
    role_visitor: 'Visitor',
    role_business: 'Business',
    role_premium: 'Premium',
    role_logout: 'Logout',

    // hero + search
    hero_title: 'Find trusted pros for any home project',
    hero_sub: 'Post your job privately and get a ranked list of nearby, available professionals.',
    search_service_ph: 'What service do you need?',
    search_zip_ph: 'ZIP code',
    search_cta: 'Find Pros',

    // how it works
    how_title: 'How it works',
    how_1_t: 'Tell us what you need',
    how_1_d: 'Describe your project and timing. Your contact info stays private.',
    how_2_t: 'See ranked matches',
    how_2_d: 'We sort by distance, availability, ratings, and more.',
    how_3_t: 'Message or book',
    how_3_d: 'Reach out when you’re ready. Pros never see your info until you initiate.',

    // popular / explore
    popular_title: 'Popular projects',
    explore_title: 'Explore categories',

    // why choose
    why_title: 'Why choose ConnectAPro',
    why_privacy_t: 'Private by default',
    why_privacy_d: 'Your personal details are never shown to pros until you initiate contact.',
    why_quality_t: 'Quality first',
    why_quality_d: 'Pros ranked by distance, availability, reviews, and responsiveness.',
    why_sched_t: 'Simple scheduling',
    why_sched_d: 'Request appointments right from your matches — track everything in one place.',

    // faq
    faq_title: 'Frequently asked questions',
    faq_q1: 'Is posting a job free?',
    faq_a1: 'Yes. Posting is free for homeowners. You’ll be asked to create a free Basic account to view your ranked matches.',
    faq_q2: 'Do pros see my personal info?',
    faq_a2: 'No. Your contact info remains private. Pros only see job details. When you message or book, your info is shared securely.',
    faq_q3: 'How are pros ranked?',
    faq_a3: 'We consider proximity, availability, verified reviews, responsiveness, and more to surface the best fit.',

    // cta
    cta_title: 'Ready to get started?',
    cta_sub: 'Post your job for free. See ranked matches. Contact when you’re ready.',
    cta_post: 'Post a Job',
    cta_ref: 'Referral Tools',

    // post job page
    post_title: 'Post a Job',
    post_intro: 'Describe your project. You can simply Post Job, or choose Show Professionals to see nearby, available pros.',
    post_cat_label: 'Category / Service',
    post_cat_ph: 'e.g., Roofing, EV charger install',
    post_desc_label: 'Describe your need',
    post_desc_ph: 'Briefly explain the work, timing, and any details that help match you to the right pro.',
    post_zip_label: 'ZIP code',
    post_vis_label: 'Visibility',
    post_vis_private: 'Private (recommended)',
    post_vis_public: 'Public to vetted pros (no personal info shown)',
    post_btn_post: 'Post Job',
    post_btn_show: 'Show Professionals',
    post_success_t: 'Your job has been posted.',
    post_success_d: 'Manage it in My Jobs. Your info stays private until you initiate contact.',
    post_matches_t: 'Professionals near you',
    post_matches_unlocked: 'Account verified — results unlocked',
    post_public_msg: 'Your job is also visible on the opportunities board (without personal info). Pros can express interest; you decide whom to contact.',
    post_view: 'View Profile',
    post_msg: 'Message',
    post_appt: 'Request Appt',

    // validation
    v_cat: 'Please enter a service or category',
    v_desc: 'Please add at least 20 characters so pros understand the job',
    v_zip: 'ZIP must be 5 digits (e.g., 75001)',

    // footer
    foot_homeowners: 'Homeowners',
    foot_post: 'Post a job',
    foot_how: 'How it works',
    foot_pros: 'Professionals',
    foot_opps: 'Job opportunities',
    foot_ref: 'Referral tools',
    foot_company: 'Company',
    foot_about: 'About',
    foot_contact: 'Contact',
    foot_terms: 'Terms & privacy',
  },
  es: {
    brand: 'ConnectAPro',
    nav_post_job: 'Publicar un trabajo',
    nav_public_jobs: 'Oportunidades',
    nav_how_it_works: 'Cómo funciona',
    nav_my_jobs: 'Mis trabajos',
    nav_my_profile: 'Mi perfil',
    role_current: 'Actual',
    role_visitor: 'Visitante',
    role_business: 'Negocio',
    role_premium: 'Premium',
    role_logout: 'Salir',

    hero_title: 'Encuentra profesionales de confianza para cualquier proyecto del hogar',
    hero_sub: 'Publica tu trabajo de forma privada y recibe una lista clasificada de profesionales cercanos y disponibles.',
    search_service_ph: '¿Qué servicio necesitas?',
    search_zip_ph: 'Código postal',
    search_cta: 'Buscar profesionales',

    how_title: 'Cómo funciona',
    how_1_t: 'Cuéntanos qué necesitas',
    how_1_d: 'Describe tu proyecto y tiempos. Tu contacto permanece privado.',
    how_2_t: 'Ver coincidencias clasificadas',
    how_2_d: 'Ordenamos por distancia, disponibilidad, reseñas y más.',
    how_3_t: 'Mensajear o reservar',
    how_3_d: 'Contacta cuando estés listo. Tu info no se comparte hasta que inicies.',

    popular_title: 'Proyectos populares',
    explore_title: 'Explorar categorías',

    why_title: 'Por qué elegir ConnectAPro',
    why_privacy_t: 'Privado por defecto',
    why_privacy_d: 'Tus datos personales no se muestran a los profesionales hasta que tú lo decidas.',
    why_quality_t: 'Calidad primero',
    why_quality_d: 'Profesionales clasificados por distancia, disponibilidad, reseñas y respuesta.',
    why_sched_t: 'Agendado sencillo',
    why_sched_d: 'Solicita citas desde tus coincidencias y lleva control en un solo lugar.',

    faq_title: 'Preguntas frecuentes',
    faq_q1: '¿Publicar un trabajo es gratis?',
    faq_a1: 'Sí. Es gratis para propietarios. Necesitarás una cuenta Básica gratuita para ver tus coincidencias.',
    faq_q2: '¿Los profesionales ven mi información personal?',
    faq_a2: 'No. Tu información permanece privada. Solo ven los detalles del trabajo. Se comparte cuando tú inicias contacto.',
    faq_q3: '¿Cómo se clasifican los profesionales?',
    faq_a3: 'Consideramos proximidad, disponibilidad, reseñas verificadas, respuesta y más.',

    cta_title: '¿Listo para comenzar?',
    cta_sub: 'Publica gratis. Ve coincidencias. Contacta cuando quieras.',
    cta_post: 'Publicar trabajo',
    cta_ref: 'Herramientas de referidos',

    post_title: 'Publicar un trabajo',
    post_intro: 'Describe tu proyecto. Puedes solo Publicar trabajo o elegir Ver profesionales para ver opciones cercanas y disponibles.',
    post_cat_label: 'Categoría / Servicio',
    post_cat_ph: 'p.ej., Techos, instalación de cargador EV',
    post_desc_label: 'Describe tu necesidad',
    post_desc_ph: 'Explica el trabajo, tiempos y detalles que ayuden a encontrar al profesional adecuado.',
    post_zip_label: 'Código postal',
    post_vis_label: 'Visibilidad',
    post_vis_private: 'Privado (recomendado)',
    post_vis_public: 'Público para profesionales verificados (sin datos personales)',
    post_btn_post: 'Publicar trabajo',
    post_btn_show: 'Ver profesionales',
    post_success_t: 'Tu trabajo ha sido publicado.',
    post_success_d: 'Adminístralo en Mis trabajos. Tu info permanece privada.',
    post_matches_t: 'Profesionales cerca de ti',
    post_matches_unlocked: 'Cuenta verificada — resultados disponibles',
    post_public_msg: 'Tu trabajo también es visible en el tablero de oportunidades (sin datos personales).',
    post_view: 'Ver perfil',
    post_msg: 'Mensaje',
    post_appt: 'Pedir cita',

    v_cat: 'Ingresa un servicio o categoría',
    v_desc: 'Escribe al menos 20 caracteres para que se entienda el trabajo',
    v_zip: 'El CP debe tener 5 dígitos (ej., 75001)',

    foot_homeowners: 'Propietarios',
    foot_post: 'Publicar trabajo',
    foot_how: 'Cómo funciona',
    foot_pros: 'Profesionales',
    foot_opps: 'Oportunidades',
    foot_ref: 'Referidos',
    foot_company: 'Empresa',
    foot_about: 'Acerca de',
    foot_contact: 'Contacto',
    foot_terms: 'Términos y privacidad',
  },
}

type I18nCtx = {
  lang: Lang
  setLang: (l: Lang) => void
  t: (k: string) => string
}

import { createContext as _createContext } from 'react' // keep TS happy in some setups
const I18nContext = _createContext<I18nCtx | undefined>(undefined)

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('cap_lang')
    return saved === 'es' ? 'es' : 'en'
  })

  const t = (k: string) => (catalog[lang] && catalog[lang][k]) || catalog.en[k] || k

  const value = useMemo(() => ({ lang, setLang: (l: Lang) => {
    localStorage.setItem('cap_lang', l)
    setLang(l)
  }, t }), [lang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}
