/* Rescue Control result of a boat request: denied, waiting for the Collector, held, or committed; with the checks, the request and its receipt.
   A denial says which check failed and what the commander can do next; denials are receipts too (BR-02, BR-03, BR-04, BR-11, AC-04).
   Used by: rescue_app.tsx. Depends on: ui_kit.tsx, trust_checks.tsx, request_rules.ts. */
import { useState } from "react";
import { TrustChecks } from "../../shared/components/trust_checks";
import { Button, Card, Columns, KeyValues, ListRow, Pill, type PillTone } from "../../shared/components/ui_kit";
import type { RequestOutcome } from "./request_rules";
import type { RecordOutcome } from "./rescue_story";

interface ResultProps { outcome: RequestOutcome; onBoard: () => void; onNew: () => void }

export const OUTCOME_PILL: Record<RecordOutcome, { tone: PillTone; label: string }> = {
  denied: { tone: "bad", label: "Denied" }, waiting: { tone: "warn", label: "Waiting for Collector" },
  held: { tone: "idle", label: "On hold" }, committed: { tone: "ok", label: "Committed" }
};

const CHECKS_HEAD: Record<RecordOutcome, string> = { denied: "Which check failed", waiting: "Checks", held: "Checks", committed: "Four checks passed" };

/** A next step with its button; once done the button turns into a pill. */
function NextStep({ title, detail, label, doneLabel, primary }: { title: string; detail: string; label: string; doneLabel: string; primary?: boolean | undefined }) {
  const [done, setDone] = useState(false);
  const aside = done ? <Pill tone="ok" label={doneLabel} /> : <Button kind={primary ? "primary" : "secondary"} onClick={() => setDone(true)}>{label}</Button>;
  return <ListRow title={title} detail={detail} aside={aside} />;
}

/** "What you can do": for a zone denial ask the Collector or hand over; otherwise go back or start again. */
function NextSteps({ outcome, onBoard, onNew }: ResultProps) {
  const zone = outcome.outsideZone;
  if (outcome.kind === "denied" && zone) {
    return (
      <Card title="What you can do">
        <NextStep title={`Ask the Collector to add ${zone}`} detail="The Collector can extend your mandate. You will be told on the live board." label="Ask the Collector" doneLabel="Collector asked" primary />
        <NextStep title={`Hand SOS ${outcome.sosIds.join(", ")} to the team covering ${zone}`} detail={`Taluk control room, ${zone}. They receive the SOS details at once.`} label="Hand over" doneLabel="Handed over" />
      </Card>
    );
  }
  return (
    <Card title="What you can do">
      <ListRow title="Back to the live board" detail="Decisions and handovers show up there." aside={<Button kind="primary" onClick={onBoard}>Live board</Button>} />
      <ListRow title={outcome.kind === "denied" ? "Change the request" : "Request more boats"} detail="Start a new request from the form." aside={<Button onClick={onNew}>New request</Button>} />
    </Card>
  );
}

/** The result page. */
export function RequestResult(props: ResultProps) {
  const { outcome } = props;
  const pill = OUTCOME_PILL[outcome.kind];
  return (
    <Columns side={390}>
      <div className="os-stack">
        <Card>
          <div className="rc-result-head"><Pill tone={pill.tone} label={pill.label} /><span className="mono os-muted">{outcome.id} · {outcome.at}</span></div>
          <h2 className="os-h-big">{outcome.title}</h2>
          <p className="os-muted rc-lede">{outcome.summary}</p>
          <h3 className="os-sub">{CHECKS_HEAD[outcome.kind]}</h3>
          <TrustChecks checks={outcome.checks} />
        </Card>
        <NextSteps {...props} />
      </div>
      <div className="os-stack">
        <Card title="The request"><KeyValues rows={outcome.facts} /></Card>
        <Card title="Recorded"><ListRow title={outcome.receipt.title} meta={`${outcome.receipt.id} · ${outcome.at}`} detail={outcome.receipt.note} /></Card>
      </div>
    </Columns>
  );
}
