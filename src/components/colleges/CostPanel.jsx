import React from 'react'
import { useStore } from '../../store/StoreContext.jsx'
import { useRates } from '../shared/useRates.js'
import { estimateCost, formatMoney, ownRate, partial } from '../../utils/cost.js'

/** A dollar amount, with the student's own currency next to it if they set one. */
export function Money({ usd }) {
  const { profile } = useStore()
  const rate = ownRate(profile)
  const own = profile.currency && profile.currency !== 'USD' && rate
  return (
    <>
      {formatMoney(usd)}
      {own && <small className="own-currency">≈ {formatMoney(usd * rate, profile.currency)}</small>}
    </>
  )
}

export default function CostPanel({ college }) {
  const { scholarships } = useStore()
  const rates = useRates()
  const cost = estimateCost(college, scholarships, rates)

  return (
    <section className="card panel" id="cost">
      <div className="panel__head">
        <h2>Estimated cost</h2>
        {cost && <span className="text-muted">{cost.years} year{cost.years === 1 ? '' : 's'}</span>}
      </div>
      {!cost ? (
        <p className="text-muted" style={{ fontSize: 13 }}>Choose Edit and add tuition and living costs to see the full price of this degree.</p>
      ) : (
        <>
          <dl className="cost-lines">
            <div><dt>Tuition per year</dt><dd>{cost.tuition ? formatMoney(cost.tuition) : 'Not added'}</dd></div>
            <div><dt>Living costs per year</dt><dd>{cost.living ? formatMoney(cost.living) : 'Not added'}</dd></div>
            {cost.other > 0 && <div><dt>Other costs per year</dt><dd>{formatMoney(cost.other)}</dd></div>}
            {cost.aid > 0 && <div><dt>Awards and funding, in total</dt><dd>−{formatMoney(cost.aid)}</dd></div>}
            <div className="cost-total"><dt>You would pay, in total{partial(cost)}</dt><dd><Money usd={cost.net} /></dd></div>
          </dl>
          {cost.skipped.length > 0 && (
            <p className="field-hint">Not counted, because there&apos;s no exchange rate for it: {cost.skipped.join(', ')}</p>
          )}
        </>
      )}
    </section>
  )
}
