/** Tells whether what the server needs from outside can be reached. */
export abstract class Readiness {
  /** Resolves when the server can work, and rejects with the reason when it can't. */
  abstract ensureReady(): Promise<void>;
}
