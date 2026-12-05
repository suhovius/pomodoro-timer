import { describe, expect, test } from 'vitest'
import { defaultState } from '../app/stateStore'
import { createLocalStorageStore, STORAGE_KEY } from './localStorageStore'

function fakeStorage(initial?: string) {
  const items = new Map<string, string>()
  if (initial !== undefined) items.set(STORAGE_KEY, initial)
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  }
}

function fail(): never {
  throw new Error('storage unavailable')
}

describe('localStorage state store', () => {
  test('round-trips the default versioned record', () => {
    const storage = fakeStorage()
    createLocalStorageStore(() => storage).save(defaultState())

    expect(JSON.parse(storage.getItem(STORAGE_KEY)!)).toEqual({ version: 1 })
    expect(createLocalStorageStore(() => storage).load()).toEqual(defaultState())
  })

  test.each([
    ['missing', undefined],
    ['not JSON', '{oops'],
    ['not an object', '42'],
    ['null', 'null'],
    ['without a version', '{}'],
    ['of an unknown version', '{"version":99}'],
  ])('falls back to defaults when saved data is %s', (_, saved) => {
    const storage = fakeStorage(saved)
    expect(createLocalStorageStore(() => storage).load()).toEqual(defaultState())
  })

  test('falls back to defaults when storage cannot be read', () => {
    expect(createLocalStorageStore(fail).load()).toEqual(defaultState())
  })

  test('does not throw when a write fails', () => {
    const storage = { getItem: () => null, setItem: fail }
    expect(() => createLocalStorageStore(() => storage).save(defaultState())).not.toThrow()
  })
})
