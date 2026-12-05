// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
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
