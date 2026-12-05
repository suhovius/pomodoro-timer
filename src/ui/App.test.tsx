// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { defaultState } from '../app/stateStore'
import { App } from './App'

afterEach(cleanup)

function setup() {
  let now = 1_796_463_600_000
  let onTick = () => {}
  render(
    <App
      store={{ load: defaultState, save: () => {} }}
      clock={{ now: () => now }}
      ticker={{
        subscribe(listener) {
          onTick = listener
          return () => {}
        },
      }}
    />,
  )

  return {
    advance(ms: number) {
      now += ms
    },
    tick: () => act(() => onTick()),
  }
}

function pressStart() {
  fireEvent.click(screen.getByRole('button', { name: 'Start focus session' }))
}

test('app boots and shows its title and the offer to start', () => {
  setup()

  expect(screen.getByRole('heading', { name: 'Pomodoro timer' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Start focus session' })).toBeTruthy()
})

test('AC-01 pressing start shows the running session at once', () => {
  setup()

  pressStart()

  expect(screen.getByText('Focus session running')).toBeTruthy()
  expect(screen.getByText('25:00')).toBeTruthy()
})

test('AC-02 screen counts down as time passes', () => {
  const { advance, tick } = setup()
  pressStart()

  advance(1000)
  tick()

  expect(screen.getByText('24:59')).toBeTruthy()
})
