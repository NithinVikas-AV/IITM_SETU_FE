/* Audit Trail: the independent auditor's app, read-only over every organisation's record, styled as a ledger.
   Timeline with drawer, receipts with hash proofs, every trust triangle drawn, and who takes part (FR-80, FR-84, FR-85, AC-12).
   Used by: main.tsx. Depends on: audit_timeline.tsx, shared components. */
import { useState } from "react";
import { ConnectionChip } from "../../shared/components/app_shell";
import { ReceiptTimeline } from "../../shared/components/receipt_timeline";
import { StateBadge } from "../../shared/components/status_badge";
import { TabBar } from "../../shared/components/tab_bar";
import { TrustTriangleDiagram } from "../../shared/components/trust_triangle_diagram";
import { CredentialCard, triangleRoles } from "../../shared/components/trust_triangle_list";
import type { ConsoleSnapshot, TrustTriangle } from "../../shared/data/console_types";
import { credentialLabel, sentenceCase } from "../../shared/data/plain_language";
import type { AppPageProps } from "../app_props";
import { AuditTimeline } from "./audit_timeline";
import "./auditor.css";

/** Pick a credential on the left; see its triangle drawn large on the right (FR-85). */
function TriangleExplorer({ triangles }: { triangles: TrustTriangle[] }) {
  const [code, setCode] = useState(triangles[0]?.credential ?? "");
  const current = triangles.find((item) => item.credential === code) ?? triangles[0];
  if (!current) return null;
  return (
    <div className="au-triangles">
      <ul className="au-picker">
        {triangles.map((item) => (
          <li key={item.credential}>
            <button className={item === current ? "on" : ""} onClick={() => setCode(item.credential)}>
              {credentialLabel(item.credential).name}<StateBadge state={item.status} />
            </button>
          </li>
        ))}
      </ul>
      <div className="au-triangle-view">
        <TrustTriangleDiagram roles={triangleRoles(current)} caption="The verifier checks on SETHU, never by calling the issuer." />
        <CredentialCard item={current} />
      </div>
    </div>
  );
}

/** Every organisation's agents and their state (FR-80). */
function Participants({ snapshot }: { snapshot: ConsoleSnapshot }) {
  return (
    <table className="au-table">
      <thead><tr><th>Organisation</th><th>Agent</th><th>Role</th><th>State</th></tr></thead>
      <tbody>
        {snapshot.agents.map((agent) => (
          <tr key={agent.agent_id}>
            <td>{snapshot.orgs.find((org) => org.org_id === agent.org_id)?.name ?? agent.org_id}</td>
            <td className="mono">{agent.agent_id}</td>
            <td>{sentenceCase(agent.role.replaceAll("_", " "))}</td>
            <td><StateBadge state={agent.status} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Headline numbers in the masthead. */
function Ledger({ snapshot }: { snapshot: ConsoleSnapshot }) {
  const mismatches = snapshot.receipts.filter((receipt) => receipt.hash_status === "mismatch").length;
  const facts = [
    ["Requests", snapshot.requests.length],
    ["Blocked", snapshot.requests.filter((entry) => entry.decision === "deny").length],
    ["Receipts", snapshot.receipts.length],
    ["Proof mismatches", mismatches]
  ] as const;
  return <dl className="au-ledger">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

/** The auditor's page. */
export function AuditorApp({ brand, snapshot, connection, arrived }: AppPageProps) {
  const tabs = [
    { key: "timeline", label: "Timeline", count: snapshot.requests.length, render: () => <AuditTimeline snapshot={snapshot} arrived={arrived} /> },
    { key: "receipts", label: "Receipts", count: snapshot.receipts.length, render: () => <ReceiptTimeline entries={snapshot.receipts} /> },
    { key: "triangles", label: "Trust triangles", count: snapshot.triangles.length, render: () => <TriangleExplorer triangles={snapshot.triangles} /> },
    { key: "participants", label: "Participants", count: snapshot.agents.length, render: () => <Participants snapshot={snapshot} /> }
  ];
  return (
    <>
      <header className="au-header">
        <div>
          <span className="au-kicker">{brand.orgName} · read-only</span>
          <h1>{brand.product}</h1>
        </div>
        <Ledger snapshot={snapshot} />
        <ConnectionChip connection={connection} />
      </header>
      <main className="au-main"><TabBar tabs={tabs} label="Audit views" /></main>
    </>
  );
}
