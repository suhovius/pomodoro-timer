import { defaultState, STATE_VERSION, type SavedState, type StateStore } from '../app/stateStore'
import type { FocusSession } from '../domain/focusSession'
import { upgradeV1ToV2, type SavedStateV1 } from './upgradeSavedState'

export const STORAGE_KEY = 'pomodoro-timer:state'

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** Checks the shape only; whether a session is plausible is a domain rule. */
function isFocusSession(value: unknown): value is FocusSession {
  if (!isRecord(value)) return false
  if (value.status === 'running') return Number.isFinite(value.endsAt)
  if (value.status === 'paused') return Number.isFinite(value.remainingMs)
  return false
}

function isSavedStateV1(value: unknown): value is SavedStateV1 {
  return isRecord(value) && value.version === 1
}

function isSavedState(value: unknown): value is SavedState {
  return (
    isRecord(value) &&
    value.version === STATE_VERSION &&
    (value.session === null || isFocusSession(value.session))
  )
}

/**
 * `getStorage` is a function because reading `window.localStorage` can itself
 * throw when the browser blocks site data.
 */
export function createLocalStorageStore(getStorage: () => KeyValueStorage): StateStore {
  return {
    load() {
      try {
        const saved: unknown = JSON.parse(getStorage().getItem(STORAGE_KEY) ?? 'null')
        if (isSavedStateV1(saved)) return upgradeV1ToV2()
        return isSavedState(saved) ? saved : defaultState()
      } catch {
        return defaultState()
      }
    },
    save(state) {
      try {
        getStorage().setItem(STORAGE_KEY, JSON.stringify(state))
      } catch {
        // A failed write must not stop the timer.
      }
    },
  }
}
