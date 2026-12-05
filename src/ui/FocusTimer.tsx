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

function Action({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.action} onClick={onClick}>
      {label}
    </button>
  )
}

export function FocusTimer({ view, start, pause, resume, stop }: FocusSessionControls) {
  return (
    <section className={styles.timer}>
      {view.state !== 'ready' && <p className={styles.label}>{LABELS[view.state]}</p>}
      {(view.state === 'running' || view.state === 'paused') && (
        <p className={styles.time}>{formatTime(view.remainingMs)}</p>
      )}
      <div className={styles.actions}>
        {(view.state === 'ready' || view.state === 'completed') && (
          <Action label="Start focus session" onClick={start} />
        )}
        {view.state === 'running' && <Action label="Pause" onClick={pause} />}
        {view.state === 'paused' && <Action label="Resume" onClick={resume} />}
        {(view.state === 'running' || view.state === 'paused') && (
          <Action label="Stop" onClick={stop} />
        )}
      </div>
    </section>
  )
}
