import { describe, expect, test } from 'vitest'
import { FOCUS_DURATION_MS, start, view, type FocusSession } from './focusSession'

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
