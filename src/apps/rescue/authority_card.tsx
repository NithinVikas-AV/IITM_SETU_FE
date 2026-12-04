/* "My authority": the mandates the commander's agent holds, and one clear verdict on whether it may act right now.
   A paused or withdrawn mandate turns the whole card red, because the next request will be refused everywhere (AC-01, AC-11, FR-73).
   Used by: rescue_app.tsx. Depends on: console_types.ts, plain_language.ts, status_badge.tsx. */
import { StateBadge } from "../../shared/components/status_badge";
import type { ApprovalEntry, CredentialState, KillSwitchEntry, TrustTriangle } from "../../shared/data/console_types";
import { credentialCode, credentialLabel, humanizeIds, humanizeSummary, incidentLabel } from "../../shared/data/plain_language";

export interface HeldMandate { item: TrustTriangle; state: CredentialState }

/** Each held credential with its live state: a kill switch for it wins over the snapshot's stored status. */
export function heldMandates(held: TrustTriangle[], switches: KillSwitchEntry[], agentId: string): HeldMandate[] {
  return held.map((item) => {
    const live = switches.find((entry) => entry.subject === agentId && credentialCode(entry.credential) === item.credential);
    return { item, state: live?.status ?? item.status };
  });
}

/** The incident line: approved, waiting for the Collector, or none yet. */
function IncidentLine({ approvals }: { approvals: ApprovalEntry[] }) {
  const latest = approvals[approvals.length - 1];
  if (!latest) return <p className="ro-incident muted">No incident yet. A flood alert starts one.</p>;
  const text = humanizeSummary(latest.summary.replace(latest.incident_id, "").trim());
  const state = latest.status === "approved" ? "Approved by the Collector" : latest.status === "pending" ? "Waiting for the Collector" : "Rejected by the Collector";
  return (
    <div className="ro-incident">
      <span className="ro-label">Incident</span>
      <strong>{incidentLabel(latest.incident_id)}</strong>
      <span>{text} · {state}</span>
    </div>
  );
}

/** The card: verdict banner, incident, and each mandate with who issued it. */
export function AuthorityCard({ mandates, approvals }: { mandates: HeldMandate[]; approvals: ApprovalEntry[] }) {
  const stopped = mandates.filter((mandate) => mandate.state !== "active");
  const clear = mandates.length > 0 && stopped.length === 0;
  return (
    <section className={`ro-authority ${clear ? "clear" : "stopped"}`}>
      <div className="ro-verdict">
        <span className="ro-label">My authority</span>
        <strong>{clear ? "CLEARED TO ACT" : mandates.length === 0 ? "NO MANDATE" : "AUTHORITY STOPPED"}</strong>
        {!clear && mandates.length > 0 && (
          <span>{stopped.map((mandate) => credentialLabel(mandate.item.credential).name).join(" and ")} {stopped.length > 1 ? "are" : "is"} not active. Every request will be refused until it is reinstated.</span>
        )}
      </div>
      <IncidentLine approvals={approvals} />
      <ul className="ro-mandates">
        {mandates.map(({ item, state }) => (
          <li key={item.credential}>
            <div>
              <strong>{credentialLabel(item.credential).name}</strong>
              <span className="muted small">from {humanizeIds(item.issuer)}{item.note ? ` · ${humanizeIds(item.note)}` : ""}</span>
            </div>
            <StateBadge state={state} />
          </li>
        ))}
      </ul>
    </section>
  );
}
