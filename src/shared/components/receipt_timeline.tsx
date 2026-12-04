/* Commitment receipts in plain words: what was promised to whom, when, and whether its hash still matches.
   The evidence trail for compensation and audit (FR-84, AC-12, T5).
   Used by: boatcoop, ngo, auditor apps. Depends on: status_badge.tsx, decision_feed.tsx (clockTime), plain_language.ts. */
import type { HashStatus, ReceiptEntry } from "../data/console_types";
import { assetLabel, incidentLabel } from "../data/plain_language";
import { clockTime } from "./decision_feed";
import { Empty } from "./panel";
import { Badge, type Tone } from "./status_badge";

const HASH_LABEL: Record<HashStatus, string> = {
  verified: "Proof matches",
  mismatch: "Proof does NOT match",
  pending_gateway: "Being anchored"
};
const HASH_ICON: Record<HashStatus, string> = { verified: "✓", mismatch: "✕", pending_gateway: "…" };
const HASH_TONE: Record<HashStatus, Tone> = { verified: "ok", mismatch: "bad", pending_gateway: "warn" };

/** Shorten a 0x hash to its head and tail so it fits in a row. */
export function shortHash(hash: string | null): string {
  if (!hash) return "—";
  return hash.length > 18 ? `${hash.slice(0, 10)}…${hash.slice(-6)}` : hash;
}

/** The hash check as a badge. */
export function HashBadge({ status }: { status: HashStatus }) {
  return <Badge text={HASH_LABEL[status]} tone={HASH_TONE[status]} icon={HASH_ICON[status]} />;
}

/** Receipts as readable lines, in the order given. */
export function ReceiptTimeline({ entries }: { entries: ReceiptEntry[] }) {
  if (entries.length === 0) return <Empty text="No commitments yet" />;
  return (
    <ul className="receipt-list">
      {entries.map((entry) => (
        <li key={entry.receipt_id} className="receipt-row">
          <span className="mono muted">{clockTime(entry.at)}</span>
          <span className="receipt-what">
            <strong>{assetLabel(entry.lot_id)}</strong>
            {entry.quantity > 1 && <span> × {entry.quantity}</span>}
            <span className="muted"> → {incidentLabel(entry.camp_id)}</span>
            <span className="ids" title={entry.terms_hash ?? ""}>{entry.receipt_id} · {shortHash(entry.terms_hash)}</span>
          </span>
          <HashBadge status={entry.hash_status} />
        </li>
      ))}
    </ul>
  );
}
