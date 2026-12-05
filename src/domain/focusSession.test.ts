import { describe, expect, test } from 'vitest'
import {
  FOCUS_DURATION_MS,
  isPlausible,
  pause,
  resume,
  start,
  stop,
  view,
  type FocusSession,
} from './focusSession'

const NOW = 1_796_463_600_000
const END = NOW + FOCUS_DURATION_MS

const running: FocusSession = { status: 'running', endsAt: END }
const paused: FocusSession = { status: 'paused', remainingMs: 754_000 }

describe('start', () => {
  test('AC-01 start creates a running session ending 25 minutes ahead', () => {
    expect(FOCUS_DURATION_MS).toBe(1_500_000)
    expect(start(null, NOW)).toEqual({ status: 'running', endsAt: NOW + 1_500_000 })
  })

  test('AC-07 start is ignored while a session is running or paused', () => {
    expect(start(running, NOW + 1000)).toBe(running)
    expect(start(running, END - 1)).toBe(running)
    expect(start(paused, NOW)).toBe(paused)
  })

  test.each([END, END + 1])('AC-03 start from a completed session at %i begins a new one', (now) => {
    expect(start(running, now)).toEqual({ status: 'running', endsAt: now + FOCUS_DURATION_MS })
  })
})

describe('view', () => {
  test('no session is the ready state', () => {
    expect(view(null, NOW)).toEqual({ state: 'ready' })
  })

  test.each([
    [NOW, FOCUS_DURATION_MS],
    [NOW + 999, FOCUS_DURATION_MS - 999],
    [END - 1, 1],
  ])('AC-02 remaining time is derived from the end time at %i', (now, remainingMs) => {
    expect(view(running, now)).toEqual({ state: 'running', remainingMs })
  })

  test.each([END, END + 1])('AC-03 session is completed at %i, at or after its end', (now) => {
    expect(view(running, now)).toEqual({ state: 'completed' })
  })

  test('a paused session keeps its remaining time whatever the time is', () => {
    expect(view(paused, NOW)).toEqual({ state: 'paused', remainingMs: 754_000 })
    expect(view(paused, NOW + 10_000_000)).toEqual({ state: 'paused', remainingMs: 754_000 })
  })
})

describe('pause', () => {
  test('AC-04 pause freezes the remaining time', () => {
    expect(pause(running, NOW + 60_000)).toEqual({ status: 'paused', remainingMs: 1_440_000 })
    expect(pause(running, END - 1)).toEqual({ status: 'paused', remainingMs: 1 })
  })

  test.each([END, END + 1])('AC-03 pause at %i, after the end, leaves it completed', (now) => {
    expect(pause(running, now)).toBe(running)
    expect(view(pause(running, now), now)).toEqual({ state: 'completed' })
  })

  test('pause does nothing without a running session', () => {
    expect(pause(null, NOW)).toBeNull()
    expect(pause(paused, NOW)).toBe(paused)
  })
})

describe('resume', () => {
  test('AC-05 resume sets a new end time from the frozen value', () => {
    const later = NOW + 3_600_000
    const resumed = resume(paused, later)

    expect(resumed).toEqual({ status: 'running', endsAt: later + 754_000 })
    expect(view(resumed, later + 753_999)).toEqual({ state: 'running', remainingMs: 1 })
    expect(view(resumed, later + 754_000)).toEqual({ state: 'completed' })
  })

  test('AC-05 resume of a session that is not paused leaves it unchanged', () => {
    expect(resume(null, NOW)).toBeNull()
    expect(resume(running, NOW)).toBe(running)
    expect(resume(running, END + 1)).toBe(running)
  })
})

describe('stop', () => {
  test('AC-06 stop discards a running or paused session', () => {
    expect(stop(running, NOW)).toBeNull()
    expect(stop(running, END - 1)).toBeNull()
    expect(stop(paused, NOW)).toBeNull()
    expect(stop(null, NOW)).toBeNull()
  })

  test.each([END, END + 1])('AC-06 stop at %i, after the end, leaves it completed', (now) => {
    expect(stop(running, now)).toBe(running)
    expect(view(stop(running, now), now)).toEqual({ state: 'completed' })
  })
})

describe('isPlausible', () => {
  test.each<[string, FocusSession | null]>([
    ['no session', null],
    ['running, ending exactly 25 minutes ahead', { status: 'running', endsAt: END }],
    ['running, ended long ago', { status: 'running', endsAt: 0 }],
    ['paused with 1 ms left', { status: 'paused', remainingMs: 1 }],
    ['paused with 25 minutes left', { status: 'paused', remainingMs: FOCUS_DURATION_MS }],
  ])('AC-12 accepts %s', (_, session) => {
    expect(isPlausible(session, NOW)).toBe(true)
  })

  test.each<[string, FocusSession]>([
    ['running, ending more than 25 minutes ahead', { status: 'running', endsAt: END + 1 }],
    ['paused with nothing left', { status: 'paused', remainingMs: 0 }],
    ['paused with negative time left', { status: 'paused', remainingMs: -1 }],
    ['paused with more than 25 minutes left', { status: 'paused', remainingMs: 1_500_001 }],
  ])('AC-12 rejects %s', (_, session) => {
    expect(isPlausible(session, NOW)).toBe(false)
  })
})
