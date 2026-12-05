/* Camp Desk "Records": every receipt the camp has put on the ledger today, counts published and zone signals sent.
   No Figma screen exists for it yet; a plain list so the rail entry leads somewhere. Receipts carry counts only (BR-05, BR-08).
   Used by: camp_app.tsx. Depends on: ui_kit.tsx, camp_story.ts. */
import { Card, ListRow, Note, Pill } from "../../shared/components/ui_kit";
import { LAST_PUBLISHED, PUBLISH_RECEIPT, type SentSignal } from "./camp_story";

/** The Records page: newest first. */
export function CampRecords({ publishedAt, signals }: { publishedAt: string | null; signals: SentSignal[] }) {
  const counts = [
    ...(publishedAt ? [{ id: PUBLISH_RECEIPT, what: "Counts published to Relief, Rescue and the Collector", at: publishedAt }] : []),
    { id: "rn-CNT-0214", what: "Counts published to Relief, Rescue and the Collector", at: LAST_PUBLISHED.at }
  ];
  return (
    <div className="os-stack">
      <Note icon="lock" tone="accent" title="Counts only">Receipts hold the numbers that left the camp. The register with names is never part of a receipt.</Note>
      <Card title="Counts published">
        <div>{counts.map((entry) => <ListRow key={entry.id} title={entry.what} meta={entry.id} detail={`Today ${entry.at}`} aside={<Pill tone="ok" label="On ledger" />} />)}</div>
      </Card>
      <Card title="Zone signals sent">
        <div>
          {signals.map((signal) => (
            <ListRow key={signal.id} title={signal.title} meta={signal.id} detail={`Today ${signal.at} · to Rescue and the Collector`}
              aside={signal.acknowledged ? <Pill tone="ok" label="Acknowledged" /> : <Pill tone="idle" label="Sent" icon="send" />} />
          ))}
        </div>
      </Card>
    </div>
  );
}
