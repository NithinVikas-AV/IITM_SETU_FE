/* Rescue Control "Request boats": the new boat request form on the left, the four checks run as you type on the right.
   The zone is fixed by the mandate; the value shows up front so the commander knows if the Collector must approve (BR-02, BR-03, BR-04, FR-82).
   Used by: rescue_app.tsx. Depends on: form_kit.tsx, ui_kit.tsx, trust_checks.tsx, request_rules.ts, rescue_story.ts, flood_story.ts. */
import { Field, RadioCards, Select, TextInput, type RadioOption } from "../../shared/components/form_kit";
import { TrustChecks } from "../../shared/components/trust_checks";
import { Button, Card, Columns, Note } from "../../shared/components/ui_kit";
import { INCIDENT, LIMITS, formatInr } from "../../shared/data/flood_story";
import { checksFor, draftFigures, type DraftFigures } from "./request_rules";
import { BOAT_TYPES, NEEDED_BY, type BoatDraft, type BoatType, type NeededBy } from "./rescue_story";

interface BoatRequestProps { draft: BoatDraft; verified: boolean; onChange: (draft: BoatDraft) => void; onSend: () => void; onCancel: () => void; onTryZone7: () => void }

const TYPE_OPTIONS: RadioOption<BoatType>[] = (Object.keys(BOAT_TYPES) as BoatType[]).map((value) => ({
  value, label: BOAT_TYPES[value].label, sub: `${BOAT_TYPES[value].seats} seats · ${formatInr(BOAT_TYPES[value].perDayInr)} per day`
}));
const DAY_OPTIONS = ["1", "2", "3"].map((value) => ({ value, label: value === "1" ? "1 day" : `${value} days` }));
const BY_OPTIONS = NEEDED_BY.map((value) => ({ value, label: value }));

/** The note under the checks: what will happen to this request when it is sent. */
function OutcomeNote({ figures, verified }: { figures: DraftFigures; verified: boolean }) {
  const value = formatInr(figures.valueInr);
  if (figures.outsideZone) return <Note icon="x" tone="bad" title="Will be denied">{figures.outsideZone} is outside your mandate. Nothing will be sent to the cooperative.</Note>;
  if (figures.valueInr > LIMITS.hardLimitInr) return <Note icon="x" tone="bad" title="Will be denied">{value} is above {formatInr(LIMITS.hardLimitInr)}. Requests above it are always denied.</Note>;
  if (!verified) return <Note icon="wifioff" tone="warn" title="Will be held">Verification is unreachable. The request waits and is sent automatically when it is back.</Note>;
  if (figures.valueInr > LIMITS.approvalAboveInr) {
    return <Note icon="alert" tone="warn" title="Will need the Collector's approval">{value} is above {formatInr(LIMITS.approvalAboveInr)}, so the Collector must approve before the cooperative can release the boats. You will see the decision on the live board.</Note>;
  }
  return <Note icon="check" tone="ok" title="Within your limit">{value} is within {formatInr(LIMITS.approvalAboveInr)}. The first valid commit from the cooperative wins.</Note>;
}

/** Count, days and when the boats are needed. */
function SizeFields({ draft, onChange }: Pick<BoatRequestProps, "draft" | "onChange">) {
  return (
    <div className="rc-grid-3">
      <Field label="How many"><TextInput value={draft.count} onChange={(count) => onChange({ ...draft, count })} suffix="boats" inputMode="numeric" /></Field>
      <Field label="Needed for"><Select value={draft.days} options={DAY_OPTIONS} onChange={(days) => onChange({ ...draft, days })} /></Field>
      <Field label="Needed by"><Select<NeededBy> value={draft.neededBy} options={BY_OPTIONS} onChange={(neededBy) => onChange({ ...draft, neededBy })} /></Field>
    </div>
  );
}

/** The form card. */
function RequestForm({ draft, figures, onChange, onSend, onCancel }: Omit<BoatRequestProps, "verified" | "onTryZone7"> & { figures: DraftFigures }) {
  return (
    <Card title="New boat request">
      <span className="os-muted rc-lede">Sent to the boat cooperative (AG-COOP). Checked against your mandate before it leaves.</span>
      <Field label="Boat type"><RadioCards name="boat-type" options={TYPE_OPTIONS} value={draft.type} onChange={(type) => onChange({ ...draft, type })} columns={2} /></Field>
      <SizeFields draft={draft} onChange={onChange} />
      <div className="os-grid-2">
        <Field label="Zone" hint="Fixed by your mandate"><TextInput value={INCIDENT.zone} locked /></Field>
        <Field label="Pick-up point"><TextInput value={draft.pickup} icon="pin" onChange={(pickup) => onChange({ ...draft, pickup })} /></Field>
      </div>
      <Field label="For SOS" hint={`${figures.people} people waiting across ${figures.sosIds.length} ${figures.sosIds.length === 1 ? "call" : "calls"}`}>
        <TextInput value={draft.sos} mono onChange={(sos) => onChange({ ...draft, sos })} />
      </Field>
      <div className="rc-estimate"><span className="os-muted">Estimated value</span><strong>{formatInr(figures.valueInr)}</strong></div>
      <div className="os-actions">
        <Button onClick={onCancel}>Cancel</Button>
        <Button kind="primary" disabled={figures.boats === 0 || figures.days === 0} onClick={onSend}>Send request</Button>
      </div>
    </Card>
  );
}

/** The Request boats page. */
export function BoatRequest(props: BoatRequestProps) {
  const figures = draftFigures(props.draft);
  return (
    <Columns side={410}>
      <RequestForm draft={props.draft} figures={figures} onChange={props.onChange} onSend={props.onSend} onCancel={props.onCancel} />
      <div className="os-stack rc-tight">
        <Card title="Checked as you type"><TrustChecks checks={checksFor(figures, props.verified, "draft")} /></Card>
        <OutcomeNote figures={figures} verified={props.verified} />
        <Button kind="ghost" onClick={props.onTryZone7}>Demo: fill in SOS 305 in Zone-7</Button>
      </div>
    </Columns>
  );
}
