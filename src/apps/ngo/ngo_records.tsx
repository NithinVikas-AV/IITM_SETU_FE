/* Relief Partner "Records": every request we sent and what happened to it, from the gateway when live, otherwise the story's rows.
   Plain outcome words so the coordinator can answer "did the kits go?" without reading the ledger (AC-07, AC-10, FR-82).
   Used by: ngo_app.tsx. Depends on: ui_kit.tsx, console_types.ts, plain_language.ts, ngo_story.ts. */
import type { ReactNode } from "react";
import { Card, Pill, Table } from "../../shared/components/ui_kit";
import type { RequestFeedEntry } from "../../shared/data/console_types";
import { humanizeIds, toolLabel } from "../../shared/data/plain_language";
import { RECORDS, type RecordRow, type RecordState } from "./ngo_story";

const STATE_PILL: Record<RecordState, () => ReactNode> = {
  released: () => <Pill tone="ok" label="Released" />,
  waiting: () => <Pill tone="warn" label="Needs approval" />,
  denied: () => <Pill tone="bad" label="Denied" />,
  expired: () => <Pill tone="idle" label="Expired after 72 h" />
};

const DECISION_STATE: Record<RequestFeedEntry["decision"], RecordState> = { allow: "released", deny: "denied", needs_approval: "waiting" };

/** A live gateway request as a records row. */
function fromLive(entry: RequestFeedEntry): RecordRow {
  return {
    id: entry.request_id, what: toolLabel(entry.tool), camp: humanizeIds(entry.counterparty),
    when: new Date(entry.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }), state: DECISION_STATE[entry.decision]
  };
}

const COLUMNS = [{ label: "Request" }, { label: "What" }, { label: "For" }, { label: "When" }, { label: "Outcome" }];

/** The Records page. */
export function NgoRecords({ live, requests }: { live: boolean; requests: RequestFeedEntry[] }) {
  const rows = live && requests.length > 0 ? requests.map(fromLive) : RECORDS;
  return (
    <Card title="Our requests" aside={<span className="os-muted small">Requests expire after 72 h. No payments.</span>}>
      <Table
        columns={COLUMNS} caption="Requests sent by AG-NGO"
        rows={rows.map((row) => [<span className="mono">{row.id}</span>, row.what, row.camp, <span className="os-muted">{row.when}</span>, STATE_PILL[row.state]()])}
      />
    </Card>
  );
}
