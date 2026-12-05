/* Camp Desk "Zone signals": a short form for reporting danger near the camp, straight to the Rescue live board.
   Life-safety information may go out UNVERIFIED when verification is down; nothing is committed on it (report_zone_signal; BR-11).
   Used by: camp_app.tsx. Depends on: ui_kit.tsx, form_kit.tsx, flood_story.ts, camp_story.ts. */
import { useState } from "react";
import { Field, RadioCards, Segmented, TextArea, TextInput } from "../../shared/components/form_kit";
import { Button, Card, Columns, ListRow, Note, Pill } from "../../shared/components/ui_kit";
import { formatCount } from "../../shared/data/flood_story";
import { SIGNAL_KINDS, SIGNAL_RECIPIENTS, type SentSignal, type Severity, type SignalKind } from "./camp_story";

interface SignalProps { people: number; signals: SentSignal[]; onSend: (signal: SentSignal) => void; onCancel: () => void }
interface Form { kind: SignalKind; severity: Severity; where: string; seen: string }

const START: Form = {
  kind: "water", severity: "Warning", where: "East gate, near the Ward 9 canal",
  seen: "Water reached the second step of the east gate in the last hour. The road to Ward 9 is still open."
};

/** The signal a filled form becomes, numbered after the latest one. */
function toSignal(form: Form, count: number): SentSignal {
  const label = SIGNAL_KINDS.find((kind) => kind.value === form.kind)?.label ?? "Zone signal";
  const place = form.where.split(",")[0]?.trim().toLowerCase() || "the camp";
  return { id: `rn-SIG-0${106 + count}`, title: `${label}, ${place}`, summary: `${label} near ${place}`, at: "14:32", acknowledged: false };
}

/** The form fields: what, how serious, where, people at risk and what you can see. */
function SignalFields({ form, people, set }: { form: Form; people: number; set: (patch: Partial<Form>) => void }) {
  return (
    <div className="os-form">
      <Field label="What is happening"><RadioCards<SignalKind> name="signal-kind" options={SIGNAL_KINDS} value={form.kind} onChange={(kind) => set({ kind })} columns={2} /></Field>
      <div className="os-field">
        <span className="os-field-label">How serious</span>
        <Segmented<Severity> label="How serious" options={["Watch", "Warning", "Danger"]} value={form.severity} onChange={(severity) => set({ severity })} />
      </div>
      <div className="cd-where">
        <Field label="Where"><TextInput value={form.where} onChange={(where) => set({ where })} icon="pin" /></Field>
        <Field label="People at risk"><TextInput value={formatCount(people)} suffix="in camp" locked /></Field>
      </div>
      <Field label="What you can see"><TextArea value={form.seen} onChange={(seen) => set({ seen })} rows={3} /></Field>
    </div>
  );
}

/** The left card: the form, or the sent result. */
function RaiseCard({ people, count, onSend, onCancel }: { people: number; count: number; onSend: (signal: SentSignal) => void; onCancel: () => void }) {
  const [form, setForm] = useState<Form>(START);
  const [sent, setSent] = useState<SentSignal | null>(null);
  const set = (patch: Partial<Form>) => setForm((current) => ({ ...current, ...patch }));
  const send = () => { const signal = toSignal(form, count); setSent(signal); onSend(signal); };
  return (
    <Card>
      <div className="os-review-head"><h2>Raise a zone signal</h2><span className="os-muted">Tell Rescue and the Collector about danger near the camp.</span></div>
      {sent ? (
        <>
          <Note icon="check" tone="ok" title={`Signal sent · ${sent.id}`}>{`${form.severity}: ${sent.summary}. It is on the Rescue live board and in the incident record.`}</Note>
          <div className="os-actions start"><Button onClick={() => { setSent(null); setForm(START); }}>Raise another signal</Button></div>
        </>
      ) : (
        <>
          <SignalFields form={form} people={people} set={set} />
          <div className="os-actions">
            <Button onClick={onCancel}>Cancel</Button>
            <Button kind={form.severity === "Danger" ? "solid-danger" : "primary"} icon="send" disabled={!form.where.trim()} onClick={send}>Send signal</Button>
          </div>
        </>
      )}
    </Card>
  );
}

/** Right column: who sees it, what happens if verification is down, and recent signals. */
function SignalSide({ signals }: { signals: SentSignal[] }) {
  return (
    <div className="os-stack">
      <Card title="Who will see this">
        <div>{SIGNAL_RECIPIENTS.map((recipient) => <ListRow key={recipient.agent} title={recipient.name} meta={recipient.agent} detail={recipient.role} />)}</div>
        <Note icon="wifioff" tone="warn" title="If verification is down">
          A signal about danger to life is still sent, marked UNVERIFIED, so Rescue is never kept waiting. Nothing is committed on an unverified signal.
        </Note>
      </Card>
      <Card title="Recent signals">
        <div>
          {signals.map((signal) => (
            <ListRow key={signal.id} title={signal.title} meta={`${signal.id} · to Rescue`} detail={signal.at}
              aside={signal.acknowledged ? <Pill tone="ok" label="Acknowledged" /> : <Pill tone="idle" label="Sent" icon="send" />} />
          ))}
        </div>
      </Card>
    </div>
  );
}

/** The Zone signals page. */
export function CampSignal({ people, signals, onSend, onCancel }: SignalProps) {
  return (
    <Columns side={400}>
      <RaiseCard people={people} count={signals.length} onSend={onSend} onCancel={onCancel} />
      <SignalSide signals={signals} />
    </Columns>
  );
}
