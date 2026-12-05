/* Relief Partner "Waiting for approval": where a sent request is in its journey and why it waits, plus the lots it will be supplied from.
   Above the cap it waits for the Collector; the coordinator can drop to the cap for immediate release or withdraw. Requests expire after 72 h; no payments (BR-07, BR-09, BR-10, AC-06).
   Used by: ngo_app.tsx. Depends on: form_kit.tsx, ui_kit.tsx, flood_story.ts, ngo_story.ts, ngo_request_form.tsx. */
import { Stepper, type Step } from "../../shared/components/form_kit";
import { Button, Card, Columns, KeyValues, ListRow, Note, Pill } from "../../shared/components/ui_kit";
import type { StockView } from "../../shared/data/console_types";
import { LIMITS, formatCount, kitCap } from "../../shared/data/flood_story";
import { assetLabel } from "../../shared/data/plain_language";
import { ITEMS, STORY_REQUEST } from "./ngo_story";
import type { KitRequest } from "./ngo_request_form";

interface StatusProps { request: KitRequest; lots: StockView[]; onReduce: () => void; onWithdraw: () => void; onNew: () => void }

/** The five steps of a request, with the Collector step only when it is above the cap. */
function journey(waiting: boolean): Step[] {
  return [
    { state: "done", title: "Sent", sub: `${STORY_REQUEST.sentAt} · by the field coordinator` },
    { state: "done", title: "Checks passed", sub: "Genuine, allowed, still valid" },
    waiting
      ? { state: "now", title: "With the Collector", sub: `Waiting ${STORY_REQUEST.waiting} · above the ${LIMITS.kitDays}-day cap (BR-07)` }
      : { state: "done", title: "Within the cap", sub: "No approval needed" },
    { state: waiting ? "todo" : "now", title: "Released by the cooperative", sub: "First valid commit wins (BR-09)" },
    { state: "todo", title: "Handed over at the camp", sub: "A receipt goes to everyone involved" }
  ];
}

/** Right column: the request's numbers, the partial-approval rule and the lots. */
function RequestFacts({ request, lots, waiting }: { request: KitRequest; lots: StockView[]; waiting: boolean }) {
  const cap = kitCap(request.camp.people);
  const item = ITEMS.find((option) => option.value === request.item);
  return (
    <div className="os-stack">
      <Card title="The request">
        <KeyValues rows={[
          ["Camp", request.camp.name], ["Item", item?.label ?? request.item], ["Quantity", formatCount(request.quantity)],
          [`Cap (${formatCount(request.camp.people)} × ${LIMITS.kitDays} days)`, formatCount(cap)], ["Above the cap", formatCount(Math.max(0, request.quantity - cap))]
        ]} />
      </Card>
      {waiting && (
        <Note icon="info" title="Partial approval">{`If the Collector approves only ${formatCount(cap)}, those are released at once and you are told about the rest.`}</Note>
      )}
      <Card title="Supplied from">
        {lots.map((lot) => <ListRow key={lot.asset_id} title={assetLabel(lot.asset_id)} meta={lot.asset_id} aside={<strong className="os-figure">{formatCount(lot.quantity)}</strong>} />)}
        <span className="os-muted small">Boat Co-operative (AG-COOP). Requests expire after {STORY_REQUEST.expiresHours} h. No payments are made.</span>
      </Card>
    </div>
  );
}

/** The Requests page after sending: the journey and what can still be done. */
export function NgoRequestStatus({ request, lots, onReduce, onWithdraw, onNew }: StatusProps) {
  const cap = kitCap(request.camp.people);
  const waiting = request.quantity > cap;
  const noun = ITEMS.find((option) => option.value === request.item)?.noun ?? "kits";
  return (
    <Columns side={380}>
      <Card>
        <div className="ngo-status-head">
          {waiting ? <Pill tone="warn" label="Needs approval" /> : <Pill tone="ok" label="Released" />}
          <span className="mono os-muted small">{STORY_REQUEST.id} · Sent {STORY_REQUEST.sentAt}</span>
        </div>
        <h2 className="os-h-big">{formatCount(request.quantity)} {noun} for {request.camp.name}</h2>
        <p className="os-muted">
          {waiting
            ? `Waiting for the Collector because it is ${formatCount(request.quantity - cap)} above the ${LIMITS.kitDays}-day cap.`
            : "Within the cap, so the co-operative releases it without waiting."}
        </p>
        <Stepper steps={journey(waiting)} />
        <div className="os-actions start">
          {waiting && <Button onClick={onReduce}>Change to {formatCount(cap)} and release now</Button>}
          {waiting ? <Button kind="ghost" onClick={onWithdraw}>Withdraw request</Button> : <Button onClick={onNew}>New request</Button>}
        </div>
      </Card>
      <RequestFacts request={request} lots={lots} waiting={waiting} />
    </Columns>
  );
}
