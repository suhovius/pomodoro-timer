// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { FOCUS_DURATION_MS, type FocusSession } from '../domain/focusSession'
import type { Clock } from './clock'
import { STATE_VERSION, type SavedState, type StateStore } from './stateStore'
import type { Ticker } from './ticker'
import { useFocusSession } from './useFocusSession'

const NOW = 1_796_463_600_000

afterEach(cleanup)

function setup(session: FocusSession | null) {
  let now = NOW
  const clock: Clock = { now: () => now }
  const saved: SavedState = { version: STATE_VERSION, session }
  const store = { load: vi.fn(() => saved), save: vi.fn<StateStore['save']>() }
  const listeners = new Set<() => void>()
  const ticker: Ticker = {
    subscribe(onTick) {
      listeners.add(onTick)
      return () => void listeners.delete(onTick)
    },
  }
  const hook = renderHook(() => useFocusSession(store, clock, ticker))

  return {
    ...hook,
    store,
    listeners,
    advance(ms: number) {
      now += ms
    },
    tick() {
      act(() => listeners.forEach((onTick) => onTick()))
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

describe('ticking', () => {
  const running: FocusSession = { status: 'running', endsAt: NOW + FOCUS_DURATION_MS }

  test('AC-02 remaining time is derived from the end time on each tick, saving nothing', () => {
    const { result, store, advance, tick } = setup(running)

    advance(1000)
    tick()
    expect(result.current.view).toEqual({ state: 'running', remainingMs: 1_499_000 })

    tick()
    tick()
    expect(result.current.view).toEqual({ state: 'running', remainingMs: 1_499_000 })

    advance(1_440_001)
    tick()
    expect(result.current.view).toEqual({ state: 'running', remainingMs: 58_999 })
    expect(store.save).not.toHaveBeenCalled()
  })

  test('AC-03 session completes exactly at its end time and stays completed', () => {
    const { result, store, advance, tick } = setup(running)

    advance(FOCUS_DURATION_MS - 1)
    tick()
    expect(result.current.view).toEqual({ state: 'running', remainingMs: 1 })

    advance(1)
    tick()
    expect(result.current.view).toEqual({ state: 'completed' })

    advance(60_000)
    tick()
    expect(result.current.view).toEqual({ state: 'completed' })
    expect(store.save).not.toHaveBeenCalled()
  })

  test('AC-10 a single late tick completes the session', () => {
    const { result, advance, tick } = setup(running)

    advance(3 * FOCUS_DURATION_MS)
    tick()

    expect(result.current.view).toEqual({ state: 'completed' })
  })

  test('a paused session does not change on ticks', () => {
    const { result, advance, tick } = setup({ status: 'paused', remainingMs: 754_000 })

    advance(60_000)
    tick()

    expect(result.current.view).toEqual({ state: 'paused', remainingMs: 754_000 })
  })

  test('AC-02 the ticker subscription is released when the screen closes', () => {
    const { listeners, unmount } = setup(running)
    expect(listeners.size).toBe(1)

    unmount()

    expect(listeners.size).toBe(0)
  })
})
