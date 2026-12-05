// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { createBrowserTicker } from './browserTicker'

function changeVisibility(state: DocumentVisibilityState) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state)
  document.dispatchEvent(new Event('visibilitychange'))
}

describe('browser ticker', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  test('AC-02 ticker fires several times a second and stops after unsubscribe', () => {
    const onTick = vi.fn()
    const unsubscribe = createBrowserTicker().subscribe(onTick)

    vi.advanceTimersByTime(249)
    expect(onTick).toHaveBeenCalledTimes(0)
    vi.advanceTimersByTime(1)
    expect(onTick).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(750)
    expect(onTick).toHaveBeenCalledTimes(4)

    unsubscribe()
    vi.advanceTimersByTime(1000)
    changeVisibility('visible')
    expect(onTick).toHaveBeenCalledTimes(4)
    expect(vi.getTimerCount()).toBe(0)
  })

  test('AC-10 ticker fires at once when the page becomes visible', () => {
    const onTick = vi.fn()
    const unsubscribe = createBrowserTicker().subscribe(onTick)

    changeVisibility('hidden')
    expect(onTick).toHaveBeenCalledTimes(0)
    changeVisibility('visible')
    expect(onTick).toHaveBeenCalledTimes(1)

    unsubscribe()
  })

  test('subscribing again after unsubscribing leaves one interval and one listener', () => {
    const ticker = createBrowserTicker()
    const onTick = vi.fn()
    ticker.subscribe(onTick)()
    const unsubscribe = ticker.subscribe(onTick)

    expect(vi.getTimerCount()).toBe(1)
    changeVisibility('visible')
    expect(onTick).toHaveBeenCalledTimes(1)

    unsubscribe()
  })
})
