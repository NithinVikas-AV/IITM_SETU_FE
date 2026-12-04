/* Credential cards: plain name, what it means, and its Issuer → Holder → Verifier in words.
   Makes the SSI roles readable for a non-technical official; optional controls let the issuer pause or withdraw it in place (FR-81, FR-85, NFR-06).
   Used by: district, rescue, boatcoop, ngo and auditor apps. Depends on: trust_triangle_diagram.tsx, plain_language.ts. */
import type { ReactNode } from "react";
import type { TrustTriangle } from "../data/console_types";
import { credentialLabel, humanizeIds } from "../data/plain_language";
import { Empty } from "./panel";
import { StateBadge } from "./status_badge";
import { TrustFlow, type TriangleRoles } from "./trust_triangle_diagram";

/** Issuer, holder and verifier with ids replaced by names. */
export function triangleRoles(item: TrustTriangle): TriangleRoles {
  return { issuer: humanizeIds(item.issuer), holder: humanizeIds(item.holder), verifier: humanizeIds(item.verifier) };
}

/** One credential card; `controls` renders the issuer's switches for it, if any. */
export function CredentialCard({ item, controls }: { item: TrustTriangle; controls?: ReactNode }) {
  const label = credentialLabel(item.credential);
  return (
    <div className={`credential-card ${item.status}`}>
      <div className="credential-head">
        <div>
          <strong>{label.name}</strong>
          <div className="muted small">{label.about}</div>
        </div>
        <span className="spacer" />
        <StateBadge state={item.status} />
      </div>
      <TrustFlow roles={triangleRoles(item)} />
      {item.note && <p className="muted small credential-note">{humanizeIds(item.note)}</p>}
      {controls}
      <div className="ids">{item.credential} · {item.schema_id}</div>
    </div>
  );
}

/** All credentials given, or a note when there are none. */
export function TrustTriangleList({ items, controlsFor }: { items: TrustTriangle[]; controlsFor?: (item: TrustTriangle) => ReactNode }) {
  if (items.length === 0) return <Empty text="No credentials in this view" />;
  return (
    <div className="credential-list">
      {items.map((item) => (
        <CredentialCard key={`${item.credential}-${item.schema_id}`} item={item} controls={controlsFor?.(item)} />
      ))}
    </div>
  );
}
