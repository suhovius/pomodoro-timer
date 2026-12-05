import { useRef, type Ref } from 'react'
import type { FocusSessionControls } from '../app/useFocusSession'
import styles from './FocusTimer.module.css'

const LABELS = {
  running: 'Focus session running',
  paused: 'Paused',
  completed: 'Focus session completed',
}

/** Whole seconds rounded up, so 00:00 is never shown while time is left. */
function formatTime(ms: number): string {
  const seconds = Math.ceil(ms / 1000)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`
}

interface ActionProps {
  label: string
  onClick: () => void
  ref?: Ref<HTMLButtonElement>
}

function Action({ label, onClick, ref }: ActionProps) {
  return (
    <button type="button" ref={ref} className={styles.action} onClick={onClick}>
      {label}
    </button>
  )
}

export function FocusTimer({ view, start, pause, resume, stop }: FocusSessionControls) {
  const firstButton = useRef<HTMLButtonElement>(null)
  const first =
    view.state === 'running'
      ? { label: 'Pause', onClick: pause }
      : view.state === 'paused'
        ? { label: 'Resume', onClick: resume }
        : { label: 'Start focus session', onClick: start }

  /** Stop's own button disappears, so focus moves to the first one, which always stays. */
  function stopAndKeepFocus() {
    firstButton.current?.focus()
    stop()
  }

  return (
    <section className={styles.timer}>
      {/* Always present, so that screen readers announce each change of the label. */}
      <div role="status" className={styles.status}>
        {view.state !== 'ready' && <p className={styles.label}>{LABELS[view.state]}</p>}
      </div>
      {(view.state === 'running' || view.state === 'paused') && (
        <p className={styles.time}>{formatTime(view.remainingMs)}</p>
      )}
      <div className={styles.actions}>
        {/* One element across states, so that keyboard focus stays on it. */}
        <Action ref={firstButton} {...first} />
        {(view.state === 'running' || view.state === 'paused') && (
          <Action label="Stop" onClick={stopAndKeepFocus} />
        )}
      </div>
    </section>
  )
}
