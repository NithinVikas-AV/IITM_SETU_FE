/* Co-op Desk "Resource taken": a valid request lost the race because another request committed the same boats seconds earlier.
   Shows both commits in order, what happens next and the boat still free to offer; nothing is ever double-booked (AC-04, BR-06).
   Used by: boatcoop_app.tsx. Depends on: ui_kit.tsx, coop_story.ts. */
import { Button, Card, Columns, ListRow, Note, Pill, Table, type Column } from "../../shared/components/ui_kit";
import { TAKEN, type Boat, type Commit } from "./coop_story";

interface TakenProps { boats: Boat[]; offered: boolean; onOffer: () => void }

const COLUMNS: Column[] = [{ label: "Time", width: 110 }, { label: "Request", width: 110 }, { label: "From" }, { label: "Result" }];

/** One commit row: time, request, sender and who won. */
function commitCells(commit: Commit) {
  return [
    <span className="mono">{commit.time}</span>, <span className="mono">{commit.request}</span>, commit.from,
    commit.won ? <Pill tone="ok" label="Committed" /> : <Pill tone="bad" label="Resource taken" />
  ];
}

/** The two follow-ups: the requester was told, and the free boat can be offered. */
function NextSteps({ boat, offered, onOffer }: { boat: Boat | undefined; offered: boolean; onOffer: () => void }) {
  return (
    <div>
      <h3 className="os-sub">What happens next</h3>
      <ListRow title="The requester has been told" meta={`${TAKEN.at.slice(0, 5)} · automatic`} detail={'Rescue sees "Resource taken" on its live board.'} aside={<Pill tone="ok" label="Done" />} />
      {boat && (
        <ListRow
          title="Offer the boat that is still free" meta={`${boat.id} · ${boat.type.toLowerCase()} boat, ${boat.seats} seats`}
          detail={offered ? `${boat.id} offered to Rescue. It is held for 10 minutes while they decide.` : "The requester can accept it as a new request."}
          aside={offered ? <Pill tone="ok" label="Offered" /> : <Button kind="primary" onClick={onOffer}>Offer {boat.id}</Button>}
        />
      )}
    </div>
  );
}

/** The status pill for a boat in the side list. */
function BoatPill({ boat }: { boat: Boat }) {
  if (boat.state === "free") return <Pill tone="ok" label="Free" />;
  return boat.state === "out" ? <Pill tone="idle" label="Out" /> : <Pill tone="warn" label="Unavailable" />;
}

/** Right column: the boats involved, right now, and how holds work. */
function BoatsNow({ boats }: { boats: Boat[] }) {
  const won = TAKEN.commits.find((commit) => commit.won);
  const takenIds = boats.filter((boat) => won && boat.with.includes(won.request)).map((boat) => boat.id);
  const others = boats.filter((boat) => boat.state !== "out").slice(0, 2);
  return (
    <div className="os-stack">
      <Card title="Boats right now">
        <div>
          {takenIds.length > 0 && <ListRow title={takenIds.join(", ")} meta={`${won?.request ?? ""} · SOS 315`} detail={`Committed ${won?.time ?? ""}`} aside={<Pill tone="idle" label="Out" />} />}
          {others.map((boat) => (
            <ListRow key={boat.id} title={boat.id} meta={`${boat.type} boat · ${boat.seats} seats`} detail={boat.state === "unavailable" ? boat.with : undefined} aside={<BoatPill boat={boat} />} />
          ))}
        </div>
      </Card>
      <Note icon="info" tone="accent" title="How holds work">A boat is held for 10 minutes while a request is checked. If it is not committed in that time, the hold is released.</Note>
    </div>
  );
}

/** The Resource taken page for REQ-0126. */
export function CoopTaken({ boats, offered, onOffer }: TakenProps) {
  const free = boats.find((boat) => boat.id === TAKEN.freeBoat && boat.state === "free") ?? boats.find((boat) => boat.state === "free");
  return (
    <Columns side={400}>
      <Card>
        <div className="bc-taken-head"><Pill tone="bad" label="Resource taken" /><span className="mono os-muted small">{TAKEN.request} · {TAKEN.at}</span></div>
        <h2 className="os-h-big">{TAKEN.title}</h2>
        <p className="os-muted bc-lead">{TAKEN.why}</p>
        <Table caption="Commits for the same boats" columns={COLUMNS} highlight={1} rows={TAKEN.commits.map(commitCells)} />
        <NextSteps boat={free} offered={offered} onOffer={onOffer} />
      </Card>
      <BoatsNow boats={boats} />
    </Columns>
  );
}
