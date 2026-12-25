import { useEffect } from 'react'
import { useStore } from '../../store/StoreContext.jsx'
import { fetchRates, RATES_VERSION } from '../../utils/cost.js'
import { guessCurrency } from '../../utils/currency.js'

const THREE_DAYS = 3 * 86400000

/**
 * Keeps exchange rates fresh, but only looks them up when something needs them.
 * Starts someone who never chose a currency off with their country's.
 */
export function useRates() {
  const { profile, scholarships, updateProfile } = useStore()
  const needed =
    (!!profile.currency && profile.currency !== 'USD' && !profile.manualRate) ||
    scholarships.some((s) => s.status === 'awarded' && s.currency && s.currency !== 'USD')
  const stale = profile.rates?.version !== RATES_VERSION || Date.now() - profile.rates.fetchedAt > THREE_DAYS

  // undefined means never chosen; '' means they chose to have none
  const unset = profile.currency === undefined
  useEffect(() => {
    if (!unset) return
    let cancelled = false
    guessCurrency().then((currency) => {
      if (currency && !cancelled) updateProfile({ currency, currencyGuessed: true }, { touch: false })
    })
    return () => { cancelled = true }
  }, [unset, updateProfile])

  useEffect(() => {
    if (!needed || !stale) return
    let cancelled = false
    fetchRates()
      .then((rates) => { if (!cancelled) updateProfile({ rates }, { touch: false }) })
      .catch(() => { /* offline: keep the old rates, or show dollars only */ })
    return () => { cancelled = true }
  }, [needed, stale, updateProfile])

  return profile.rates?.values ?? {}
}
