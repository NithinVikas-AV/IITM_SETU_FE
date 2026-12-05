/* Camp Desk "Publish counts": review exactly what will be shared, what changed since last time, who receives it and the checks it passed.
   One button sends the same numbers to everyone under one receipt; counts only, inside the camp's mandate (get_camp_needs; BR-02, BR-05, BR-08, BR-10).
   Used by: camp_app.tsx. Depends on: ui_kit.tsx, trust_checks.tsx, flood_story.ts, camp_story.ts. */
import { TrustChecks } from "../../shared/components/trust_checks";
import { Button, Card, Columns, ListRow, Note, Pill, Table } from "../../shared/components/ui_kit";
import { formatCount } from "../../shared/data/flood_story";
import { COUNT_RECIPIENTS, LAST_PUBLISHED, PUBLISH_CHECKS, PUBLISH_RECEIPT, publishLines, type CampCounts } from "./camp_story";

interface PublishProps { counts: CampCounts; publishedAt: string | null; onPublish: () => void; onDone: () => void }

/** "+12", "−2" or "0" for the change column. */
function change(before: number, now: number) {
  const diff = now - before;
  const text = diff > 0 ? `+${formatCount(diff)}` : diff < 0 ? `−${formatCount(-diff)}` : "0";
  return <span className={diff === 0 ? "mono os-muted" : "mono cd-change"}>{text}</span>;
}

/** The preview table and the personal data check. */
function ReviewCard({ counts, publishedAt }: { counts: CampCounts; publishedAt: string | null }) {
  const rows = publishLines(counts).map(([label, before, now]) => [
    label, <span className="mono">{formatCount(before)}</span>, <strong className="mono">{formatCount(now)}</strong>, change(before, now)
  ]);
  return (
    <Card title="Review what will be shared">
      <span className="os-muted small cd-flat">
        {publishedAt ? `Published at ${publishedAt} under ${PUBLISH_RECEIPT}.` : `Generated from the register at 14:32. Compared with the last publish at ${LAST_PUBLISHED.at}.`}
      </span>
      <Table
        caption="Counts to be shared"
        columns={[{ label: "Count" }, { label: "Last published", align: "right" }, { label: "Now", align: "right" }, { label: "Change", align: "right" }]}
        rows={rows}
      />
      <Note icon="eyeoff" tone="ok" title="Personal data check passed">No names, phone numbers, addresses or ID numbers are in this message.</Note>
    </Card>
  );
}

/** Right column: recipients, the receipt line and the send action or the sent result. */
function SendCard({ publishedAt, onPublish, onDone }: Omit<PublishProps, "counts">) {
  return (
    <Card title="Who receives it">
      <div>
        {COUNT_RECIPIENTS.map((recipient) => (
          <ListRow key={recipient.agent} title={recipient.name} meta={recipient.agent} detail={recipient.role}
            aside={publishedAt ? <Pill tone="ok" label="Received" /> : <Pill tone="idle" label="Will receive" icon="send" />} />
        ))}
      </div>
      {publishedAt
        ? <Note icon="check" tone="ok" title={`Counts published at ${publishedAt}`}>{`Relief, Rescue and the Collector now see the same numbers. Receipt ${PUBLISH_RECEIPT} is on the ledger.`}</Note>
        : <span className="os-muted small">Everyone receives the same numbers under one receipt ({PUBLISH_RECEIPT}).</span>}
      <div className="os-actions">
        {publishedAt
          ? <Button kind="primary" onClick={onDone}>Back to Camp today</Button>
          : <><Button onClick={onDone}>Cancel</Button><Button kind="primary" icon="send" onClick={onPublish}>Publish counts</Button></>}
      </div>
    </Card>
  );
}

/** The Publish counts page. */
export function CampPublish({ counts, publishedAt, onPublish, onDone }: PublishProps) {
  return (
    <Columns side={420}>
      <ReviewCard counts={counts} publishedAt={publishedAt} />
      <div className="os-stack">
        <Card title="Checks before sending"><TrustChecks checks={PUBLISH_CHECKS} label="Checks before sending" /></Card>
        <SendCard publishedAt={publishedAt} onPublish={onPublish} onDone={onDone} />
      </div>
    </Columns>
  );
}
