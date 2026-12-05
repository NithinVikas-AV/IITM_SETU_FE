/* The SOS queue table: call number, where, people, minutes waiting, urgency, and the one action that fits the row.
   Calls outside the mandate's zone can only be handed over, never acted on here (BR-02, FR-82).
   Used by: live_board.tsx, rescue_pages.tsx. Depends on: ui_kit.tsx, flood_story.ts, rescue_story.ts. */
import { Button, Pill, Table, type Column } from "../../shared/components/ui_kit";
import { INCIDENT } from "../../shared/data/flood_story";
import type { Sos } from "./rescue_story";

export interface SosTableProps {
  rows: Sos[];
  assigned: Record<string, string>;
  handed: string[];
  /** False when no free boat is left or boats cannot be committed. */
  canAssign: boolean;
  onAssign: (id: string) => void;
  onHandOver: (id: string) => void;
}

const COLUMNS: Column[] = [
  { label: "SOS", width: 64 }, { label: "Where" }, { label: "People", align: "right", width: 70 },
  { label: "Waiting", align: "right", width: 80 }, { label: "Urgency", width: 160 }, { label: "", align: "right", width: 200 }
];

/** The urgency pill, or "Outside mandate" for a call in another zone. */
function UrgencyPill({ sos }: { sos: Sos }) {
  if (sos.zone !== INCIDENT.zone) return <Pill tone="idle" label="Outside mandate" />;
  return sos.urgency === "critical" ? <Pill tone="bad" label="Critical" /> : <Pill tone="warn" label="Urgent" />;
}

/** The row's action: assign a boat, the boat already on the way, or hand over. */
function RowAction({ sos, boat, props }: { sos: Sos; boat: string | undefined; props: SosTableProps }) {
  if (sos.zone !== INCIDENT.zone) {
    return props.handed.includes(sos.id) ? <Pill tone="idle" label="Handed over" /> : <Button kind="ghost" onClick={() => props.onHandOver(sos.id)}>Hand over</Button>;
  }
  if (boat) return <Pill tone="ok" label={`Boat ${boat} en route`} />;
  return <Button kind={sos.urgency === "critical" ? "primary" : "secondary"} disabled={!props.canAssign} onClick={() => props.onAssign(sos.id)}>Assign boat</Button>;
}

/** The queue as a table; the most urgent call without a boat is highlighted, out-of-zone calls are dimmed. */
export function SosTable(props: SosTableProps) {
  const boatFor = (sos: Sos) => props.assigned[sos.id] ?? sos.boat;
  const first = props.rows.findIndex((sos) => sos.zone === INCIDENT.zone && sos.urgency === "critical" && !boatFor(sos));
  const dim = props.rows.flatMap((sos, index) => (sos.zone === INCIDENT.zone ? [] : [index]));
  const rows = props.rows.map((sos) => [
    <span key="id" className="mono">{sos.id}</span>, sos.where, sos.people, <span key="wait" className="mono">{sos.waitingMin} min</span>,
    <UrgencyPill key="urgency" sos={sos} />, <RowAction key="action" sos={sos} boat={boatFor(sos)} props={props} />
  ]);
  return <Table columns={COLUMNS} rows={rows} highlight={first >= 0 ? first : undefined} dim={dim} caption="SOS queue" />;
}
