import React from 'react'
import { useStore } from '../../store/StoreContext.jsx'
import Field from '../shared/Field.jsx'
import Select from '../shared/Select.jsx'
import { CURRENCIES } from '../../utils/currency.js'
import { useRates } from '../shared/useRates.js'
import { ENGLISH_TESTS, GRE_PARTS, SECTIONS } from '../../utils/scores.js'

const CURRENCY_OPTIONS = [
  { value: '', label: 'US dollars only' },
  ...CURRENCIES.filter((c) => c.code !== 'USD').map((c) => ({ value: c.code, label: c.name, hint: c.code })),
]

const TOTAL_HINT = {
  TOEFL: 'Use the same scale as your colleges: 0 to 120, or the newer 1 to 6.',
  IELTS: 'Out of 9',
  Duolingo: 'Out of 160',
  PTE: 'Out of 90',
}

export default function ProfilePage() {
  const { profile, updateProfile } = useStore()

  const rates = useRates()
  // Anything not in the list, such as USD, shows as dollars only
  const code = CURRENCIES.some((c) => c.code === profile.currency && c.code !== 'USD') ? profile.currency : ''
  const known = rates[code]

  const setEnglish = (test, key, value) =>
    updateProfile({
      english: { ...profile.english, [test]: { ...profile.english?.[test], [key]: value } },
    })

  return (
    <div style={{ maxWidth: 720 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">My profile</h1>
          <div className="page-subtitle">
            Enter your scores and currency once. Every college then shows whether you meet its
            minimums and what it costs in your money.
            Saved as you type, only in this browser.
          </div>
        </div>
      </div>

      <section className="card panel">
        <div className="panel__head"><h2>Your currency</h2><span className="text-muted">Shown next to costs in US dollars</span></div>
        <div className="score-grid">
          <Field label="Currency" wide hint={profile.currencyGuessed ? 'Filled in from the country you seem to be in. Change it if that\'s not right.' : undefined}>
            <Select
              id="my-currency" label="Currency" value={code} options={CURRENCY_OPTIONS}
              onChange={(currency) => updateProfile({ currency, currencyGuessed: false, manualRate: '' })}
            />
          </Field>
          {code && (
            <Field
              label="1 US dollar is" wide
              hint={known ? `Leave empty to use today's rate, ${known} (${profile.rates.date})` : 'No automatic rate for this currency, so type one in'}
            >
              <input id="my-rate" type="number" min={0} step="any" className="input" placeholder={known ?? ''} value={profile.manualRate ?? ''} onChange={(e) => updateProfile({ manualRate: e.target.value })} />
            </Field>
          )}
        </div>
      </section>

      <section className="card panel">
        <div className="panel__head"><h2>GRE</h2></div>
        <div className="score-grid">
          {GRE_PARTS.map((p) => (
            <Field key={p.key} label={p.label}>
              <input
                id={`my-${p.key}`} type="number" className="input" step={p.key === 'greAWA' ? 0.5 : 1} min={0}
                value={profile[p.key] ?? ''} onChange={(e) => updateProfile({ [p.key]: e.target.value })}
              />
            </Field>
          ))}
        </div>
      </section>

      {ENGLISH_TESTS.map((test) => (
        <section className="card panel" key={test}>
          <div className="panel__head"><h2>{test}</h2><span className="text-muted">{TOTAL_HINT[test]}</span></div>
          <div className="score-grid">
            {['total', ...(test === 'Duolingo' ? [] : SECTIONS)].map((key) => (
              <Field key={key} label={key}>
                <input
                  id={`my-${test}-${key}`} type="number" className="input" min={0} step={test === 'Duolingo' || test === 'PTE' ? 1 : 0.5}
                  value={profile.english?.[test]?.[key] ?? ''} onChange={(e) => setEnglish(test, key, e.target.value)}
                />
              </Field>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
