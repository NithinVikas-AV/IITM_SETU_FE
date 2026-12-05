/* Read-only views of a mandate: a compact list row, and the full panel with meters, every term and its change history.
   Turns the claims inside a credential into numbers and plain words the Collector can check at a glance (FR-80, NFR-06).
   Used by: mandates_view.tsx. Depends on: mandate_rules.ts, mandate_types.ts, plain_language.ts, status_badge.tsx. */
import { StateBadge } from "../../shared/components/status_badge";
import { dateWord, hoursUntil, termRows } from "../../shared/data/mandate_rules";
import type { MandateRecord } from "../../shared/data/mandate_types";
import { credentialLabel, formatInr, partyLabel } from "../../shared/data/plain_language";

/** "Incident Commander's agent · Rescue Force" for agents, the org name for orgs. */
export function holderText(holder: string): string {
  const party = partyLabel(holder);
  return holder.startsWith("AG-") ? `${party.role} · ${party.name}` : party.name;
}

/** "Replaced" for a superseded mandate, otherwise the live state badge. */
function StatusPill({ record }: { record: MandateRecord }) {
  if (record.superseded_by) return <span className="badge">↻ Replaced</span>;
  return <StateBadge state={record.status} />;
}

/** A labelled bar of how much of a limit is used: amber from 75 %, red when full. */
function Meter({ label, used, max, text }: { label: string; used: number; max: number; text: string }) {
  const share = max > 0 ? Math.min(1, used / max) : 0;
  const tone = share >= 1 ? "bad" : share >= 0.75 ? "warn" : "ok";
  return (
    <div className="mnd-meter">
      <div className="mnd-meter-head"><span>{label}</span><strong className="mono">{text}</strong></div>
      <div className="mnd-bar"><span className={tone} style={{ width: `${share * 100}%` }} /></div>
    </div>
  );
}

/** One mandate in the list: holder, kind, the key numbers and its state. */
export function MandateRow({ record, selected, onSelect }: { record: MandateRecord; selected: boolean; onSelect: () => void }) {
  const left = hoursUntil(record.terms.valid_until);
  const where = record.kind === "T2" ? record.terms.area.join(", ") : record.terms.hazards.join(", ");
  return (
    <button className={`mnd-row ${selected ? "selected" : ""} ${record.superseded_by ? "replaced" : record.status}`} onClick={onSelect}>
      <div className="mnd-row-top"><strong>{holderText(record.holder)}</strong><StatusPill record={record} /></div>
      <span className="muted small">{credentialLabel(record.kind).name} · {where}</span>
      <span className="mnd-row-facts small">
        {record.kind === "T2" && <span>{formatInr(record.spent_inr)} / {formatInr(record.terms.max_spend_inr)}</span>}
        <span className={left < 6 ? "warn-text" : ""}>{left < 1 ? "Ended" : left > 72 ? `until ${dateWord(record.terms.valid_until)}` : `${Math.round(left)} h left`}</span>
      </span>
    </button>
  );
}

/** Spending and time meters for a T2. */
function IncidentMeters({ record }: { record: MandateRecord }) {
  if (record.kind !== "T2") return null;
  const total = (new Date(record.terms.valid_until).getTime() - new Date(record.issued_at).getTime()) / 3_600_000;
  const left = hoursUntil(record.terms.valid_until);
  return (
    <div className="mnd-meters">
      <Meter label="Spent of limit" used={record.spent_inr} max={record.terms.max_spend_inr} text={`${formatInr(record.spent_inr)} / ${formatInr(record.terms.max_spend_inr)}`} />
      <Meter label={`Time · ends ${dateWord(record.terms.valid_until)}`} used={total - left} max={total} text={`${Math.round(left)} h left`} />
    </div>
  );
}

/** Where this mandate came from and what replaced it. */
function History({ record, onOpen }: { record: MandateRecord; onOpen: (id: string) => void }) {
  if (!record.supersedes && !record.superseded_by) return null;
  return (
    <div className="mnd-history small">
      {record.supersedes && <span>Replaces <button className="link" onClick={() => onOpen(record.supersedes ?? "")}>{record.supersedes}</button>{record.change_note ? ` · “${record.change_note}”` : ""}</span>}
      {record.superseded_by && <span>Replaced by <button className="link" onClick={() => onOpen(record.superseded_by ?? "")}>{record.superseded_by}</button>; no longer accepted anywhere.</span>}
    </div>
  );
}

/** The full panel for one mandate. */
export function MandateDetail({ record, onOpen }: { record: MandateRecord; onOpen: (id: string) => void }) {
  return (
    <div className="mnd-detail">
      <div className="mnd-detail-head">
        <div>
          <span className="approval-kind">{credentialLabel(record.kind).name}</span>
          <h3>{holderText(record.holder)}</h3>
          <span className="ids">{record.credential_id} · signed by {record.issued_by} · {dateWord(record.issued_at)}</span>
        </div>
        <StatusPill record={record} />
      </div>
      <IncidentMeters record={record} />
      <dl className="mnd-terms">
        {termRows(record.terms).map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}
      </dl>
      <History record={record} onOpen={onOpen} />
    </div>
  );
}
