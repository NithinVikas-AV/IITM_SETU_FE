/* Rescue Control "Live board" while the verification service is unreachable: what is still shared, marked UNVERIFIED, and what waits.
   Life-safety information is never held back; boats and stock are never committed without verification (BR-11, NFR-05).
   Used by: rescue_app.tsx. Depends on: ui_kit.tsx, request_rules.ts, rescue_story.ts. */
import { Button, Card, Columns, ListRow, Note, Pill } from "../../shared/components/ui_kit";
import type { RequestOutcome } from "./request_rules";
import { SHARED_UNVERIFIED, STORY_HELD } from "./rescue_story";

interface UnverifiedProps { held: RequestOutcome[]; onRetry: () => void }

/** The "On hold" card: the story's held request plus any held in this session, and the retry button. */
function OnHoldCard({ held, onRetry }: UnverifiedProps) {
  const rows = [
    ...held.map((item) => ({ id: item.id, title: `${item.id} · ${item.boats} boats for SOS ${item.sosIds.join(", ")}`, meta: `${item.value} · created ${item.at}` })),
    { id: STORY_HELD.id, title: `${STORY_HELD.id} · ${STORY_HELD.title}`, meta: STORY_HELD.meta }
  ];
  return (
    <Card title="On hold">
      {rows.map((row) => (
        <ListRow key={row.id} title={row.title} meta={row.meta} detail="Will be sent automatically when verification is back." aside={<Pill tone="idle" label="On hold" />} />
      ))}
      <div className="os-actions start"><Button onClick={onRetry}>Retry verification now</Button></div>
    </Card>
  );
}

/** The Live board page while verification is down. */
export function UnverifiedBoard({ held, onRetry }: UnverifiedProps) {
  return (
    <>
      <div className="rc-banner">
        <Note icon="wifioff" tone="warn" title="Verification service unreachable since 15:02">
          Warnings and SOS details are still shared, marked UNVERIFIED, so crews are never kept waiting. Boats and stock cannot be committed until verification is back.
        </Note>
      </div>
      <Columns side={430}>
        <Card title="Shared while unverified">
          {SHARED_UNVERIFIED.map((item) => <ListRow key={item.title} title={item.title} meta={item.meta} detail={item.detail} aside={<Pill tone="warn" label="Unverified" />} />)}
          <span className="os-muted small">Each item is checked again when the service returns and the label is removed if it passes.</span>
        </Card>
        <div className="os-stack">
          <OnHoldCard held={held} onRetry={onRetry} />
          <Note icon="x" tone="neutral" title="Why the request is on hold">
            Sharing a warning without verification is safe. Releasing boats without it is not, so commitments always wait (BR-11).
          </Note>
        </div>
      </Columns>
    </>
  );
}
