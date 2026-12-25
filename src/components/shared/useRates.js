import { useEffect } from 'react'
import { useStore } from '../../store/StoreContext.jsx'
import { fetchRates } from '../../utils/cost.js'

const THREE_DAYS = 3 * 86400000

/** Keeps exchange rates fresh, but only looks them up when something needs them. */
export function useRates() {
  const { profile, scholarships, updateProfile } = useStore()
  const needed =
    (!!profile.currency && profile.currency !== 'USD' && !profile.manualRate) ||
    scholarships.some((s) => s.status === 'awarded' && s.currency && s.currency !== 'USD')
  const stale = !profile.rates || Date.now() - profile.rates.fetchedAt > THREE_DAYS

  useEffect(() => {
    if (!needed || !stale) return
    let cancelled = false
    fetchRates()
      .then((rates) => { if (!cancelled) updateProfile({ rates }) })
      .catch(() => { /* offline: keep the old rates, or show dollars only */ })
    return () => { cancelled = true }
  }, [needed, stale, updateProfile])

  return profile.rates?.values ?? {}
}
