import type { Clock } from '../app/clock'
import type { StateStore } from '../app/stateStore'
import type { Ticker } from '../app/ticker'
import { useFocusSession } from '../app/useFocusSession'
import styles from './App.module.css'
import { FocusTimer } from './FocusTimer'

interface AppProps {
  store: StateStore
  clock: Clock
  ticker: Ticker
}

export function App({ store, clock, ticker }: AppProps) {
  const focusSession = useFocusSession(store, clock, ticker)

  return (
    <main className={styles.page}>
      <h1>Pomodoro timer</h1>
      <FocusTimer {...focusSession} />
    </main>
  )
}
