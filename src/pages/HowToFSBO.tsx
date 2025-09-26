import React from 'react'
import Shell from '../layout/Shell'

export default function HowToFSBO() {
  return (
    <Shell>
      <div className="p-6 max-w-3xl">
        <h1 className="text-2xl font-semibold">🏡 FSBO Home Seller Checklist</h1>

        <ol className="mt-4 space-y-6 list-decimal list-inside">
          <li>
            <h2 className="font-semibold">Get Your House Ready</h2>
            <ul className="mt-2 space-y-1 text-sm text-gray-700">
              <li>✅ Clean and declutter every room.</li>
              <li>✅ Fix small problems (paint, loose knobs, leaky faucet).</li>
              <li>✅ Boost curb appeal (mow lawn, plant flowers, pressure wash).</li>
            </ul>
          </li>

          <li>
            <h2 className="font-semibold">Decide on a Price</h2>
            <ul className="mt-2 space-y-1 text-sm text-gray-700">
              <li>✅ Look up recent sales in your area (“comps”).</li>
              <li>✅ Use online calculators to estimate value.</li>
              <li>✅ Consider paying an appraiser for accuracy.</li>
            </ul>
          </li>

          <li>
            <h2 className="font-semibold">Advertise the House</h2>
            <ul className="mt-2 space-y-1 text-sm text-gray-700">
              <li>✅ Put up a yard sign.</li>
              <li>✅ Take bright, clean photos (morning/afternoon light works best).</li>
              <li>✅ List your home on popular sites.</li>
            </ul>
          </li>

          <li>
            <h2 className="font-semibold">Show the House</h2>
            <ul className="mt-2 space-y-1 text-sm text-gray-700">
              <li>✅ Schedule open houses or private showings.</li>
              <li>✅ Keep valuables locked away.</li>
              <li>✅ Be friendly but let buyers explore.</li>
            </ul>
          </li>

          <li>
            <h2 className="font-semibold">Handle Offers & Paperwork</h2>
            <ul className="mt-2 space-y-1 text-sm text-gray-700">
              <li>✅ Review buyer’s written offer (price, timeline, contingencies).</li>
              <li>✅ Negotiate if needed (counter-offer).</li>
              <li>✅ Use a proper contract (purchase agreement).</li>
            </ul>
          </li>

          <li>
            <h2 className="font-semibold">Inspections & Appraisal</h2>
            <ul className="mt-2 space-y-1 text-sm text-gray-700">
              <li>✅ Buyer’s inspector checks the house.</li>
              <li>✅ Negotiate repairs if something big comes up.</li>
              <li>✅ Buyer’s lender usually orders an appraisal.</li>
            </ul>
          </li>

          <li>
            <h2 className="font-semibold">Title & Closing</h2>
            <ul className="mt-2 space-y-1 text-sm text-gray-700">
              <li>✅ Hire a title company or real estate attorney.</li>
              <li>✅ They handle legal documents, payments, and transfer of ownership.</li>
              <li>✅ On closing day, sign papers, hand over keys, and get paid.</li>
            </ul>
          </li>
        </ol>

        <div className="mt-6 p-4 rounded-2xl bg-yellow-50 border text-sm text-yellow-900">
          <p className="font-semibold">⚠️ Extra Tips for FSBO</p>
          <ul className="mt-2 space-y-1">
            <li>• Always handle money through a title company (never directly from buyer).</li>
            <li>• Be cautious of “too good to be true” buyers.</li>
            <li>• Consider hiring a lawyer just for paperwork help if you’re nervous.</li>
          </ul>
        </div>
      </div>
    </Shell>
  )
}
