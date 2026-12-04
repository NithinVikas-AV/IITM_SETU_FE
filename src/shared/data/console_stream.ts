/* Live snapshot hook for the org apps over server-sent events.
   Subscribes to the console stream, notes which requests arrived after load, and falls back to the storyboard offline (FR-82, W6).
   Used by: main.tsx. Depends on: console_api.ts, demo_snapshot.ts. */
import { useEffect, useState } from "react";
import { STREAM_URL } from "./console_api";
import type { ConsoleSnapshot } from "./console_types";
import { DEMO_SNAPSHOT } from "./demo_snapshot";

export type Connection = "connecting" | "live" | "offline";

export interface SnapshotState {
  snapshot: ConsoleSnapshot;
  connection: Connection;
  /** Request ids that arrived while this page was open, oldest first; drives highlights and toasts. */
  arrived: string[];
}

const SNAPSHOT_EVENT = "snapshot";
// Enough for a whole demo run; older arrivals no longer animate anyway.
const MAX_ARRIVALS = 40;

/** Ids in the next snapshot that the previous one did not have. */
function newRequestIds(previous: ConsoleSnapshot, next: ConsoleSnapshot): string[] {
  const known = new Set(previous.requests.map((entry) => entry.request_id));
  return next.requests.map((entry) => entry.request_id).filter((id) => !known.has(id));
}

/** State after one snapshot event: arrivals count only once we were already live. */
function withSnapshot(current: SnapshotState, snapshot: ConsoleSnapshot): SnapshotState {
  const fresh = current.connection === "live" ? newRequestIds(current.snapshot, snapshot) : [];
  return { snapshot, connection: "live", arrived: [...current.arrived, ...fresh].slice(-MAX_ARRIVALS) };
}

/** Follow the live snapshot stream; the browser reconnects by itself after a dropped connection. */
export function useConsoleSnapshot(): SnapshotState {
  const [state, setState] = useState<SnapshotState>({ snapshot: DEMO_SNAPSHOT, connection: "connecting", arrived: [] });

  useEffect(() => {
    const source = new EventSource(STREAM_URL);
    source.addEventListener(SNAPSHOT_EVENT, (event) => {
      const snapshot = JSON.parse((event as MessageEvent<string>).data) as ConsoleSnapshot;
      setState((current) => withSnapshot(current, snapshot));
    });
    // Keep the last live data on a drop; show the storyboard only if we never connected.
    source.onerror = () => setState((current) => ({ ...current, connection: "offline" }));
    return () => source.close();
  }, []);

  return state;
}
