import { defaultState, STATE_VERSION, type SavedState, type StateStore } from '../app/stateStore'

export const STORAGE_KEY = 'pomodoro-timer:state'

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>

function isSavedState(value: unknown): value is SavedState {
  return (
    typeof value === 'object' &&
    value !== null &&
    'version' in value &&
    value.version === STATE_VERSION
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
