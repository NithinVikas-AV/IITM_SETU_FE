/* Collector "Partners" and "Records": the accredited organisations with their expiry, and the receipt ledger with live gateway requests.
   Read-only views; receipts carry counts and hashes, never names (BR-05, FR-84).
   Used by: district_app.tsx. Depends on: ui_kit.tsx, collector_story.ts, console_types.ts, plain_language.ts. */
import { Card, Pill, Table } from "../../shared/components/ui_kit";
import type { RequestFeedEntry } from "../../shared/data/console_types";
import { PARTNERS, RECEIPTS } from "./collector_story";

const DECISION_PILL = { allow: <Pill tone="ok" label="Allowed" />, deny: <Pill tone="bad" label="Denied" />, needs_approval: <Pill tone="warn" label="Needs approval" /> };

/** Partners page: who the district trusts and until when. */
export function CollectorPartners() {
  return (
    <Card title="Accredited partners" aside={<span className="os-muted small">Accreditations are mandates too: revoke one and the partner is denied at once.</span>}>
      <Table
        caption="Accredited partners"
        columns={[{ label: "Organisation" }, { label: "Role" }, { label: "Valid until" }, { label: "Status", align: "right" }]}
        rows={PARTNERS.map((partner) => [
          <><strong>{partner.name}</strong><span className="sub mono">{partner.org}</span></>, partner.role, partner.until,
          partner.state === "active" ? <Pill tone="ok" label="Active" /> : <Pill tone="warn" label="Expires soon" />
        ])}
      />
    </Card>
  );
}

/** Records page: receipts on the ledger, then every live request the gateway decided. */
export function CollectorRecords({ requests }: { requests: RequestFeedEntry[] }) {
  return (
    <>
      <Card title="Receipts on the ledger">
        <Table
          caption="Receipts"
          columns={[{ label: "Receipt" }, { label: "What happened" }, { label: "Where and when" }, { label: "Hash", align: "right" }]}
          rows={RECEIPTS.map((receipt) => [<span className="mono">{receipt.id}</span>, receipt.what, receipt.where, <span className="mono">{receipt.hash}</span>])}
        />
      </Card>
      <Card title="Gateway decisions" aside={<span className="os-muted small">{requests.length === 0 ? "None yet: connect the live backend to see requests." : `${requests.length} requests`}</span>}>
        {requests.length > 0 && (
          <Table
            caption="Gateway decisions"
            columns={[{ label: "Request" }, { label: "From" }, { label: "Reason" }, { label: "Decision", align: "right" }]}
            rows={requests.map((entry) => [<span className="mono">{entry.request_id}</span>, entry.requester, entry.reason, DECISION_PILL[entry.decision]])}
          />
        )}
      </Card>
    </>
  );
}
