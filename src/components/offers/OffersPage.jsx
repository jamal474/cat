import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { PartyPopper } from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'
import CollegeLogo from '../colleges/CollegeLogo.jsx'
import { Money } from '../colleges/CostPanel.jsx'
import EmptyState from '../shared/EmptyState.jsx'
import DateInput from '../shared/DateInput.jsx'
import Field from '../shared/Field.jsx'
import { useRates } from '../shared/useRates.js'
import { estimateCost, formatMoney } from '../../utils/cost.js'
import { daysUntil } from '../../utils/dates.js'

export default function OffersPage() {
  const { colleges, scholarships, updateCollege } = useStore()
  const rates = useRates()
  const offers = colleges
    .filter((c) => c.status === 'admitted')
    .map((college) => ({ college, cost: estimateCost(college, scholarships, rates) }))

  // Sorted once per visit, so a card doesn't jump away while you type in it
  const [order] = useState(() =>
    [...offers].sort((a, b) => (a.cost?.net ?? Infinity) - (b.cost?.net ?? Infinity)).map((o) => o.college.id))
  offers.sort((a, b) => order.indexOf(a.college.id) - order.indexOf(b.college.id))

  // Only name a cheapest offer when every price is complete, or it would mislead
  const allPriced = offers.length > 1 && offers.every((o) => o.cost?.complete && o.cost.skipped.length === 0)
  const lowest = allPriced ? Math.min(...offers.map((o) => o.cost.net)) : null

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Offers</h1>
          <div className="page-subtitle">Compare the colleges that admitted you, cheapest first</div>
        </div>
      </div>

      {offers.length === 0 ? (
        <EmptyState
          icon={PartyPopper}
          title="No offers yet"
          description="When a college's status is set to Admitted, it shows up here so you can compare what each one really costs."
          action={<Link className="btn btn-primary" to="/colleges">Go to colleges</Link>}
        />
      ) : (
        <div className="offers-grid">
          {offers.map(({ college, cost }) => {
            const offer = college.offer ?? {}
            const set = (key) => (e) => updateCollege(college.id, { offer: { ...offer, [key]: e.target.value } })
            const days = daysUntil(offer.depositDeadline)
            return (
              <section className="card offer" key={college.id}>
                <Link to={`/colleges/${college.id}`} className="offer__head">
                  <CollegeLogo college={college} size={32} />
                  <span><strong>{college.name}</strong><small>{college.program}</small></span>
                </Link>

                <div className="offer__price">
                  {cost ? <Money usd={cost.net} /> : <span className="text-muted">No price yet</span>}
                  <small>
                    {cost ? `in total over ${cost.years} year${cost.years === 1 ? '' : 's'}${cost.aid ? `, after ${formatMoney(cost.aid)} in funding` : ''}` : 'Add tuition and living costs on the college page'}
                  </small>
                  {cost && !cost.complete && <small style={{ color: 'var(--warning)' }}>{cost.tuition ? 'Living costs' : 'Tuition'} not added yet</small>}
                  {cost?.net === lowest && lowest !== null && <span className="chip chip-ok">Lowest cost</span>}
                </div>

                <div className="form-grid">
                  <Field label="Funding per year (USD)" hint="From the college itself, such as an assistantship">
                    <input type="number" min={0} className="input" value={offer.fundingUSD ?? ''} onChange={set('fundingUSD')} />
                  </Field>
                  <Field label="Deposit (USD)">
                    <input type="number" min={0} className="input" value={offer.depositUSD ?? ''} onChange={set('depositUSD')} />
                  </Field>
                  <Field label="Accept and pay by" wide hint={days === null ? undefined : days < 0 ? 'This date has passed' : days === 0 ? 'Today' : `${days} day${days === 1 ? '' : 's'} left`}>
                    <DateInput label="accept and pay by" value={offer.depositDeadline} onChange={(depositDeadline) => updateCollege(college.id, { offer: { ...offer, depositDeadline } })} />
                  </Field>
                  <Field label="Pros" wide><textarea className="input textarea" value={offer.pros ?? ''} onChange={set('pros')} /></Field>
                  <Field label="Cons" wide><textarea className="input textarea" value={offer.cons ?? ''} onChange={set('cons')} /></Field>
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
