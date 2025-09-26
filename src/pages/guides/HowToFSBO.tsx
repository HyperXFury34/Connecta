import React from 'react'

export default function HowToFSBO() {
  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-semibold">🏡 FSBO Home Seller Checklist</h1>

      <Section n="1. Get Your House Ready" items={[
        'Clean and declutter every room.',
        'Fix small problems (paint, loose knobs, leaky faucet).',
        'Boost curb appeal (mow lawn, plant flowers, pressure wash).',
      ]} />

      <Section n="2. Decide on a Price" items={[
        'Look up recent sales in your area (“comps”).',
        'Use online calculators to estimate value.',
        'Consider paying an appraiser for accuracy.',
      ]} />

      <Section n="3. Advertise the House" items={[
        'Put up a yard sign.',
        'Take bright, clean photos (morning/afternoon light works best).',
        'List your home on popular sites.',
      ]} />

      <Section n="4. Show the House" items={[
        'Schedule open houses or private showings.',
        'Keep valuables locked away.',
        'Be friendly but let buyers explore.',
      ]} />

      <Section n="5. Handle Offers & Paperwork" items={[
        'Review buyer’s written offer (price, timeline, contingencies).',
        'Negotiate if needed (counter-offer).',
        'Use a proper contract (purchase agreement).',
      ]} />

      <Section n="6. Inspections & Appraisal" items={[
        'Buyer’s inspector checks the house.',
        'Negotiate repairs if something big comes up.',
        'Buyer’s lender usually orders an appraisal.',
      ]} />

      <Section n="7. Title & Closing" items={[
        'Hire a title company or real estate attorney.',
        'They handle legal docs, payments, transfer of ownership.',
        'On closing day, sign papers, hand over keys, and get paid.',
      ]} />

      <div className="mt-6 p-4 rounded-xl border bg-amber-50 text-amber-900">
        <h3 className="font-semibold">⚠️ Extra Tips for FSBO</h3>
        <ul className="list-disc pl-5 text-sm mt-2 space-y-1">
          <li>Always handle money through a title company (never directly from buyer).</li>
          <li>Be cautious of “too good to be true” buyers.</li>
          <li>Consider hiring a lawyer just for paperwork help if you’re nervous.</li>
        </ul>
      </div>
    </div>
  )
}

function Section({ n, items }:{ n:string; items:string[] }) {
  return (
    <div className="mt-6">
      <h2 className="font-semibold">{n}</h2>
      <ul className="list-disc pl-5 text-sm text-gray-700 mt-2 space-y-1">
        {items.map((t,i)=><li key={i}>✅ {t}</li>)}
      </ul>
    </div>
  )
}
