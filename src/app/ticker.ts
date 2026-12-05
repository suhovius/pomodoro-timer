/** Implemented by an adapter in src/infra/. */
export interface Ticker {
  /** Calls `onTick` whenever the screen should be refreshed. Returns the unsubscribe function. */
  subscribe(onTick: () => void): () => void
}
