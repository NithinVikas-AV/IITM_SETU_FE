/* The auditor's detail drawer for one request: decision, reason, the four questions with every check behind them, and its receipt.
   One place to prove why a request was allowed or refused, and that its receipt was not altered (FR-46, FR-84, AC-12, NFR-05).
   Used by: auditor_app.tsx. Depends on: trust_questions.ts, plain_language.ts, shared components. */
import { RequestParties, clockTime } from "../../shared/components/decision_feed";
import { HashBadge, shortHash } from "../../shared/components/receipt_timeline";
import { DecisionBadge } from "../../shared/components/status_badge";
import { CheckList } from "../../shared/components/trust_question_row";
import type { ReceiptEntry, RequestFeedEntry } from "../../shared/data/console_types";
import { reasonSentence, toolLabel } from "../../shared/data/plain_language";
import { answerQuestions } from "../../shared/data/trust_questions";

const STATE_ICON = { pass: "✓", fail: "✕", wait: "⏸", idle: "–" } as const;

/** The receipt block, when the request produced one. */
function ReceiptBlock({ receipt }: { receipt: ReceiptEntry }) {
  return (
    <section className="au-block">
      <h4>Receipt</h4>
      <div className="row"><HashBadge status={receipt.hash_status} /><span className="mono">{receipt.receipt_id}</span></div>
      <div className="mono small" title={receipt.terms_hash ?? ""}>terms hash {shortHash(receipt.terms_hash)}</div>
    </section>
  );
}

/** Drawer content for the selected request. */
export function RequestDrawer({ entry, receipts }: { entry: RequestFeedEntry; receipts: ReceiptEntry[] }) {
  const receipt = receipts.find((item) => item.receipt_id === entry.receipt_id);
  return (
    <aside className="au-drawer" aria-label="Request detail">
      <div className="au-drawer-head">
        <span className="mono muted">{clockTime(entry.at)}</span>
        <RequestParties entry={entry} />
        <span className="muted">{toolLabel(entry.tool)}</span>
        <DecisionBadge decision={entry.decision} big />
        {entry.decision !== "allow" && <p>{reasonSentence(entry.reason, entry.explanation)}</p>}
      </div>
      {answerQuestions(entry).map((result) => (
        <section key={result.key} className={`au-block q-${result.state}`}>
          <h4>{STATE_ICON[result.state]} {result.label} <span className="muted small">{result.question}</span></h4>
          {result.checks.length > 0 ? <CheckList checks={result.checks} /> : <p className="muted small">Not reached</p>}
        </section>
      ))}
      {receipt && <ReceiptBlock receipt={receipt} />}
      <div className="ids">request {entry.request_id}<br />{entry.requester} → {entry.counterparty}<br />reason {entry.reason}</div>
    </aside>
  );
}
