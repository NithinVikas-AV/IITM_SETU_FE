/* Relief Partner "Request kits": ask the supply co-operative for kits, with the cap drawn as a bar so going over is visible before sending.
   Within the cap the kits are released straight away; above it the request waits for the District Collector, or the coordinator reduces to the cap (BR-07, FR-82, AC-06).
   Used by: ngo_app.tsx. Depends on: form_kit.tsx, ui_kit.tsx, trust_checks.tsx, flood_story.ts, ngo_story.ts. */
import { useState } from "react";
import { CapBar, Field, RadioCards, TextInput } from "../../shared/components/form_kit";
import { TrustChecks, type TrustCheck } from "../../shared/components/trust_checks";
import { Button, Card, Columns, Note } from "../../shared/components/ui_kit";
import { INCIDENT, LIMITS, formatCount, kitCap } from "../../shared/data/flood_story";
import { ITEMS, STORY_REQUEST, type CampRow, type ItemKind } from "./ngo_story";

/** What the coordinator sends: which camp, what and how many. */
export interface KitRequest { camp: CampRow; item: ItemKind; quantity: number }

interface FormProps { camp: CampRow; onSend: (request: KitRequest) => void }

const digits = (text: string) => Number(text.replace(/[^\d]/g, "")) || 0;

/** The four checks as they will be asked, with the cap check depending on the amount. */
function requestChecks(quantity: number, cap: number): TrustCheck[] {
  const over = quantity > cap;
  return [
    { question: "Genuine?", answer: "Signed by AG-NGO, accredited partner", result: "pass" },
    { question: "Allowed?", answer: `${INCIDENT.zone} and "request kits" are in your mandate`, result: "pass" },
    { question: "Still valid?", answer: `Mandate valid for ${INCIDENT.hoursLeft} more hours`, result: "pass" },
    over
      ? { question: "Within the cap?", answer: `${formatCount(quantity)} is above ${formatCount(cap)}, so the Collector decides`, result: "waiting", resultLabel: "Approval" }
      : { question: "Within the cap?", answer: `${formatCount(quantity)} is within ${formatCount(cap)}`, result: "pass" }
  ];
}

/** The amount, its bar and, when above the cap, the warning. */
function QuantityBlock({ camp, unit, quantity, onChange }: { camp: CampRow; unit: string; quantity: number; onChange: (value: string) => void }) {
  const cap = kitCap(camp.people);
  const over = quantity - cap;
  return (
    <>
      <Field label="Quantity"><TextInput value={quantity ? String(quantity) : ""} onChange={onChange} suffix={unit} inputMode="numeric" mono /></Field>
      <div className="ngo-cap">
        <div className="os-split-line">
          <strong className="small">{formatCount(quantity)} requested</strong>
          <span className="os-muted small">Cap {formatCount(cap)} = {formatCount(camp.people)} people × {LIMITS.kitDays} days</span>
        </div>
        <CapBar value={quantity} cap={cap} />
      </div>
      {over > 0 && (
        <Note icon="alert" tone="warn" title={`Above the ${LIMITS.kitDays}-day cap`}>
          {`You are asking for ${formatCount(over)} ${unit} above the cap. Send it and the Collector decides on the extra ${unit}, or reduce to ${formatCount(cap)} to have them released straight away.`}
        </Note>
      )}
    </>
  );
}

/** The Request kits page. */
export function NgoRequestForm({ camp, onSend }: FormProps) {
  const cap = kitCap(camp.people);
  const [item, setItem] = useState<ItemKind>("food");
  const [quantity, setQuantity] = useState<number>(camp.id === "CAMP-HILL" ? STORY_REQUEST.quantity : cap);
  const unit = ITEMS.find((option) => option.value === item)?.unit ?? "kits";
  const over = quantity > cap;
  return (
    <Columns side={400}>
      <Card title="Request relief supplies">
        <p className="os-muted small ngo-lead">Sent to the supply co-operative (AG-COOP) once the checks pass.</p>
        <div className="os-form">
          <Field label="For camp" hint="Headcount comes from the camp's latest published counts.">
            <TextInput value={`${camp.name} · ${formatCount(camp.people)} people`} locked />
          </Field>
          <Field label="What you need"><RadioCards name="item" options={ITEMS} value={item} onChange={setItem} columns={3} /></Field>
          <QuantityBlock camp={camp} unit={unit} quantity={quantity} onChange={(text) => setQuantity(digits(text))} />
          <div className="os-actions">
            {over && <Button onClick={() => setQuantity(cap)}>Reduce to {formatCount(cap)}</Button>}
            <Button kind="primary" disabled={quantity === 0} onClick={() => onSend({ camp, item, quantity })}>{over ? "Send for approval" : "Send request"}</Button>
          </div>
        </div>
      </Card>
      <Card title="Checks"><TrustChecks checks={requestChecks(quantity, cap)} /></Card>
    </Columns>
  );
}
