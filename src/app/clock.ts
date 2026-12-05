/** Implemented by an adapter in src/infra/. */
export interface Clock {
  /** Current time in milliseconds since the Unix epoch. */
  now(): number
}
