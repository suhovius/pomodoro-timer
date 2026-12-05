// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, onTestFinished, test } from 'vitest'
import { createLocalStorageStore, STORAGE_KEY } from '../infra/localStorageStore'
import { App } from './App'

afterEach(cleanup)

const START = 'Start focus session'
const READY = ['Pomodoro timer', START]
const RUNNING = (time: string) => ['Pomodoro timer', 'Focus session running', time, 'Pause', 'Stop']
const PAUSED = (time: string) => ['Pomodoro timer', 'Paused', time, 'Resume', 'Stop']
const COMPLETED = ['Pomodoro timer', 'Focus session completed', START]

const MINUTE = 60_000

function memoryStorage(saved?: string) {
  const items = new Map<string, string>()
  if (saved !== undefined) items.set(STORAGE_KEY, saved)
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  }
}

/** One browser: its storage and clock outlive each opening of the app. */
function browser(storage = memoryStorage()) {
  let now = 1_796_463_600_000
  const listeners = new Set<() => void>()
  let unmount: (() => void) | undefined

  const app = {
    open() {
      unmount = render(
        <App
          store={createLocalStorageStore(() => storage)}
          clock={{ now: () => now }}
          ticker={{
            subscribe(onTick) {
              listeners.add(onTick)
              return () => void listeners.delete(onTick)
            },
          }}
        />,
      ).unmount
    },
    close() {
      unmount?.()
    },
    advance(ms: number) {
      now += ms
    },
    tick() {
      act(() => listeners.forEach((onTick) => onTick()))
    },
    now: () => now,
  }
  app.open()
  return app
}

/** Everything the screen says, so that an unexpected warning would show up too. */
function shown() {
  const parts = screen.getByRole('main').querySelectorAll('h1, p, button')
  const text = screen.getByRole('main').textContent
  expect(Array.from(parts, (part) => part.textContent).join('')).toBe(text)
  return Array.from(parts, (part) => part.textContent)
}

function press(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

describe('while the app is open', () => {
  test('AC-03 completion stays until a new session starts', () => {
    const app = browser()
    press(START)

    app.advance(25 * MINUTE)
    app.tick()
    app.advance(60 * MINUTE)
    app.tick()
    expect(shown()).toEqual(COMPLETED)

    press(START)
    expect(shown()).toEqual(RUNNING('25:00'))
  })

  test('AC-04 paused session does not count down', () => {
    const app = browser()
    press(START)
    app.advance(MINUTE)
    press('Pause')

    app.advance(10 * MINUTE)
    app.tick()

    expect(shown()).toEqual(PAUSED('24:00'))
  })

  test('AC-05 resumed session counts down from the paused value, then completes', () => {
    const app = browser()
    press(START)
    app.advance(MINUTE)
    press('Pause')
    app.advance(10 * MINUTE)

    press('Resume')
    expect(shown()).toEqual(RUNNING('24:00'))

    app.advance(24 * MINUTE - 1000)
    app.tick()
    expect(shown()).toEqual(RUNNING('00:01'))

    app.advance(1000)
    app.tick()
    expect(shown()).toEqual(COMPLETED)
  })

  test.each(['running', 'paused'])(
    'AC-06 stop returns a %s session to ready, also after reopening past its old end',
    (state) => {
      const app = browser()
      press(START)
      if (state === 'paused') press('Pause')

      press('Stop')
      expect(shown()).toEqual(READY)

      app.close()
      app.advance(30 * MINUTE)
      app.open()
      expect(shown()).toEqual(READY)
    },
  )

  test('AC-10 a single late tick completes the session', () => {
    const app = browser()
    press(START)

    app.advance(40 * MINUTE)
    app.tick()

    expect(shown()).toEqual(COMPLETED)
  })
})

describe('reopening', () => {
  test('AC-08 reopening before the end keeps the session running', () => {
    const app = browser()
    press(START)
    app.close()

    app.advance(10 * MINUTE)
    app.open()

    expect(shown()).toEqual(RUNNING('15:00'))
  })

  test('AC-09 reopening after the end shows the completion, also on a further reopen', () => {
    const app = browser()
    press(START)
    app.close()

    app.advance(40 * MINUTE)
    app.open()
    expect(shown()).toEqual(COMPLETED)

    app.close()
    app.advance(24 * 60 * MINUTE)
    app.open()
    expect(shown()).toEqual(COMPLETED)
  })

  test('AC-11 reopening a paused session keeps it paused', () => {
    const app = browser()
    press(START)
    app.advance(MINUTE)
    press('Pause')
    app.close()

    app.advance(24 * 60 * MINUTE)
    app.open()

    expect(shown()).toEqual(PAUSED('24:00'))
  })
})

describe('unusable saved data and separate browsers', () => {
  test.each([
    ['nothing', undefined],
    ['unreadable text', '{oops'],
    ['a version 1 record', '{"version":1}'],
    ['a wrongly shaped record', '{"version":2,"session":{"status":"running"}}'],
    [
      'a session running more than 25 minutes ahead',
      '{"version":2,"session":{"status":"running","endsAt":9999999999999}}',
    ],
    ['a paused session with no time left', '{"version":2,"session":{"status":"paused","remainingMs":0}}'],
  ])('AC-12 %s opens the ready state', (_, saved) => {
    browser(memoryStorage(saved))

    expect(shown()).toEqual(READY)
  })

  test('AC-13 all actions work when every write is refused, with no warning', () => {
    // An error thrown in a click handler is only reported to the page, not to the test.
    const pageErrors: unknown[] = []
    const onError = (event: ErrorEvent) => {
      event.preventDefault()
      pageErrors.push(event.error)
    }
    window.addEventListener('error', onError)
    onTestFinished(() => window.removeEventListener('error', onError))
    const app = browser({
      getItem: () => null,
      setItem: () => {
        throw new Error('quota exceeded')
      },
    })

    press(START)
    expect(shown()).toEqual(RUNNING('25:00'))
    press('Pause')
    expect(shown()).toEqual(PAUSED('25:00'))
    press('Resume')
    expect(shown()).toEqual(RUNNING('25:00'))
    press('Stop')
    expect(shown()).toEqual(READY)
    press(START)
    app.advance(25 * MINUTE)
    app.tick()
    expect(shown()).toEqual(COMPLETED)
    expect(pageErrors).toEqual([])
  })

  test('AC-14 a second browser sees no session and leaves the first one alone', () => {
    const first = browser()
    press(START)
    first.close()

    const second = browser()
    expect(shown()).toEqual(READY)
    second.close()

    first.open()
    expect(shown()).toEqual(RUNNING('25:00'))
  })
})
