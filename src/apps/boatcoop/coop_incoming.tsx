/* Co-op Desk "Incoming requests": four counts on top, then every request addressed to the co-operative with its status and one action.
   Only requests that pass every check can be released; denied and taken requests say why (UC-02, AC-02, AC-03, AC-04, BR-05).
   Used by: boatcoop_app.tsx. Depends on: ui_kit.tsx, flood_story.ts, coop_story.ts. */
import type { ReactNode } from "react";
import { Button, Card, Pill, Stat, Table, type Column } from "../../shared/components/ui_kit";
import { formatCount, formatInr } from "../../shared/data/flood_story";
import { DENIED_NOTE, type Boat, type IncomingRequest, type Warehouse } from "./coop_story";

export type IncomingAction = "release" | "view" | "receipt" | "why" | "taken";

interface IncomingProps {
  requests: IncomingRequest[];
  boats: Boat[];
  warehouses: Warehouse[];
  releasedToday: number;
  onAction: (action: IncomingAction, id: string) => void;
}

const COLUMNS: Column[] = [
  { label: "Request", width: 110 }, { label: "From" }, { label: "Asking for" }, { label: "Value", align: "right" }, { label: "Status" }, { label: "", align: "right" }
];

/** The status pill for one request. */
export function StatePill({ request }: { request: IncomingRequest }) {
  switch (request.state) {
    case "ready": return <Pill tone="ok" label="Ready to release" />;
    case "waiting": return <Pill tone="warn" label="Waiting for Collector" />;
    case "released": return <Pill tone="ok" label={`Released ${request.at ?? ""}`.trim()} />;
    case "denied": return <Pill tone="bad" label="Denied" />;
    case "taken": return <Pill tone="bad" label="Resource taken" />;
  }
}

/** The one action a row offers, matched to its status. */
function RowAction({ request, onAction }: { request: IncomingRequest; onAction: IncomingProps["onAction"] }) {
  const go = (action: IncomingAction) => () => onAction(action, request.id);
  switch (request.state) {
    case "ready": return <Button kind="primary" onClick={go("release")}>Release</Button>;
    case "waiting": return <Button kind="ghost" onClick={go("view")}>View</Button>;
    case "released": return <Button kind="ghost" onClick={go("receipt")}>Receipt</Button>;
    case "denied": return <Button kind="ghost" onClick={go("why")}>Why</Button>;
    case "taken": return <Button kind="ghost" onClick={go("taken")}>View</Button>;
  }
}

/** A main line with a small muted line under it. */
function Two({ main, sub }: { main: string; sub: string }) {
  return <>{main}<span className="sub">{sub}</span></>;
}

/** One table row's cells. */
function rowCells(request: IncomingRequest, onAction: IncomingProps["onAction"]): ReactNode[] {
  return [
    <span className="mono">{request.id}</span>, <Two main={request.from} sub={request.fromSub} />, <Two main={request.asking} sub={request.askingSub} />,
    <span className="mono">{request.value === null ? "–" : formatInr(request.value)}</span>, <StatePill request={request} />, <RowAction request={request} onAction={onAction} />
  ];
}

/** The four counts at the top of the page. */
function CoopStats({ requests, boats, warehouses, releasedToday }: Omit<IncomingProps, "onAction">) {
  const free = boats.filter((boat) => boat.state === "free").length;
  const kits = warehouses.reduce((sum, house) => sum + house.stock, 0);
  const ready = requests.filter((request) => request.state === "ready").length;
  return (
    <div className="os-stats">
      <Stat label="Boats free" value={String(free)} sub={`of ${boats.length} in the fleet`} />
      <Stat label="Food kits in stock" value={formatCount(kits)} sub={`Across ${warehouses.length} warehouses`} />
      <Stat label="Ready to release" value={String(ready)} sub={ready > 0 ? "Checks passed" : "Nothing waiting"} />
      <Stat label="Released today" value={String(releasedToday)} sub={`${releasedToday} receipts issued`} />
    </div>
  );
}

/** The Incoming requests page. */
export function CoopIncoming(props: IncomingProps) {
  const highlight = props.requests.findIndex((request) => request.state === "ready");
  return (
    <>
      <CoopStats {...props} />
      <Card title="Requests addressed to the cooperative" aside={<span className="os-muted small">Only requests that pass every check can be released</span>}>
        <Table
          caption="Requests addressed to the cooperative" columns={COLUMNS} highlight={highlight >= 0 ? highlight : undefined}
          rows={props.requests.map((request) => rowCells(request, props.onAction))}
        />
        <span className="os-muted small">{DENIED_NOTE}</span>
      </Card>
    </>
  );
}
