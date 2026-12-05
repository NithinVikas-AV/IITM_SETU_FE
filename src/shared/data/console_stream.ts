/* Live snapshot hook for the org apps over server-sent events.
   Subscribes to the console stream (or polls the snapshot when the backend has none), notes which requests arrived after load, and falls back to the storyboard offline (FR-82, W6).
   Used by: main.tsx. Depends on: console_api.ts, demo_snapshot.ts. */
import { useEffect, useState } from "react";
import { fetchSnapshot, STREAM_URL } from "./console_api";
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
// How often to re-read the snapshot when the backend has no event stream.
const POLL_MS = 3000;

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

/** Poll GET /snapshot until stopped; used when the backend has no event stream. Returns the stop function. */
function pollSnapshots(onSnapshot: (snapshot: ConsoleSnapshot) => void, onOffline: () => void): () => void {
  let stopped = false;
  const tick = async () => {
    try {
      onSnapshot(await fetchSnapshot());
    } catch {
      onOffline();
    }
    if (!stopped) timer = window.setTimeout(() => void tick(), POLL_MS);
  };
  let timer = window.setTimeout(() => void tick(), 0);
  return () => { stopped = true; window.clearTimeout(timer); };
}

/** Follow the live snapshot stream; if the stream never opens, poll the snapshot instead. Keeps the last live data on a drop. */
export function useConsoleSnapshot(): SnapshotState {
  const [state, setState] = useState<SnapshotState>({ snapshot: DEMO_SNAPSHOT, connection: "connecting", arrived: [] });

  useEffect(() => {
    const apply = (snapshot: ConsoleSnapshot) => setState((current) => withSnapshot(current, snapshot));
    const offline = () => setState((current) => ({ ...current, connection: "offline" }));
    let streamed = false;
    let stopPolling: (() => void) | null = null;
    const source = new EventSource(STREAM_URL);
    source.addEventListener(SNAPSHOT_EVENT, (event) => {
      streamed = true;
      apply(JSON.parse((event as MessageEvent<string>).data) as ConsoleSnapshot);
    });
    source.onerror = () => {
      if (streamed) { offline(); return; }
      // No stream on this backend (or not allowed): switch to polling GET /snapshot.
      source.close();
      stopPolling ??= pollSnapshots(apply, offline);
    };
    return () => { source.close(); stopPolling?.(); };
  }, []);

  return state;
}
