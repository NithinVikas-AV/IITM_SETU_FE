/* Rescue Control's list pages: every open SOS, all zone signals from camps, and the records of every boat request with its receipt.
   Plain lists so the commander can check anything the live board summarises; live gateway rows replace the story's where they exist (FR-82, AC-04).
   Used by: rescue_app.tsx. Depends on: ui_kit.tsx, sos_table.tsx, live_board.tsx, request_result.tsx, plain_language.ts, rescue_story.ts. */
import { Card, Pill, Table, type Column } from "../../shared/components/ui_kit";
import type { RequestFeedEntry } from "../../shared/data/console_types";
import { humanizeIds, toolLabel } from "../../shared/data/plain_language";
import { SignalRow } from "./live_board";
import type { RequestOutcome } from "./request_rules";
import { OUTCOME_PILL } from "./request_result";
import { BOARD_STATS, SIGNALS, SOS_QUEUE, type RecordOutcome, type RescueRecord } from "./rescue_story";
import { SosTable, type SosTableProps } from "./sos_table";

/** The SOS page: the full queue with the same actions as the board. */
export function SosPage(props: Omit<SosTableProps, "rows">) {
  return (
    <Card title="Open SOS" aside={<span className="os-muted small">{SOS_QUEUE.length} of {BOARD_STATS.openSos} shown in this demo</span>}>
      <SosTable rows={SOS_QUEUE} {...props} />
    </Card>
  );
}

/** The Zone signals page. */
export function SignalsPage() {
  return (
    <Card title="Zone signals" aside={<span className="os-muted small">{BOARD_STATS.signalsSub}</span>}>
      {SIGNALS.map((signal) => <SignalRow key={signal.title} signal={signal} />)}
      <span className="os-muted small">Camps share counts and conditions, never names.</span>
    </Card>
  );
}

const DECISION_OUTCOME: Record<RequestFeedEntry["decision"], RecordOutcome> = { allow: "committed", deny: "denied", needs_approval: "waiting" };

/** A live gateway request as a record row. */
export function recordFromEntry(entry: RequestFeedEntry): RescueRecord {
  const time = entry.at.length >= 16 ? entry.at.slice(11, 16) : entry.at;
  return {
    id: entry.request_id, what: `${toolLabel(entry.tool)} · ${humanizeIds(entry.counterparty)}`, at: time,
    outcome: DECISION_OUTCOME[entry.decision], receipt: entry.receipt_id ?? "—"
  };
}

/** A request sent in this session as a record row. */
function recordFromOutcome(outcome: RequestOutcome): RescueRecord {
  return { id: outcome.id, what: `${outcome.boats} boats for SOS ${outcome.sosIds.join(", ")}`, at: outcome.at, outcome: outcome.kind, receipt: outcome.receipt.id };
}

const COLUMNS: Column[] = [{ label: "Request", width: 110 }, { label: "What" }, { label: "When", width: 80 }, { label: "Outcome", width: 210 }, { label: "Receipt", width: 150 }];

/** The Records page: this session's requests first, then the earlier ones. */
export function RecordsPage({ sent, earlier }: { sent: RequestOutcome[]; earlier: RescueRecord[] }) {
  const records = [...sent.map(recordFromOutcome), ...earlier];
  const rows = records.map((record) => {
    const pill = OUTCOME_PILL[record.outcome];
    return [<span key="id" className="mono">{record.id}</span>, record.what, <span key="at" className="mono">{record.at}</span>, <Pill key="pill" tone={pill.tone} label={pill.label} />, <span key="r" className="mono os-muted">{record.receipt}</span>];
  });
  return (
    <Card title="Records" aside={<span className="os-muted small">Every request leaves a receipt, denials too</span>}>
      <Table columns={COLUMNS} rows={rows} caption="Boat requests and receipts" />
    </Card>
  );
}
