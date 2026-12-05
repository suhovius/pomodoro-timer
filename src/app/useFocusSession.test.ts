// @vitest-environment jsdom
import { cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { FOCUS_DURATION_MS, type FocusSession } from '../domain/focusSession'
import type { Clock } from './clock'
import { STATE_VERSION, type SavedState, type StateStore } from './stateStore'
import { useFocusSession } from './useFocusSession'

const NOW = 1_796_463_600_000

afterEach(cleanup)

function setup(session: FocusSession | null) {
  let now = NOW
  const clock: Clock = { now: () => now }
  const saved: SavedState = { version: STATE_VERSION, session }
  const store = { load: vi.fn(() => saved), save: vi.fn<StateStore['save']>() }
  const hook = renderHook(() => useFocusSession(store, clock))

  return {
    ...hook,
    store,
    advance(ms: number) {
      now += ms
    },
  }
}

describe('restoring the saved session', () => {
  test.each<[string, FocusSession | null, object]>([
    [
      'AC-08 a running session with the time left',
      { status: 'running', endsAt: NOW + 600_000 },
      { state: 'running', remainingMs: 600_000 },
    ],
    [
      'AC-09 a session that ended while closed as completed',
      { status: 'running', endsAt: NOW - 1 },
      { state: 'completed' },
    ],
    [
      'AC-11 a paused session with the same time left',
      { status: 'paused', remainingMs: 754_000 },
      { state: 'paused', remainingMs: 754_000 },
    ],
    ['AC-14 an empty store as ready', null, { state: 'ready' }],
    [
      'AC-12 a session running too far ahead as ready',
      { status: 'running', endsAt: NOW + FOCUS_DURATION_MS + 1 },
      { state: 'ready' },
    ],
    [
      'AC-12 a paused session with no time left as ready',
      { status: 'paused', remainingMs: 0 },
      { state: 'ready' },
    ],
  ])('restores %s, without saving', (_, session, expected) => {
    const { result, store } = setup(session)

    expect(result.current.view).toEqual(expected)
    expect(store.save).not.toHaveBeenCalled()
  })

  test('loads the saved record once', () => {
    const { rerender, store } = setup(null)
    rerender()

    expect(store.load).toHaveBeenCalledTimes(1)
  })
})
