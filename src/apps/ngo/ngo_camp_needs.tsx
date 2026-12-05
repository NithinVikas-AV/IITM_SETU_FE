/* Relief Partner "Camp needs": every camp's published counts in the zone, the chosen camp's detail and the kit cap, and our mandate.
   Counts only; names and household details stay with each camp. The cap (headcount × 3 days) is shown before any request is made (BR-07, BR-08, HR-09).
   Used by: ngo_app.tsx. Depends on: ui_kit.tsx, flood_story.ts, ngo_story.ts. */
import type { ReactNode } from "react";
import { Button, Card, Columns, KeyValues, Note, Pill, Table } from "../../shared/components/ui_kit";
import { INCIDENT, LIMITS, formatCount, kitCap } from "../../shared/data/flood_story";
import { MANDATE, kitsShort, type CampRow, type CampStatus } from "./ngo_story";

interface CampNeedsProps { camps: CampRow[]; selected: string; onSelect: (id: string) => void; onRequest: () => void; onReport: () => void }

const STATUS_PILL: Record<CampStatus, () => ReactNode> = {
  short: () => <Pill tone="warn" label="Short" />,
  critical: () => <Pill tone="bad" label="Critical" />,
  covered: () => <Pill tone="ok" label="Covered" />
};

const COLUMNS = [
  { label: "Camp" }, { label: "People", align: "right" as const }, { label: "Under 5", align: "right" as const },
  { label: "Kits short", align: "right" as const }, { label: "Water short", align: "right" as const }, { label: "Updated" }, { label: "Status" }
];

/** One camp as a table row; the camp name selects it. */
function campCells(camp: CampRow, onSelect: (id: string) => void) {
  return [
    <button className="ngo-link" onClick={() => onSelect(camp.id)}>{camp.name}</button>,
    <span className="mono">{formatCount(camp.people)}</span>,
    <span className="mono">{camp.underFive}</span>,
    <span className="mono">{formatCount(kitsShort(camp))}</span>,
    <span className="mono">{camp.waterShort === null ? "—" : `${formatCount(camp.waterShort)} L`}</span>,
    <span className="os-muted">{camp.updated}</span>,
    STATUS_PILL[camp.status]()
  ];
}

/** The zone table. */
function CampTable({ camps, selected, onSelect }: Pick<CampNeedsProps, "camps" | "selected" | "onSelect">) {
  return (
    <Card title={`Camps in ${INCIDENT.zone}`} aside={<span className="os-muted small">Shortfall over the next {LIMITS.kitDays} days</span>}>
      <Table columns={COLUMNS} rows={camps.map((camp) => campCells(camp, onSelect))} highlight={camps.findIndex((camp) => camp.id === selected)} caption="Camp counts" />
      <span className="os-muted small">Numbers come from each camp's published counts (Camp screen 2.3).</span>
    </Card>
  );
}

/** The chosen camp: counts, the cap and the two actions. */
function CampDetail({ camp, onRequest, onReport }: { camp: CampRow; onRequest: () => void; onReport: () => void }) {
  const cap = kitCap(camp.people);
  return (
    <Card>
      <div className="os-review-head"><h2>{camp.name}</h2><span className="os-muted small">Published {camp.updated} · counts only</span></div>
      <KeyValues rows={[
        ["People", formatCount(camp.people)], ["Children under 5", String(camp.underFive)],
        ["Food kits in stock", formatCount(camp.kitsInStock)], [`Food kits needed, ${LIMITS.kitDays} days`, formatCount(cap)]
      ]} />
      <Note icon="info" title={`You can request up to ${formatCount(cap)} kits`}>
        {`${formatCount(camp.people)} people × ${LIMITS.kitDays} days. More than that needs the Collector's approval.`}
      </Note>
      <div className="os-actions start">
        <Button kind="primary" onClick={onRequest}>Request kits</Button>
        <Button onClick={onReport}>File a report</Button>
      </div>
    </Card>
  );
}

/** The Camp needs page. */
export function NgoCampNeeds({ camps, selected, onSelect, onRequest, onReport }: CampNeedsProps) {
  const camp = camps.find((row) => row.id === selected) ?? camps[0];
  return (
    <>
      <Note icon="eyeoff" tone="accent" title="Counts, never names">You see counts only. Names and household details stay with each camp.</Note>
      <Columns side={360}>
        <CampTable camps={camps} selected={camp?.id ?? ""} onSelect={onSelect} />
        <div className="os-stack">
          {camp && <CampDetail camp={camp} onRequest={onRequest} onReport={onReport} />}
          <Card title="Your mandate"><KeyValues rows={MANDATE} /></Card>
        </div>
      </Columns>
    </>
  );
}
