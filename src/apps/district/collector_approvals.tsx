/* Collector "Approvals": the queue on the left, the chosen request on the right with why it waits, its facts and the four checks.
   Approve or deny with an optional note the requester sees; a person decides everything over the limit (BR-03, FR-83, AC-01).
   Used by: district_app.tsx. Depends on: ui_kit.tsx, form_kit.tsx, trust_checks.tsx, collector_story.ts. */
import { useState } from "react";
import { Field, TextArea } from "../../shared/components/form_kit";
import { TrustChecks } from "../../shared/components/trust_checks";
import { Button, Card, Columns, Note, Pill } from "../../shared/components/ui_kit";
import { QUEUE, type QueueItem } from "./collector_story";

export type Verdict = "approved" | "denied";
interface ApprovalsProps { selected: string; onSelect: (id: string) => void; verdicts: Record<string, Verdict>; onDecide: (id: string, verdict: Verdict) => void }

/** One entry in the waiting list. */
function QueueEntry({ item, active, verdict, onSelect }: { item: QueueItem; active: boolean; verdict: Verdict | undefined; onSelect: () => void }) {
  return (
    <button className={active ? "os-queue-item active" : "os-queue-item"} onClick={onSelect}>
      <strong>{item.title}</strong>
      <span className="os-muted small">{item.from} · {item.ago}</span>
      {verdict ? <Pill tone={verdict === "approved" ? "ok" : "bad"} label={verdict === "approved" ? "Approved" : "Denied"} /> : <Pill tone="warn" label={item.flag} />}
    </button>
  );
}

/** The review panel for one request. */
function ReviewPanel({ item, verdict, onDecide }: { item: QueueItem; verdict: Verdict | undefined; onDecide: (verdict: Verdict) => void }) {
  const [note, setNote] = useState("");
  const allPass = item.checks.every((check) => check.result === "pass");
  return (
    <Card>
      <div className="os-review-head"><h2 className="os-h-big">{item.title}</h2><span className="os-muted">Asked by {item.from}, {item.ago}</span></div>
      {verdict
        ? <Note icon={verdict === "approved" ? "check" : "x"} tone={verdict === "approved" ? "ok" : "bad"} title={verdict === "approved" ? "You approved this" : "You denied this"}>{`${item.noteTo} has been told. A receipt is on the ledger.`}</Note>
        : <Note icon="alert" tone="warn" title="Needs your decision">{item.why}</Note>}
      <div className="os-facts">
        {item.facts.map(([label, value]) => <div key={label} className="os-fact"><span className="os-label">{label}</span><strong>{value}</strong></div>)}
      </div>
      <h3 className="os-sub">{allPass ? "Four checks passed" : "Checks"}</h3>
      <div className="os-checks-grid"><TrustChecks checks={item.checks} /></div>
      {!verdict && (
        <>
          <Field label={`Note to ${item.noteTo} (optional)`}><TextArea value={note} onChange={setNote} rows={2} /></Field>
          <div className="os-actions start">
            <Button kind="primary" onClick={() => onDecide("approved")}>{item.approveLabel}</Button>
            <Button kind="danger" onClick={() => onDecide("denied")}>Deny request</Button>
          </div>
        </>
      )}
    </Card>
  );
}

/** The Approvals page. */
export function CollectorApprovals({ selected, onSelect, verdicts, onDecide }: ApprovalsProps) {
  const item = QUEUE.find((entry) => entry.id === selected) ?? QUEUE[0];
  const decided = Object.values(verdicts);
  const approved = decided.filter((verdict) => verdict === "approved").length;
  return (
    <Columns side={360} lead>
      <div className="os-stack">
        <Card title="Waiting for you">
          <div className="os-queue">
            {QUEUE.map((entry) => <QueueEntry key={entry.id} item={entry} active={entry.id === item?.id} verdict={verdicts[entry.id]} onSelect={() => onSelect(entry.id)} />)}
          </div>
        </Card>
        <span className="os-muted small">Decided today: {2 + approved} approved, {1 + decided.length - approved} denied</span>
      </div>
      {item && <ReviewPanel key={item.id} item={item} verdict={verdicts[item.id]} onDecide={(verdict) => onDecide(item.id, verdict)} />}
    </Columns>
  );
}
