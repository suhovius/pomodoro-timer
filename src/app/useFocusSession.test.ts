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

describe('the clock moved back while the app is open', () => {
  const HOUR = 3_600_000
  const running: FocusSession = { status: 'running', endsAt: NOW + FOCUS_DURATION_MS }

  test('AC-12 a tick drops a session with more than 25 minutes left, saving nothing', () => {
    const { result, store, advance, tick } = setup(running)

    advance(-HOUR)
    tick()

    expect(result.current.view).toEqual({ state: 'ready' })
    expect(store.save).not.toHaveBeenCalled()
  })

  test('AC-12 a session with exactly 25 minutes left is kept', () => {
    const { result, advance, tick } = setup(running)
    advance(60_000)
    tick()

    advance(-60_000)
    tick()

    expect(result.current.view).toEqual({ state: 'running', remainingMs: FOCUS_DURATION_MS })
  })

  test.each(['pause', 'stop'] as const)(
    'AC-12 %s before the next tick shows ready and saves that there is no session',
    (action) => {
      const { result, store, advance } = setup(running)
      advance(-HOUR)

      act(() => result.current[action]())

      expect(result.current.view).toEqual({ state: 'ready' })
      expect(store.save.mock.calls).toEqual([[{ version: STATE_VERSION, session: null }]])
    },
  )

  test('AC-12 start before the next tick replaces the impossible session', () => {
    const { result, store, advance } = setup(running)
    advance(-HOUR)

    act(() => result.current.start())

    expect(result.current.view).toEqual({ state: 'running', remainingMs: FOCUS_DURATION_MS })
    expect(store.save.mock.calls).toEqual([
      [
        {
          version: STATE_VERSION,
          session: { status: 'running', endsAt: NOW - HOUR + FOCUS_DURATION_MS },
        },
      ],
    ])
  })

  test('a paused session is not affected', () => {
    const { result, advance, tick } = setup({ status: 'paused', remainingMs: 754_000 })

    advance(-HOUR)
    tick()

    expect(result.current.view).toEqual({ state: 'paused', remainingMs: 754_000 })
  })
})

describe('actions', () => {
  const END = NOW + FOCUS_DURATION_MS
  const running: FocusSession = { status: 'running', endsAt: END }
  const paused: FocusSession = { status: 'paused', remainingMs: 754_000 }

  function savedWith(session: FocusSession | null): SavedState {
    return { version: STATE_VERSION, session }
  }

  test('AC-01 start creates a running session ending 25 minutes ahead and saves it once', () => {
    const { result, store, advance } = setup(null)
    advance(5000)

    act(() => result.current.start())

    expect(result.current.view).toEqual({ state: 'running', remainingMs: FOCUS_DURATION_MS })
    expect(store.save.mock.calls).toEqual([[savedWith({ status: 'running', endsAt: END + 5000 })]])
  })

  test('AC-03 start from a completed session begins a new one and saves it', () => {
    const { result, store } = setup({ status: 'running', endsAt: NOW - 1 })

    act(() => result.current.start())

    expect(result.current.view).toEqual({ state: 'running', remainingMs: FOCUS_DURATION_MS })
    expect(store.save.mock.calls).toEqual([[savedWith(running)]])
  })

  test.each([
    ['running', running],
    ['paused', paused],
  ])('AC-07 start is ignored while a session is %s, saving nothing', (state, session) => {
    const { result, store } = setup(session)

    act(() => result.current.start())

    expect(result.current.view.state).toBe(state)
    expect(store.save).not.toHaveBeenCalled()
  })

  test('AC-04 pause freezes the remaining time and saves it', () => {
    const { result, store, advance, tick } = setup(running)
    advance(60_000)

    act(() => result.current.pause())
    advance(60_000)
    tick()

    expect(result.current.view).toEqual({ state: 'paused', remainingMs: 1_440_000 })
    expect(store.save.mock.calls).toEqual([
      [savedWith({ status: 'paused', remainingMs: 1_440_000 })],
    ])
  })

  test('AC-05 resume sets a new end time from the frozen value and saves it', () => {
    const { result, store, advance, tick } = setup(paused)
    advance(3_600_000)

    act(() => result.current.resume())

    expect(result.current.view).toEqual({ state: 'running', remainingMs: 754_000 })
    expect(store.save.mock.calls).toEqual([
      [savedWith({ status: 'running', endsAt: NOW + 4_354_000 })],
    ])

    advance(754_000)
    tick()
    expect(result.current.view).toEqual({ state: 'completed' })
  })

  test.each([
    ['running', running],
    ['paused', paused],
  ])('AC-06 stop discards a %s session and saves that there is none', (_, session) => {
    const { result, store } = setup(session)

    act(() => result.current.stop())

    expect(result.current.view).toEqual({ state: 'ready' })
    expect(store.save.mock.calls).toEqual([[savedWith(null)]])
  })

  test.each(['pause', 'stop'] as const)(
    'AC-06 %s after the end but before the next tick shows completed, saving nothing',
    (action) => {
      const { result, store, advance } = setup(running)
      advance(FOCUS_DURATION_MS)

      act(() => result.current[action]())

      expect(result.current.view).toEqual({ state: 'completed' })
      expect(store.save).not.toHaveBeenCalled()
    },
  )

  test('AC-13 all actions work in memory when the store keeps nothing', () => {
    // The fake store discards every write: load keeps returning the first record.
    const { result, advance, tick } = setup(null)

    act(() => result.current.start())
    advance(1000)
    act(() => result.current.pause())
    expect(result.current.view).toEqual({ state: 'paused', remainingMs: 1_499_000 })
    act(() => result.current.resume())
    expect(result.current.view).toEqual({ state: 'running', remainingMs: 1_499_000 })
    act(() => result.current.stop())
    expect(result.current.view).toEqual({ state: 'ready' })
    act(() => result.current.start())
    advance(FOCUS_DURATION_MS)
    tick()
    expect(result.current.view).toEqual({ state: 'completed' })
  })
})
