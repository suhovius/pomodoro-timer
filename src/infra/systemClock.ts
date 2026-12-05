import type { Clock } from '../app/clock'

export function createSystemClock(): Clock {
  return { now: () => Date.now() }
}
