/* The auditor's timeline: filter by organisation and outcome, a ledger table of every request, and the detail drawer.
   Every request, check and decision in one place, newest first (FR-82, FR-84, AC-12).
   Used by: auditor_app.tsx. Depends on: request_drawer.tsx, plain_language.ts, party_filters.ts, shared components. */
import { useState } from "react";
import { RequestParties, clockTime } from "../../shared/components/decision_feed";
import { Empty } from "../../shared/components/panel";
import { DecisionBadge } from "../../shared/components/status_badge";
import { TrustQuestionRow } from "../../shared/components/trust_question_row";
import type { ConsoleSnapshot, DecisionOutcome, RequestFeedEntry } from "../../shared/data/console_types";
import { mentionsParty, newestFirst } from "../../shared/data/party_filters";
import { DECISION_WORD, toolLabel } from "../../shared/data/plain_language";
import { RequestDrawer } from "./request_drawer";

type OutcomeFilter = DecisionOutcome | "all";
const OUTCOMES: OutcomeFilter[] = ["all", "allow", "deny", "needs_approval"];

/** Requests matching the organisation and outcome filters. */
function filtered(snapshot: ConsoleSnapshot, org: string, outcome: OutcomeFilter): RequestFeedEntry[] {
  const agents = snapshot.agents.filter((agent) => agent.org_id === org).map((agent) => agent.agent_id);
  return newestFirst(snapshot.requests).filter((entry) => {
    const orgMatch = org === "all" || mentionsParty(`${entry.requester} ${entry.counterparty}`, [org, ...agents]);
    return orgMatch && (outcome === "all" || entry.decision === outcome);
  });
}

/** The filter bar. */
function Filters({ snapshot, org, setOrg, outcome, setOutcome }: {
  snapshot: ConsoleSnapshot; org: string; setOrg: (org: string) => void; outcome: OutcomeFilter; setOutcome: (outcome: OutcomeFilter) => void;
}) {
  return (
    <div className="au-filters">
      <select className="field" value={org} onChange={(event) => setOrg(event.target.value)} aria-label="Organisation">
        <option value="all">All organisations</option>
        {snapshot.orgs.map((item) => <option key={item.org_id} value={item.org_id}>{item.name}</option>)}
      </select>
      <div className="au-segment" role="group" aria-label="Outcome">
        {OUTCOMES.map((item) => (
          <button key={item} className={item === outcome ? "on" : ""} onClick={() => setOutcome(item)}>
            {item === "all" ? "All" : DECISION_WORD[item]}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Ledger table plus the drawer for the selected row. */
export function AuditTimeline({ snapshot, arrived }: { snapshot: ConsoleSnapshot; arrived: string[] }) {
  const [org, setOrg] = useState("all");
  const [outcome, setOutcome] = useState<OutcomeFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const rows = filtered(snapshot, org, outcome);
  const selected = rows.find((entry) => entry.request_id === selectedId) ?? rows[0];
  return (
    <div className="au-timeline">
      <Filters snapshot={snapshot} org={org} setOrg={setOrg} outcome={outcome} setOutcome={setOutcome} />
      <div className="au-split">
        {rows.length === 0 ? <Empty text="No requests match these filters." /> : (
          <table className="au-table">
            <thead><tr><th>Time</th><th>From → to</th><th>Checks</th><th>Decision</th></tr></thead>
            <tbody>
              {rows.map((entry) => (
                <tr
                  key={entry.request_id} onClick={() => setSelectedId(entry.request_id)} tabIndex={0}
                  onKeyDown={(event) => { if (event.key === "Enter") setSelectedId(entry.request_id); }}
                  className={[entry === selected ? "selected" : "", arrived.includes(entry.request_id) ? "arrived" : ""].join(" ")}
                >
                  <td className="mono">{clockTime(entry.at)}</td>
                  <td><RequestParties entry={entry} /><div className="muted small">{toolLabel(entry.tool)}</div></td>
                  <td><TrustQuestionRow entry={entry} /></td>
                  <td><DecisionBadge decision={entry.decision} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {selected && <RequestDrawer entry={selected} receipts={snapshot.receipts} />}
      </div>
    </div>
  );
}
