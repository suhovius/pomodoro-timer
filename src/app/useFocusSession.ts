import { useEffect, useState } from 'react'
import {
  isPlausible,
  pause,
  resume,
  start,
  stop,
  view,
  type FocusSession,
  type FocusView,
} from '../domain/focusSession'
import type { Clock } from './clock'
import { STATE_VERSION, type StateStore } from './stateStore'
import type { Ticker } from './ticker'

interface Snapshot {
  session: FocusSession | null
  /** The time the view is worked out for. */
  now: number
}

export interface FocusSessionControls {
  view: FocusView
  start(): void
  pause(): void
  resume(): void
  stop(): void
}

type Rule = (session: FocusSession | null, now: number) => FocusSession | null

/** A session that is impossible at this time counts as no session. */
function snapshot(session: FocusSession | null, now: number): Snapshot {
  return { session: isPlausible(session, now) ? session : null, now }
}

export function useFocusSession(
  store: StateStore,
  clock: Clock,
  ticker: Ticker,
): FocusSessionControls {
  const [{ session, now }, setSnapshot] = useState(() => snapshot(store.load().session, clock.now()))

  // A tick re-reads the clock and never saves; it only drops a session the clock made impossible.
  useEffect(
    () =>
      ticker.subscribe(() => setSnapshot((current) => snapshot(current.session, clock.now()))),
    [clock, ticker],
  )

  /** Shows the new state first, then saves it, and only if the rule changed the session. */
  function apply(rule: Rule) {
    const at = clock.now()
    const next = rule(snapshot(session, at).session, at)
    setSnapshot({ session: next, now: at })
    if (next !== session) store.save({ version: STATE_VERSION, session: next })
  }

  return {
    view: view(session, now),
    start: () => apply(start),
    pause: () => apply(pause),
    resume: () => apply(resume),
    stop: () => apply(stop),
  }
}
