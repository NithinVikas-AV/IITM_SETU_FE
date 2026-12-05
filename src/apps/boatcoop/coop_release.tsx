/* Co-op Desk "Release": hand over what a checked request asked for, choose where it comes from, then commit; a receipt goes on the ledger.
   First valid commit wins; no payment is taken or made here, and the receipt carries counts and hashes, never names (UC-02, AC-02, BR-06, BR-12).
   Used by: boatcoop_app.tsx. Depends on: ui_kit.tsx, form_kit.tsx, trust_checks.tsx, flood_story.ts, coop_story.ts. */
import { useState } from "react";
import { Field, RadioCards, TextInput, type RadioOption } from "../../shared/components/form_kit";
import { TrustChecks } from "../../shared/components/trust_checks";
import { Button, Card, Columns, KeyValues, Note, Pill } from "../../shared/components/ui_kit";
import { formatCount } from "../../shared/data/flood_story";
import { RELEASE, type Warehouse } from "./coop_story";

export interface Released { from: string; vehicle: string; handTo: string }

interface ReleaseProps {
  warehouses: Warehouse[];
  released: Released | null;
  onCommit: (released: Released) => void;
  onCancel: () => void;
  onReceipts: () => void;
}

/** One warehouse as a choice card: enough stock shows the count taken, otherwise a dash. */
function warehouseOption(house: Warehouse): RadioOption<string> {
  const enough = house.stock >= RELEASE.quantity;
  const sub = enough ? `${house.note ? `${house.note} · ` : ""}${formatCount(house.stock)} in stock` : `${formatCount(house.stock)} in stock, not enough on its own`;
  return { value: house.id, label: house.name, sub, aside: enough ? String(RELEASE.quantity) : "–" };
}

/** What, to whom and who asked, in a tinted strip. */
function ReleaseFacts() {
  const facts: [string, string][] = [["What", RELEASE.what], ["To", RELEASE.to], ["Requested by", RELEASE.by]];
  return (
    <div className="bc-facts os-facts">
      {facts.map(([label, value]) => <div key={label} className="os-fact"><span className="os-label">{label}</span><strong>{value}</strong></div>)}
    </div>
  );
}

/** The release form for REQ-0118. */
function ReleaseForm({ warehouses, onCommit, onCancel }: Pick<ReleaseProps, "warehouses" | "onCommit" | "onCancel">) {
  const firstEnough = warehouses.find((house) => house.stock >= RELEASE.quantity) ?? warehouses[0];
  const [from, setFrom] = useState(firstEnough?.id ?? "");
  const [vehicle, setVehicle] = useState(RELEASE.vehicle);
  const [handTo, setHandTo] = useState(RELEASE.handTo);
  const chosen = warehouses.find((house) => house.id === from);
  const enough = chosen !== undefined && chosen.stock >= RELEASE.quantity;
  return (
    <Card title={`Release ${RELEASE.id}`} aside={<Pill tone="ok" label="Ready to release" />}>
      <ReleaseFacts />
      <Field label="Take from"><RadioCards name="take-from" options={warehouses.map(warehouseOption)} value={from} onChange={setFrom} /></Field>
      <div className="os-grid-2">
        <Field label="Vehicle"><TextInput icon="truck" value={vehicle} onChange={setVehicle} /></Field>
        <Field label="Hand over to"><TextInput icon="user" value={handTo} onChange={setHandTo} /></Field>
      </div>
      <Note icon="info" tone="accent" title="No payments (BR-12)">No payment is taken or made here. The cooperative records what was released and to whom.</Note>
      <div className="os-actions">
        <Button onClick={onCancel}>Cancel</Button>
        <Button kind="primary" disabled={!enough || !vehicle.trim() || !handTo.trim()} onClick={() => onCommit({ from: chosen?.name ?? "", vehicle, handTo })}>Commit and release</Button>
      </div>
    </Card>
  );
}

/** The confirmation after the commit: what left, and the receipt now on the ledger. */
function ReleaseDone({ released, onCancel, onReceipts }: { released: Released; onCancel: () => void; onReceipts: () => void }) {
  return (
    <Card title={`Release ${RELEASE.id}`} aside={<Pill tone="ok" label="Released" />}>
      <Note icon="check" tone="ok" title={`${RELEASE.what} released to ${RELEASE.to}`}>
        {`Receipt ${RELEASE.receiptId} is on the ledger and has been sent to ${RELEASE.receiptTo}.`}
      </Note>
      <KeyValues rows={[
        ["Receipt", <span className="mono">{RELEASE.receiptId}</span>], ["Count", `${RELEASE.quantity} food kits`], ["Taken from", released.from],
        ["Vehicle", released.vehicle], ["Terms hash", <span className="mono">{RELEASE.termsHash}</span>]
      ]} />
      <span className="os-muted small">The receipt holds counts and hashes only. Who it was handed to stays with the cooperative.</span>
      <div className="os-actions">
        <Button onClick={onCancel}>Back to requests</Button>
        <Button kind="primary" icon="receipt" onClick={onReceipts}>See receipts</Button>
      </div>
    </Card>
  );
}

/** Right column: the four checks and what the receipt will say. */
function ReleaseSide({ released }: { released: boolean }) {
  return (
    <div className="os-stack">
      <Card title="Checks"><TrustChecks checks={RELEASE.checks} /></Card>
      <Card title={released ? "Receipt issued" : "Receipt after release"}>
        <span className="mono small">{RELEASE.receiptId} · sent to {RELEASE.receiptTo}</span>
        <span className="os-muted small">First valid commit wins. If another request takes this stock first, you will see "Resource taken" instead.</span>
      </Card>
    </div>
  );
}

/** The Release page: the form, or the receipt once committed. */
export function CoopRelease({ warehouses, released, onCommit, onCancel, onReceipts }: ReleaseProps) {
  return (
    <Columns side={420}>
      {released
        ? <ReleaseDone released={released} onCancel={onCancel} onReceipts={onReceipts} />
        : <ReleaseForm warehouses={warehouses} onCommit={onCommit} onCancel={onCancel} />}
      <ReleaseSide released={released !== null} />
    </Columns>
  );
}
