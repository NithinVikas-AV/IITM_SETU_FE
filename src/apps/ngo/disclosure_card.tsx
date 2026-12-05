/* Selective disclosure made visible: what the camp shared with the NGO beside what it kept.
   The camp agent presents only the counts from its Camp needs attestation; names and the register never leave the camp (AC-05, BR-08, PR-02, HR-09).
   Used by: ngo_app.tsx. Depends on: console_types.ts, asset_tables.tsx (NEED_COLUMNS). */
import { NEED_COLUMNS } from "../../shared/components/asset_tables";
import type { CampNeedsCounts } from "../../shared/data/console_types";
import { campPlace } from "../../shared/data/plain_language";

// The disclosable fields of CampNeedsAttestation v1 (SRS §6.4) plus the register itself, which is never in the credential.
const KEPT_BY_CAMP = ["Household register", "Names and addresses", "Camp officer's contact"];

/** One camp's card: shared counts on the left, withheld fields on the right. */
function CampDisclosure({ camp }: { camp: CampNeedsCounts }) {
  return (
    <article className="rd-disclosure">
      <header>
        <h3>Camp {camp.camp_id} {campPlace(camp.camp_id) && `· ${campPlace(camp.camp_id)}`}</h3>
        <span className="muted small">Attested by the Chennai District Collectorate · presented by the camp's agent</span>
      </header>
      <div className="rd-columns">
        <div className="rd-shared">
          <span className="rd-label">✓ Shared with us</span>
          <dl>
            {NEED_COLUMNS.map(([key, label]) => (
              <div key={key}><dt>{label}</dt><dd>{camp[key]}</dd></div>
            ))}
          </dl>
        </div>
        <div className="rd-kept">
          <span className="rd-label">🔒 Kept by the camp</span>
          <ul>{KEPT_BY_CAMP.map((field) => <li key={field}><span className="rd-redacted" aria-hidden="true" />{field}</li>)}</ul>
          <p className="small">We never receive these. The camp decides what to show; we can ask but cannot force.</p>
        </div>
      </div>
    </article>
  );
}

/** Every camp we serve, or a note before any camp has shared. */
export function DisclosureCards({ camps }: { camps: CampNeedsCounts[] }) {
  if (camps.length === 0) return <p className="muted">No camp has shared its needs with us yet.</p>;
  return <div className="rd-disclosures">{camps.map((camp) => <CampDisclosure key={camp.camp_id} camp={camp} />)}</div>;
}
