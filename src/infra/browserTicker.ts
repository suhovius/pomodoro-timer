import type { Ticker } from '../app/ticker'

const INTERVAL_MS = 250

/** Background tabs throttle timers, so it also ticks as soon as the page is visible again. */
export function createBrowserTicker(): Ticker {
  return {
    subscribe(onTick) {
      const interval = setInterval(onTick, INTERVAL_MS)
      const onVisibilityChange = () => {
        if (document.visibilityState === 'visible') onTick()
      }
      document.addEventListener('visibilitychange', onVisibilityChange)

      return () => {
        clearInterval(interval)
        document.removeEventListener('visibilitychange', onVisibilityChange)
      }
    },
  }
}
