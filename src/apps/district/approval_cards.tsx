/* "Needs your decision": the Collector's approval cards; each drafted mandate can be reviewed and edited before signing.
   A named official decides every needs_approval request, signed with a staff ID, never a name (FR-83, G10, AC-01, AC-08).
   Used by: district_app.tsx. Depends on: console_api.ts, mandate_store.ts, mandate_editor.tsx, plain_language.ts. */
import { useState } from "react";
import { useAction } from "../../shared/components/use_action";
import { decideApproval } from "../../shared/data/console_api";
import type { ApprovalEntry, ApprovalKind } from "../../shared/data/console_types";
import { termRows } from "../../shared/data/mandate_rules";
import { decideDraft, useMandateBook } from "../../shared/data/mandate_store";
import type { IncidentCommandTerms, MandateDraft } from "../../shared/data/mandate_types";
import { humanizeSummary, incidentLabel } from "../../shared/data/plain_language";
import { DEFAULT_SIGNER, MandateEditor } from "./mandate_editor";

/** Approve / reject for an approval with no draft terms yet (live backend); offline the buttons explain why they are off. */
function LiveDecisionButtons({ approvalId, kind, live }: { approvalId: string; kind: ApprovalKind | undefined; live: boolean }) {
  const { busy, error, run } = useAction();
  const decide = (approve: boolean) => run(() => decideApproval(approvalId, approve, kind));
  return (
    <div className="decision-buttons">
      <div className="row">
        <button className="btn danger large" disabled={busy || !live} onClick={() => void decide(false)}>✕ Reject</button>
        <button className="btn approve large" disabled={busy || !live} onClick={() => void decide(true)}>✓ Approve</button>
      </div>
      {!live && <span className="muted small">Connect the live backend to decide</span>}
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}

/** The drafted terms in one line each, so the Collector sees what they would sign. */
function DraftTerms({ terms }: { terms: IncidentCommandTerms }) {
  return (
    <dl className="mnd-terms compact">
      {termRows(terms).map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}
    </dl>
  );
}

/** Review / reject / approve-as-drafted for a draft with terms. */
function DraftButtons({ draft, onReview }: { draft: MandateDraft; onReview: () => void }) {
  const { busy, error, run } = useAction();
  return (
    <div className="decision-buttons">
      <div className="row">
        <button className="btn danger large" disabled={busy} onClick={() => void run(() => decideDraft(draft.approval_id, false, DEFAULT_SIGNER, draft.terms))}>✕ Reject</button>
        <button className="btn large" disabled={busy} onClick={onReview}>✎ Review and edit</button>
        <button className="btn approve large" disabled={busy} onClick={() => void run(() => decideDraft(draft.approval_id, true, DEFAULT_SIGNER, draft.terms))}>✓ Approve as drafted</button>
      </div>
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}

/** One pending approval: the drafted mandate with its terms, or the plain summary when there is no draft. */
function ApprovalCard({ entry, draft, live }: { entry: ApprovalEntry; draft: MandateDraft | undefined; live: boolean }) {
  const [editing, setEditing] = useState(false);
  const request = humanizeSummary(entry.summary.replace(entry.incident_id, "").trim());
  if (draft && editing) {
    return (
      <article className="approval-card editing">
        <div className="approval-body"><span className="approval-kind">Set the incident mandate</span><h3>{incidentLabel(entry.incident_id)}</h3></div>
        <MandateEditor mode="draft" base={draft.terms} onCancel={() => setEditing(false)}
          onSign={(terms, signer) => decideDraft(draft.approval_id, true, signer, terms as IncidentCommandTerms)} />
      </article>
    );
  }
  return (
    <article className="approval-card">
      <div className="approval-body">
        <span className="approval-kind">Approval needed · incident command mandate</span>
        <h3>{incidentLabel(entry.incident_id)}</h3>
        {draft ? <><span className="muted small">Drafted by {draft.drafted_by}</span><DraftTerms terms={draft.terms} /></> : <p className="approval-request">{request}</p>}
        <span className="ids">{entry.approval_id}</span>
      </div>
      {draft ? <DraftButtons draft={draft} onReview={() => setEditing(true)} /> : <LiveDecisionButtons approvalId={entry.approval_id} kind={entry.kind} live={live} />}
    </article>
  );
}

/** The decision area: pending cards (minus drafts already decided here), or a calm note that nothing is waiting. */
export function ApprovalCards({ entries, live }: { entries: ApprovalEntry[]; live: boolean }) {
  const { drafts } = useMandateBook();
  const draftFor = (id: string) => drafts.find((draft) => draft.approval_id === id);
  const pending = entries.filter((entry) => entry.status === "pending" && !draftFor(entry.approval_id)?.decided);
  return (
    <section className="decision-area">
      <div className="decision-head">
        <h2>Needs your decision {pending.length > 0 && <span className="pending-count">{pending.length}</span>}</h2>
      </div>
      {pending.length === 0 ? (
        <p className="all-clear">✓ Nothing is waiting for you. Approved mandates are under the Mandates tab.</p>
      ) : (
        pending.map((entry) => <ApprovalCard key={entry.approval_id} entry={entry} draft={draftFor(entry.approval_id)} live={live} />)
      )}
    </section>
  );
}
