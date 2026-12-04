/* "Needs your decision": the Collector's approval cards with large Approve / Reject buttons.
   A named official decides every needs_approval request; the decision is signed with a staff ID, never a name (FR-83, G10, AC-01, AC-08).
   Used by: district_app.tsx. Depends on: console_api.ts, use_action.ts, plain_language.ts. */
import { useState } from "react";
import { useAction } from "../../shared/components/use_action";
import { decideApproval } from "../../shared/data/console_api";
import type { ApprovalEntry } from "../../shared/data/console_types";
import { humanizeSummary, incidentLabel } from "../../shared/data/plain_language";

/** Approve / reject for one approval; offline the buttons explain why they are off. */
function DecisionButtons({ approvalId, approver, live }: { approvalId: string; approver: string; live: boolean }) {
  const { busy, error, run } = useAction();
  const decide = (approve: boolean) => run(() => decideApproval(approvalId, approver, approve));
  const blocked = busy || !live || !approver;
  return (
    <div className="decision-buttons">
      <div className="row">
        <button className="btn danger large" disabled={blocked} onClick={() => void decide(false)}>✕ Reject</button>
        <button className="btn approve large" disabled={blocked} onClick={() => void decide(true)}>✓ Approve</button>
      </div>
      {!live && <span className="muted small">Connect the live backend to decide</span>}
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}

/** One pending approval as a card: what, how much, and the decision. */
function ApprovalCard({ entry, approver, live }: { entry: ApprovalEntry; approver: string; live: boolean }) {
  const request = humanizeSummary(entry.summary.replace(entry.incident_id, "").trim());
  return (
    <article className="approval-card">
      <div className="approval-body">
        <span className="approval-kind">Approval needed</span>
        <h3>{incidentLabel(entry.incident_id)}</h3>
        <p className="approval-request">{request}</p>
        <span className="ids">{entry.approval_id}</span>
      </div>
      <DecisionButtons approvalId={entry.approval_id} approver={approver} live={live} />
    </article>
  );
}

/** The decision area: pending cards, or a calm note that nothing is waiting, plus who is signing. */
export function ApprovalCards({ entries, live, defaultApprover }: { entries: ApprovalEntry[]; live: boolean; defaultApprover: string }) {
  const [approver, setApprover] = useState(defaultApprover);
  const pending = entries.filter((entry) => entry.status === "pending");
  return (
    <section className="decision-area">
      <div className="decision-head">
        <h2>Needs your decision {pending.length > 0 && <span className="pending-count">{pending.length}</span>}</h2>
        <label className="signer small">
          Signing as
          <input className="field mono" value={approver} onChange={(event) => setApprover(event.target.value.trim())} title="Staff ID or role label, never a name: it goes into the audit log" />
        </label>
      </div>
      {pending.length === 0 ? (
        <p className="all-clear">✓ Nothing is waiting for you.</p>
      ) : (
        pending.map((entry) => <ApprovalCard key={entry.approval_id} entry={entry} approver={approver} live={live} />)
      )}
    </section>
  );
}
