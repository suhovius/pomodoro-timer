export const FOCUS_DURATION_MS = 25 * 60 * 1000

export type FocusSession =
  | { status: 'running'; endsAt: number }
  | { status: 'paused'; remainingMs: number }

export type FocusView =
  | { state: 'ready' }
  | { state: 'running'; remainingMs: number }
  | { state: 'paused'; remainingMs: number }
  | { state: 'completed' }

function hasEnded(session: FocusSession, now: number): boolean {
  return session.status === 'running' && session.endsAt <= now
}

/** Only one focus session exists at a time: an unfinished one is returned unchanged. */
export function start(session: FocusSession | null, now: number): FocusSession {
  if (session && !hasEnded(session, now)) return session
  return { status: 'running', endsAt: now + FOCUS_DURATION_MS }
}

/** Completion is derived from the end time, never saved. */
export function view(session: FocusSession | null, now: number): FocusView {
  if (!session) return { state: 'ready' }
  if (session.status === 'paused') return { state: 'paused', remainingMs: session.remainingMs }
  if (hasEnded(session, now)) return { state: 'completed' }
  return { state: 'running', remainingMs: session.endsAt - now }
}

export function pause(session: FocusSession | null, now: number): FocusSession | null {
  if (session?.status !== 'running' || hasEnded(session, now)) return session
  return { status: 'paused', remainingMs: session.endsAt - now }
}

export function resume(session: FocusSession | null, now: number): FocusSession | null {
  if (session?.status !== 'paused') return session
  return { status: 'running', endsAt: now + session.remainingMs }
}

/** A completed session is not stopped: it stays completed. */
export function stop(session: FocusSession | null, now: number): FocusSession | null {
  if (session && hasEnded(session, now)) return session
  return null
}

/** Rejects saved sessions that could not have been produced by the rules above. */
export function isPlausible(session: FocusSession | null, now: number): boolean {
  if (!session) return true
  if (session.status === 'running') return session.endsAt - now <= FOCUS_DURATION_MS
  return session.remainingMs > 0 && session.remainingMs <= FOCUS_DURATION_MS
}
