/* Frame shared by every app: the department's own page, toasts for new requests and the demo scene bar.
   Each department draws its own header and layout; this only adds what every app needs the same way (W6, FR-82, FR-92).
   Used by: main.tsx and every org app (ConnectionChip). Depends on: app_brands.ts, console_stream.ts, scene_bar.tsx, plain_language.ts. */
import type { ReactNode } from "react";
import type { AppBrand } from "../brand/app_brands";
import type { Connection, SnapshotState } from "../data/console_stream";
import type { RequestFeedEntry } from "../data/console_types";
import { requestsFor } from "../data/party_filters";
import { DECISION_ICON, DECISION_WORD, partyLabel, toolLabel } from "../data/plain_language";
import { SceneBar } from "./scene_bar";

const CONNECTION_LABEL: Record<Connection, string> = {
  connecting: "Connecting…",
  live: "Live",
  offline: "Offline · sample data"
};
// Only the latest few; older toasts have already faded out.
const MAX_TOASTS = 3;

/** Live / offline indicator, placed by each app in its own header. */
export function ConnectionChip({ connection }: { connection: Connection }) {
  return (
    <span className={`chip ${connection}`} title="Each organisation runs its own app; they trust each other only through MandateBridge">
      <span className="dot" />{CONNECTION_LABEL[connection]}
    </span>
  );
}

/** Short notices for requests that just reached this org; each fades out by itself (CSS). */
function ArrivalToasts({ entries }: { entries: RequestFeedEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <div className="toasts" aria-live="polite">
      {entries.slice(-MAX_TOASTS).map((entry) => (
        <div key={entry.request_id} className={`toast ${entry.decision}`}>
          <strong>{DECISION_ICON[entry.decision]} {DECISION_WORD[entry.decision]}</strong>
          <span>{partyLabel(entry.requester).name} → {partyLabel(entry.counterparty).name}</span>
          <span className="muted small">{toolLabel(entry.tool)}</span>
        </div>
      ))}
    </div>
  );
}

interface ShellProps { brand: AppBrand; state: SnapshotState; children: ReactNode }

/** The department's page inside its themed wrapper, plus toasts and the scene bar. */
export function AppShell({ brand, state, children }: ShellProps) {
  // In arrival order, so the newest toast is last (on top of the stack).
  const order = (entry: RequestFeedEntry) => state.arrived.indexOf(entry.request_id);
  const fresh = requestsFor(brand, state.snapshot.requests)
    .filter((entry) => order(entry) >= 0)
    .sort((left, right) => order(left) - order(right));
  return (
    <div className={`app app-${brand.key}`}>
      {children}
      <ArrivalToasts entries={fresh} />
      <SceneBar appKey={brand.key} snapshot={state.snapshot} live={state.connection === "live"} />
    </div>
  );
}
