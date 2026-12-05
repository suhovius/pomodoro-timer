import { afterEach, expect, test, vi } from 'vitest'
import { createSystemClock } from './systemClock'

afterEach(() => {
  vi.useRealTimers()
})

test('AC-02 now() is the device time in milliseconds and follows it', () => {
  vi.useFakeTimers()
  vi.setSystemTime(1_796_463_600_000)
  const clock = createSystemClock()

  expect(clock.now()).toBe(1_796_463_600_000)

  vi.setSystemTime(1_796_463_601_500)
  expect(clock.now()).toBe(1_796_463_601_500)

  vi.setSystemTime(1_000)
  expect(clock.now()).toBe(1_000)
})
