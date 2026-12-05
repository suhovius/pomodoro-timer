import { useEffect, useState } from 'react'
import { isPlausible, view, type FocusSession, type FocusView } from '../domain/focusSession'
import type { Clock } from './clock'
import type { StateStore } from './stateStore'
import type { Ticker } from './ticker'

interface Snapshot {
  session: FocusSession | null
  /** The time the view is worked out for. */
  now: number
}

function restore(store: StateStore, clock: Clock): Snapshot {
  const { session } = store.load()
  const now = clock.now()
  return { session: isPlausible(session, now) ? session : null, now }
}

export function useFocusSession(
  store: StateStore,
  clock: Clock,
  ticker: Ticker,
): { view: FocusView } {
  const [{ session, now }, setSnapshot] = useState(() => restore(store, clock))

  // A tick only re-reads the clock; it never changes or saves the session.
  useEffect(
    () => ticker.subscribe(() => setSnapshot((current) => ({ ...current, now: clock.now() }))),
    [clock, ticker],
  )

  return { view: view(session, now) }
}
