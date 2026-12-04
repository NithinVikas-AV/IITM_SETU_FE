/* The trust triangle drawn as a picture: Issuer signs, Holder presents, Verifier checks on SETHU without calling the Issuer.
   Makes the hackathon's core idea visible on the launcher and in the audit drawer (FR-85, HR-01, SRS §5).
   Used by: launcher app, auditor drawer, trust_triangle_list.tsx. Depends on: nothing. */

export interface TriangleRoles { issuer: string; holder: string; verifier: string }

// Corner labels share one line of the drawing; longer names are cut here and shown in full on hover and in the card.
const MAX_LABEL = 26;

/** Cut a long name to fit under a corner, e.g. "District Administration · Rescue Fo…". */
function fitLabel(text: string): string {
  return text.length > MAX_LABEL ? `${text.slice(0, MAX_LABEL - 1).trimEnd()}…` : text;
}

/** One corner: a dot with the role and who plays it. */
function Corner({ x, y, role, who, anchor }: { x: number; y: number; role: string; who: string; anchor: "middle" }) {
  const below = y > 100;
  return (
    <g>
      <circle cx={x} cy={y} r="9" className="tri-dot" />
      <text x={x} y={below ? y + 28 : y - 30} textAnchor={anchor} className="tri-role">{role}</text>
      <text x={x} y={below ? y + 46 : y - 14} textAnchor={anchor} className="tri-who"><title>{who}</title>{fitLabel(who)}</text>
    </g>
  );
}

/** A full triangle with the shared registry in the middle; `who` labels come from the credential. */
export function TrustTriangleDiagram({ roles, caption }: { roles: TriangleRoles; caption?: string }) {
  return (
    <figure className="tri-figure">
      <svg viewBox="0 0 520 250" role="img" aria-label={`Issuer ${roles.issuer}, holder ${roles.holder}, verifier ${roles.verifier}`}>
        <path d="M260 62 L100 182 L420 182 Z" className="tri-edge" />
        <text x="168" y="112" className="tri-verb" textAnchor="end">signs ↘</text>
        <text x="260" y="200" className="tri-verb" textAnchor="middle">presents →</text>
        <text x="352" y="112" className="tri-verb" textAnchor="start">↖ checks on SETHU</text>
        <rect x="205" y="122" width="110" height="34" rx="8" className="tri-registry" />
        <text x="260" y="144" textAnchor="middle" className="tri-registry-text">SETHU registry</text>
        <Corner x={260} y={62} role="ISSUER" who={roles.issuer} anchor="middle" />
        <Corner x={100} y={182} role="HOLDER" who={roles.holder} anchor="middle" />
        <Corner x={420} y={182} role="VERIFIER" who={roles.verifier} anchor="middle" />
      </svg>
      {caption && <figcaption className="muted small">{caption}</figcaption>}
    </figure>
  );
}

/** The same three roles as a compact left-to-right flow, for lists of credentials. */
export function TrustFlow({ roles }: { roles: TriangleRoles }) {
  return (
    <div className="tri-flow">
      <div><span className="tri-flow-role">Issuer</span>{roles.issuer}</div>
      <span className="tri-flow-arrow" aria-hidden="true">signs →</span>
      <div><span className="tri-flow-role">Holder</span>{roles.holder}</div>
      <span className="tri-flow-arrow" aria-hidden="true">presents →</span>
      <div><span className="tri-flow-role">Verifier</span>{roles.verifier}</div>
    </div>
  );
}
