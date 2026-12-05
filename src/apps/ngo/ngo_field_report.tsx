/* Relief Partner "Field reports": a quick structured report from a camp visit: five conditions rated Good, Needs attention or Urgent, plus a short note.
   The form reminds the coordinator to describe groups, never named people; Urgent items are also shown to Rescue (BR-08, HR-09, PR-02).
   Used by: ngo_app.tsx. Depends on: form_kit.tsx, ui_kit.tsx, ngo_story.ts. */
import { useState } from "react";
import { Field, Segmented, Select, TextArea, TextInput } from "../../shared/components/form_kit";
import { Button, Card, Columns, KeyValues, ListRow, Note, Pill } from "../../shared/components/ui_kit";
import {
  CONDITION_AREAS, CONDITION_OPTIONS, READERS, REPORTS, START_CONDITIONS, START_NOTE,
  type CampRow, type Condition, type ConditionArea, type FieldReport
} from "./ngo_story";

interface ReportProps { camps: CampRow[]; campId: string; onCamp: (id: string) => void }

/** One line for the recent list, e.g. "Medical urgent; water needs attention". */
function summarise(conditions: Record<ConditionArea, Condition>): string {
  const flagged = CONDITION_AREAS.filter((area) => conditions[area] !== "Good");
  if (flagged.length === 0) return "All conditions good";
  return flagged.map((area) => `${area.split(" ")[0]} ${conditions[area].toLowerCase()}`).join("; ");
}

/** The five condition rows, each a Good / Needs attention / Urgent choice. */
function ConditionRows({ conditions, onRate }: { conditions: Record<ConditionArea, Condition>; onRate: (area: ConditionArea, value: Condition) => void }) {
  return (
    <div className="ngo-conditions">
      <span className="os-field-label">Conditions at the camp</span>
      {CONDITION_AREAS.map((area) => (
        <div key={area} className="ngo-condition">
          <span>{area}</span>
          <Segmented<Condition> label={area} options={CONDITION_OPTIONS} value={conditions[area]} onChange={(value) => onRate(area, value)} />
        </div>
      ))}
    </div>
  );
}

/** Right column: what was sent recently and who reads a report. */
function ReportSide({ reports }: { reports: FieldReport[] }) {
  return (
    <div className="os-stack">
      <Card title="Recent reports">
        {reports.map((report) => (
          <ListRow key={`${report.camp}-${report.when}`} title={report.camp} meta={report.when} detail={report.summary} aside={<Pill tone="ok" label="Sent" />} />
        ))}
      </Card>
      <Card title="Who reads it"><KeyValues rows={READERS} /></Card>
    </div>
  );
}

/** The Field reports page: the form, and a confirmation once submitted. */
export function NgoFieldReport({ camps, campId, onCamp }: ReportProps) {
  const [conditions, setConditions] = useState(START_CONDITIONS);
  const [note, setNote] = useState(START_NOTE);
  const [sent, setSent] = useState<FieldReport[]>([]);
  const [draftSaved, setDraftSaved] = useState(false);
  const camp = camps.find((row) => row.id === campId) ?? camps[0];
  const urgent = CONDITION_AREAS.some((area) => conditions[area] === "Urgent");
  const submit = () => {
    setSent((all) => [{ camp: camp?.name ?? "Camp", when: "Just now", summary: summarise(conditions) }, ...all]);
    setDraftSaved(false);
  };
  return (
    <Columns side={380}>
      <Card title="New field report">
        <p className="os-muted small ngo-lead">Shared with the Collector and the camp in-charge.</p>
        <div className="os-form">
          <div className="os-grid-2">
            <Field label="Camp"><Select value={camp?.id ?? ""} onChange={onCamp} options={camps.map((row) => ({ value: row.id, label: row.name }))} /></Field>
            <Field label="Visited"><TextInput value="Today, 15:10" icon="clock" /></Field>
          </div>
          <ConditionRows conditions={conditions} onRate={(area, value) => setConditions((all) => ({ ...all, [area]: value }))} />
          <Field label="What you saw"><TextArea value={note} onChange={setNote} rows={3} /></Field>
          <Note icon="users" tone="accent" title="Reports never contain names">Describe groups, not people: "two children with fever", never a name.</Note>
          {sent[0] && <Note icon="check" tone="ok" title="Report submitted">{`${sent[0].camp} report sent to the Collector and the camp in-charge${urgent ? ", and to Rescue for the urgent items" : ""}.`}</Note>}
          {draftSaved && <Note icon="file" title="Draft saved">Only you can see it until you submit.</Note>}
          <div className="os-actions">
            <Button onClick={() => setDraftSaved(true)}>Save draft</Button>
            <Button kind="primary" onClick={submit}>Submit report</Button>
          </div>
        </div>
      </Card>
      <ReportSide reports={[...sent, ...REPORTS]} />
    </Columns>
  );
}
