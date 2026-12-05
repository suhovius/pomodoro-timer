// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { App } from './App'

afterEach(cleanup)

test('app boots and shows its title', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Pomodoro timer' })).toBeTruthy()
})
