const AGAIN = 30 * 60000 // look at most this often

/** The app's main file in a page's HTML. Its name changes with every release. */
export const mainFile = (html) => html.match(/assets\/(index-[\w-]+\.js)/)?.[1] ?? null

/**
 * Opening the app always gets the newest version. A tab left open doesn't, so
 * this looks for one now and then, and calls onUpdate once when there is.
 */
export function watchForUpdate(onUpdate) {
  if (!import.meta.env.PROD) return () => {}
  const mine = mainFile(document.documentElement.innerHTML)
  let last = Date.now()

  const check = async () => {
    if (document.visibilityState !== 'visible' || Date.now() - last < AGAIN) return
    last = Date.now()
    try {
      // The number keeps the offline copy and any cache from answering
      const res = await fetch(`${import.meta.env.BASE_URL}?check=${last}`, { cache: 'no-store' })
      const latest = res.ok ? mainFile(await res.text()) : null
      if (!latest || !mine || latest === mine) return
      stop()
      onUpdate()
    } catch { /* offline: look again later */ }
  }
  const timer = setInterval(check, 5 * 60000)
  document.addEventListener('visibilitychange', check)
  const stop = () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', check)
  }
  return stop
}
