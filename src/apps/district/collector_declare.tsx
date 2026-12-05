/* Collector "Incidents": declare an incident and grant an incident command mandate, with a plain preview of what the agent can do.
   Rules are checked as the Collector types; signing issues the mandate through the mandate store (MOCK until POST /mandates) (BR-03, BR-04, BR-10).
   Used by: district_app.tsx. Depends on: form_kit.tsx, ui_kit.tsx, mandate_store.ts, mandate_rules.ts, flood_story.ts. */
import { useState } from "react";
import { CheckList, Field, Select, TextInput } from "../../shared/components/form_kit";
import { Icon } from "../../shared/components/icon";
import { Button, Card, Columns, Note, Pill } from "../../shared/components/ui_kit";
import { LIMITS, formatInr } from "../../shared/data/flood_story";
import { hoursFromNow, ISSUED_BY_ROLE } from "../../shared/data/mandate_mock_data";
import { incidentProblems } from "../../shared/data/mandate_rules";
import { issueMandate } from "../../shared/data/mandate_store";
import type { IncidentCommandTerms } from "../../shared/data/mandate_types";
import { DEFAULT_SIGNER } from "./mandate_editor";

type Hazard = "Flood" | "Landslide" | "Cyclone";
type Zone = "Zone-4" | "Zone-7" | "Zone-9";
type Action = "boats" | "earthmovers" | "signals";
interface Form { hazard: Hazard; zone: Zone; hours: string; approval: string; ceiling: string; actions: Action[] }

const ACTIONS: { value: Action; label: string }[] = [
  { value: "boats", label: "Request boats" }, { value: "earthmovers", label: "Request earth-movers" }, { value: "signals", label: "Report zone signals" }
];
const START: Form = { hazard: "Flood", zone: "Zone-4", hours: "48", approval: String(LIMITS.approvalAboveInr), ceiling: String(LIMITS.hardLimitInr), actions: ["boats", "signals"] };
const digits = (text: string) => Number(text.replace(/[^\d]/g, "")) || 0;

/** The form turned into schema terms for the mandate store. */
function toTerms(form: Form): IncidentCommandTerms {
  return {
    incident_id: `INC-${form.hazard.toUpperCase()}-${form.zone.replace("Zone-", "Z")}`, incident_type: form.hazard.toLowerCase(), issued_by_role: ISSUED_BY_ROLE,
    commander_agent: "AG-CMD", commander_home_org: "ORG-FR", area: [form.zone],
    actions: [...(form.actions.some((a) => a !== "signals") ? ["reserve_resource", "commit_spend"] : []), ...(form.actions.includes("signals") ? ["request_info"] : [])],
    max_spend_inr: digits(form.ceiling), human_approval_above_inr: digits(form.approval), allowed_counterparty_types: ["resource_provider"],
    valid_until: hoursFromNow(digits(form.hours))
  };
}

/** The live rule list on the right: each rule allowed or not. */
function ruleResults(form: Form): [string, boolean][] {
  return [
    [`Valid for ${LIMITS.kitDays * 24} hours or less`, digits(form.hours) > 0 && digits(form.hours) <= 72],
    ["Limit is within the hard ceiling", digits(form.ceiling) <= LIMITS.hardLimitInr && digits(form.approval) <= digits(form.ceiling)],
    ["Only the District Administration can issue this", true]
  ];
}

/** The plain-language preview of the mandate. */
function Preview({ form }: { form: Form }) {
  const can = [
    `Ask for ${form.actions.filter((a) => a !== "signals").map((a) => (a === "boats" ? "boats" : "earth-movers")).join(" and ") || "nothing"} in ${form.zone} for ${form.hazard.toLowerCase()} incident.`,
    `Spend up to ${formatInr(digits(form.ceiling))} per request. Anything over ${formatInr(digits(form.approval))} comes to you first.`,
    ...(form.actions.includes("signals") ? ["Report zone signals to the district."] : []),
    `Stops working after ${digits(form.hours)} hours, or the moment you revoke it.`
  ];
  return <ul className="os-ticks">{can.map((line) => <li key={line}><Icon name="check" size={16} />{line}</li>)}</ul>;
}

/** Form fields on the left card. */
function DeclareFields({ form, set }: { form: Form; set: (patch: Partial<Form>) => void }) {
  const toggle = (action: Action) => set({ actions: form.actions.includes(action) ? form.actions.filter((a) => a !== action) : [...form.actions, action] });
  return (
    <div className="os-form">
      <div className="os-grid-2">
        <Field label="Hazard"><Select<Hazard> value={form.hazard} onChange={(hazard) => set({ hazard })} options={["Flood", "Landslide", "Cyclone"].map((v) => ({ value: v as Hazard, label: v }))} /></Field>
        <Field label="Zone"><Select<Zone> value={form.zone} onChange={(zone) => set({ zone })} options={["Zone-4", "Zone-7", "Zone-9"].map((v) => ({ value: v as Zone, label: v }))} /></Field>
        <Field label="Grant to"><TextInput value="Rescue Agent · AG-CMD" locked /></Field>
        <Field label="Valid for" hint="Up to 72 hours. You can extend it later."><TextInput value={form.hours} onChange={(hours) => set({ hours })} suffix="hours" inputMode="numeric" /></Field>
        <Field label="Needs your approval above" hint="Per request."><TextInput value={form.approval} onChange={(approval) => set({ approval })} suffix="₹" inputMode="numeric" /></Field>
        <Field label="Always denied above" hint="Per request. No exceptions."><TextInput value={form.ceiling} onChange={(ceiling) => set({ ceiling })} suffix="₹" inputMode="numeric" /></Field>
      </div>
      <Field label="Allowed actions"><CheckList options={ACTIONS} checked={form.actions} onToggle={toggle} /></Field>
    </div>
  );
}

/** The Declare incident page. */
export function CollectorDeclare({ onDone }: { onDone: () => void }) {
  const [form, setForm] = useState<Form>(START);
  const [issued, setIssued] = useState<string | null>(null);
  const set = (patch: Partial<Form>) => setForm((current) => ({ ...current, ...patch }));
  const rules = ruleResults(form);
  const problems = [...incidentProblems(toTerms(form)), ...rules.filter(([, ok]) => !ok).map(([rule]) => rule)];
  const sign = async () => setIssued((await issueMandate(toTerms(form), DEFAULT_SIGNER)).credential_id);
  return (
    <Columns side={420}>
      <Card title="Declare an incident and grant a mandate">
        <p className="os-muted">The agent can act only inside what you set here. Everything is recorded on the ledger.</p>
        <DeclareFields form={form} set={set} />
      </Card>
      <Card title="What Rescue Agent can do">
        <Preview form={form} />
        <h3 className="os-sub">Rules checked as you type</h3>
        {rules.map(([rule, ok]) => <div key={rule} className="os-split-line"><span>{rule}</span><Pill tone={ok ? "ok" : "bad"} label={ok ? "Allowed" : "Not allowed"} /></div>)}
        {issued && <Note icon="check" tone="ok" title="Mandate issued">{`${issued} is on the ledger. Rescue Agent can act now.`}</Note>}
        {!issued && problems.length > 0 && <Note icon="alert" tone="bad" title="Fix before signing">{problems.join(" ")}</Note>}
        <div className="os-actions">
          <Button onClick={onDone}>{issued ? "Done" : "Cancel"}</Button>
          {!issued && <Button kind="primary" disabled={problems.length > 0} onClick={() => void sign()}>Declare and grant mandate</Button>}
        </div>
      </Card>
    </Columns>
  );
}
