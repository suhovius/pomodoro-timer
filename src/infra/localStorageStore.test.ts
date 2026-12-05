import { describe, expect, test } from 'vitest'
import { defaultState, type SavedState } from '../app/stateStore'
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

const DEFAULT = { version: 2, session: null }

function load(saved: string | undefined) {
  const storage = fakeStorage(saved)
  return createLocalStorageStore(() => storage).load()
}

describe('localStorage state store', () => {
  test.each<[string, SavedState]>([
    ['default', { version: 2, session: null }],
    ['running', { version: 2, session: { status: 'running', endsAt: 1_796_465_100_000 } }],
    ['paused', { version: 2, session: { status: 'paused', remainingMs: 754_000 } }],
  ])('AC-08 AC-11 round-trips a %s record', (_, state) => {
    const storage = fakeStorage()
    createLocalStorageStore(() => storage).save(state)

    expect(JSON.parse(storage.getItem(STORAGE_KEY)!)).toEqual(state)
    expect(createLocalStorageStore(() => storage).load()).toEqual(state)
  })

  test('the default record is version 2 with no session', () => {
    expect(defaultState()).toEqual(DEFAULT)
  })

  test('AC-12 converts a version 1 record to version 2 with no session', () => {
    expect(load('{"version":1}')).toEqual(DEFAULT)
  })

  test.each([
    ['without a session', '{"version":2}'],
    ['with a session that is not an object', '{"version":2,"session":5}'],
    ['with an empty session', '{"version":2,"session":{}}'],
    ['with an unknown status', '{"version":2,"session":{"status":"done","endsAt":1}}'],
    ['running without an end time', '{"version":2,"session":{"status":"running"}}'],
    ['running with a text end time', '{"version":2,"session":{"status":"running","endsAt":"1"}}'],
    ['running with an infinite end time', '{"version":2,"session":{"status":"running","endsAt":1e999}}'],
    ['paused without a remaining time', '{"version":2,"session":{"status":"paused","endsAt":1}}'],
    ['paused with a null remaining time', '{"version":2,"session":{"status":"paused","remainingMs":null}}'],
    ['paused with an infinite remaining time', '{"version":2,"session":{"status":"paused","remainingMs":1e999}}'],
  ])('AC-12 falls back to defaults for a version 2 record %s', (_, saved) => {
    expect(load(saved)).toEqual(DEFAULT)
  })

  test('returns a well-shaped but implausible session as saved', () => {
    const saved = { version: 2, session: { status: 'paused', remainingMs: -1 } }
    expect(load(JSON.stringify(saved))).toEqual(saved)
  })

  test.each([
    ['missing', undefined],
    ['not JSON', '{oops'],
    ['not an object', '42'],
    ['null', 'null'],
    ['without a version', '{}'],
    ['of an unknown version', '{"version":99}'],
  ])('AC-12 falls back to defaults when saved data is %s', (_, saved) => {
    expect(load(saved)).toEqual(DEFAULT)
  })

  test('AC-12 falls back to defaults when storage cannot be read', () => {
    expect(createLocalStorageStore(fail).load()).toEqual(DEFAULT)
  })

  test('AC-13 does not throw when a write fails', () => {
    const storage = { getItem: () => null, setItem: fail }
    expect(() => createLocalStorageStore(() => storage).save(defaultState())).not.toThrow()
  })
})
