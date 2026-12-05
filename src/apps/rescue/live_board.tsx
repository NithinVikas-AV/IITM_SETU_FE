/* Rescue Control "Live board": four counts, the SOS queue, zone signals from camps and the boats with Rescue Force.
   One screen for the commander to see who waits longest and what is already moving (FR-82, BR-02, BR-03).
   Used by: rescue_app.tsx. Depends on: ui_kit.tsx, sos_table.tsx, request_rules.ts, rescue_story.ts, flood_story.ts. */
import { Button, Card, Columns, ListRow, Pill, Stat } from "../../shared/components/ui_kit";
import { INCIDENT, LIMITS, formatInr } from "../../shared/data/flood_story";
import type { RequestOutcome } from "./request_rules";
import { BOARD_STATS, SIGNALS, SOS_QUEUE, STORY_PENDING, type ZoneSignal } from "./rescue_story";
import { SosTable, type SosTableProps } from "./sos_table";

export interface BoardProps extends Omit<SosTableProps, "rows"> {
  /** Boat ids with Rescue Force now, and how many boats are in the area. */
  deployed: string[];
  fleetSize: number;
  /** The latest request still waiting for someone, from this session. */
  pending: RequestOutcome | undefined;
  onRequestBoats: () => void;
}

/** One zone signal with its level on the right. */
export function SignalRow({ signal }: { signal: ZoneSignal }) {
  const pill = signal.level === "warning" ? <Pill tone="warn" label="Warning" /> : <Pill tone="idle" label="Closed" />;
  return <ListRow title={signal.title} meta={signal.meta} detail={signal.detail} aside={pill} />;
}

/** The boats card: who is out, what is requested, and the way to ask for more. */
function BoatsCard({ deployed, pending, onRequestBoats }: Pick<BoardProps, "deployed" | "pending" | "onRequestBoats">) {
  const value = pending?.value ?? formatInr(STORY_PENDING.valueInr);
  const held = pending?.kind === "held";
  return (
    <Card title="Boats">
      <ListRow title={`${deployed.length} boats deployed`} meta={deployed.join(", ")} />
      <ListRow
        title={pending ? `${pending.boats} boats requested` : STORY_PENDING.title}
        meta={`${pending?.id ?? STORY_PENDING.id} · ${value}`}
        detail={held ? "On hold until verification is back" : `Above ${formatInr(LIMITS.approvalAboveInr)}, so the Collector decides`}
        aside={held ? <Pill tone="idle" label="On hold" /> : <Pill tone="warn" label="Needs approval" />}
      />
      <div className="os-actions start"><Button kind="primary" onClick={onRequestBoats}>Request boats</Button></div>
    </Card>
  );
}

/** The Live board page while verification works. */
export function LiveBoard(props: BoardProps) {
  const { deployed, fleetSize, pending, onRequestBoats, ...table } = props;
  return (
    <>
      <div className="os-stats">
        <Stat label="Open SOS" value={String(BOARD_STATS.openSos)} sub={BOARD_STATS.openSosSub} />
        <Stat label="Critical" value={String(BOARD_STATS.critical)} sub={BOARD_STATS.criticalSub} tone="bad" />
        <Stat label="Boats out" value={String(deployed.length)} sub={`of ${fleetSize} in the area`} />
        <Stat label="Zone signals" value={String(BOARD_STATS.signals)} sub={BOARD_STATS.signalsSub} />
      </div>
      <Columns side={370}>
        <Card title="SOS queue" aside={<span className="os-muted small">Sorted by urgency, then age</span>}>
          <SosTable rows={SOS_QUEUE} {...table} />
          <span className="os-muted small">SOS 305 is in Zone-7. Your mandate covers {INCIDENT.zone} only, so it can be handed over but not acted on here.</span>
        </Card>
        <div className="os-stack">
          <Card title="Zone signals">{SIGNALS.map((signal) => <SignalRow key={signal.title} signal={signal} />)}</Card>
          <BoatsCard deployed={deployed} pending={pending} onRequestBoats={onRequestBoats} />
        </div>
      </Columns>
    </>
  );
}
