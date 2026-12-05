// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import type { FocusView } from '../domain/focusSession'
import { FocusTimer } from './FocusTimer'

afterEach(cleanup)

const LABELS = ['Focus session running', 'Paused', 'Focus session completed']

function setup(view: FocusView) {
  const actions = { start: vi.fn(), pause: vi.fn(), resume: vi.fn(), stop: vi.fn() }
  const { container } = render(<FocusTimer view={view} {...actions} />)

  return {
    actions,
    labels: () => LABELS.filter((label) => screen.queryByText(label)),
    time: () => container.textContent?.match(/\d\d:\d\d/)?.[0] ?? null,
    buttons: () => screen.queryAllByRole('button').map((button) => button.textContent),
  }
}

describe('FocusTimer states', () => {
  test.each<[string, FocusView, string[], string | null, string[]]>([
    ['AC-06 ready', { state: 'ready' }, [], null, ['Start focus session']],
    [
      'AC-01 AC-07 running',
      { state: 'running', remainingMs: 1_500_000 },
      ['Focus session running'],
      '25:00',
      ['Pause', 'Stop'],
    ],
    [
      'AC-07 paused',
      { state: 'paused', remainingMs: 754_000 },
      ['Paused'],
      '12:34',
      ['Resume', 'Stop'],
    ],
    [
      'AC-03 completed',
      { state: 'completed' },
      ['Focus session completed'],
      null,
      ['Start focus session'],
    ],
  ])('%s screen shows its label, time and only its actions', (_, view, labels, time, buttons) => {
    const screenState = setup(view)

    expect(screenState.labels()).toEqual(labels)
    expect(screenState.time()).toBe(time)
    expect(screenState.buttons()).toEqual(buttons)
  })

  test.each([
    [1_500_000, '25:00'],
    [1_499_001, '25:00'],
    [1_499_000, '24:59'],
    [60_000, '01:00'],
    [59_001, '01:00'],
    [1000, '00:01'],
    [1, '00:01'],
  ])('AC-02 %i ms remaining is shown as %s, rounded up', (remainingMs, expected) => {
    expect(setup({ state: 'running', remainingMs }).time()).toBe(expected)
  })

  test.each<[FocusView, string, 'start' | 'pause' | 'resume' | 'stop']>([
    [{ state: 'ready' }, 'Start focus session', 'start'],
    [{ state: 'completed' }, 'Start focus session', 'start'],
    [{ state: 'running', remainingMs: 1000 }, 'Pause', 'pause'],
    [{ state: 'running', remainingMs: 1000 }, 'Stop', 'stop'],
    [{ state: 'paused', remainingMs: 1000 }, 'Resume', 'resume'],
    [{ state: 'paused', remainingMs: 1000 }, 'Stop', 'stop'],
  ])('in %o the %s button calls %s without confirmation', (view, name, action) => {
    const { actions } = setup(view)

    fireEvent.click(screen.getByRole('button', { name }))

    for (const [key, mock] of Object.entries(actions)) {
      expect(mock).toHaveBeenCalledTimes(key === action ? 1 : 0)
    }
  })
})

const VIEWS: Record<FocusView['state'], FocusView> = {
  ready: { state: 'ready' },
  running: { state: 'running', remainingMs: 1_500_000 },
  paused: { state: 'paused', remainingMs: 754_000 },
  completed: { state: 'completed' },
}

/** The screen with actions that really move it to the next state. */
function Harness({ initial }: { initial: FocusView['state'] }) {
  const [state, setState] = useState(initial)

  return (
    <>
      <FocusTimer
        view={VIEWS[state]}
        start={() => setState('running')}
        pause={() => setState('paused')}
        resume={() => setState('running')}
        stop={() => setState('ready')}
      />
      <button type="button" onClick={() => setState('completed')}>
        time runs out
      </button>
      <button type="button" onClick={() => setState('ready')}>
        session is dropped
      </button>
    </>
  )
}

/** Focuses a button and activates it, as a keyboard user does. */
function activate(name: string) {
  const button = screen.getByRole('button', { name })
  button.focus()
  fireEvent.click(button)
}

describe('keyboard focus', () => {
  test.each<[string, FocusView['state'], string, string]>([
    ['AC-01 start', 'ready', 'Start focus session', 'Pause'],
    ['AC-01 start after a completion', 'completed', 'Start focus session', 'Pause'],
    ['AC-04 pause', 'running', 'Pause', 'Resume'],
    ['AC-05 resume', 'paused', 'Resume', 'Pause'],
    ['AC-06 stop while running', 'running', 'Stop', 'Start focus session'],
    ['AC-06 stop while paused', 'paused', 'Stop', 'Start focus session'],
  ])('%s leaves focus on the first action of the new state', (_, initial, pressed, expected) => {
    render(<Harness initial={initial} />)

    activate(pressed)

    expect(document.activeElement).toBe(screen.getByRole('button', { name: expected }))
  })

  test('AC-03 completion keeps focus that was on the first action', () => {
    render(<Harness initial="running" />)
    screen.getByRole('button', { name: 'Pause' }).focus()

    fireEvent.click(screen.getByRole('button', { name: 'time runs out' }))

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Start focus session' }),
    )
  })

  test.each<[string, FocusView['state'], string]>([
    ['AC-03 completion', 'running', 'time runs out'],
    ['AC-12 a dropped session', 'running', 'session is dropped'],
    ['AC-12 a dropped paused session', 'paused', 'session is dropped'],
  ])('%s moves focus from the removed Stop to the first action', (_, initial, event) => {
    render(<Harness initial={initial} />)
    screen.getByRole('button', { name: 'Stop' }).focus()

    fireEvent.click(screen.getByRole('button', { name: event }))

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Start focus session' }),
    )
  })

  test('AC-03 completion leaves focus outside the timer alone', () => {
    render(<Harness initial="running" />)
    const outside = screen.getByRole('button', { name: 'time runs out' })
    outside.focus()

    fireEvent.click(outside)

    expect(document.activeElement).toBe(outside)
  })

  test('opening the screen does not take focus', () => {
    render(<Harness initial="running" />)

    expect(document.activeElement).toBe(document.body)
  })
})

describe('announcing the state', () => {
  test('AC-03 the state label changes inside one status region that leaves out the time', () => {
    render(<Harness initial="ready" />)
    const status = screen.getByRole('status')
    expect(status.textContent).toBe('')

    activate('Start focus session')
    expect(status.textContent).toBe('Focus session running')

    activate('Pause')
    expect(status.textContent).toBe('Paused')

    fireEvent.click(screen.getByRole('button', { name: 'time runs out' }))
    expect(status.textContent).toBe('Focus session completed')
    expect(screen.getByRole('status')).toBe(status)
  })
})
