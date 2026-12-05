/* Co-op Desk "Stock": every boat with its seats, status and who has it, plus relief stock counts.
   Counts are shared with Relief and the Collector so requests are made against what actually exists (UC-02, BR-06).
   Used by: boatcoop_app.tsx. Depends on: ui_kit.tsx, flood_story.ts, coop_story.ts. */
import { useState } from "react";
import { Button, Card, Columns, ListRow, Note, Pill, Table, type Column } from "../../shared/components/ui_kit";
import { formatCount } from "../../shared/data/flood_story";
import type { Boat, ReliefItem } from "./coop_story";

interface StockProps { boats: Boat[]; relief: ReliefItem[] }

const COLUMNS: Column[] = [{ label: "Boat", width: 90 }, { label: "Type" }, { label: "Seats", align: "right", width: 70 }, { label: "Status" }, { label: "With" }];

/** The status pill for one boat. */
function BoatStatus({ boat }: { boat: Boat }) {
  if (boat.state === "free") return <Pill tone="ok" label="Free" />;
  return boat.state === "out" ? <Pill tone="idle" label="Out" /> : <Pill tone="warn" label="Unavailable" />;
}

/** One boat's table cells. */
function boatCells(boat: Boat) {
  return [<span className="mono">{boat.id}</span>, boat.type, boat.seats, <BoatStatus boat={boat} />, boat.with || "—"];
}

/** Right column: relief stock counts and who sees them. */
function ReliefStock({ relief }: { relief: ReliefItem[] }) {
  const [asked, setAsked] = useState(false);
  return (
    <div className="os-stack">
      <Card title="Relief stock">
        <div>
          {relief.map((item) => <ListRow key={item.name} title={item.name} meta={`${formatCount(item.count)} in stock`} detail={item.note} />)}
        </div>
        {asked
          ? <Note icon="clock" tone="neutral">Stock update opened. New counts are shared once you save them.</Note>
          : <div><Button onClick={() => setAsked(true)}>Update stock</Button></div>}
      </Card>
      <Note icon="info" tone="accent" title="Who sees this">Stock counts are shared with Relief and the Collector, so requests are made against what actually exists.</Note>
    </div>
  );
}

/** The Stock page. */
export function CoopStock({ boats, relief }: StockProps) {
  const free = boats.filter((boat) => boat.state === "free").length;
  return (
    <Columns side={400}>
      <Card title="Boats" aside={<span className="os-muted small">{boats.length} in the fleet · {free} free</span>}>
        <Table caption="Boats" columns={COLUMNS} rows={boats.map(boatCells)} />
      </Card>
      <ReliefStock relief={relief} />
    </Columns>
  );
}
