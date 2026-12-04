/* Predefined flood-demo snapshot for when no backend is running.
   Lets every org app open offline with the storyboard data (W6-01 fallback, FR-80..FR-85).
   Used by: console_stream.ts. Depends on: demo_snapshot.json, console_types.ts. */
import type { ConsoleSnapshot } from "./console_types";
import demoData from "./demo_snapshot.json";

/** The storyboard snapshot, typed; served only when the live API cannot be reached. */
export const DEMO_SNAPSHOT = demoData as ConsoleSnapshot;
