/* The mandate book the Collector works from, and the four mandate actions: sign a draft, change, pause/reinstate, issue.
   MOCK for now: kept in memory. Each action names the backend route it will call, so wiring the API only changes this file.
   Used by: district mandate views and approval cards. Depends on: mandate_types.ts, mandate_mock_data.ts, mandate_rules.ts. */
import { useSyncExternalStore } from "react";
import { T2_SCHEMA, T3_SCHEMA, seedDrafts, seedMandates } from "./mandate_mock_data";
import { termProblems } from "./mandate_rules";
import type { IncidentCommandTerms, MandateDraft, MandateRecord, MandateTerms } from "./mandate_types";

export interface MandateBook { mandates: MandateRecord[]; drafts: MandateDraft[] }

// Short pause so buttons show "Signing…" as they will with the real backend.
const MOCK_LATENCY_MS = 400;
let book: MandateBook = { mandates: seedMandates(), drafts: seedDrafts() };
const listeners = new Set<() => void>();

/** Replace the book and tell every subscribed view. */
function commit(next: MandateBook): void {
  book = next;
  listeners.forEach((listener) => listener());
}

/** Resolve after the mock delay. */
function settle(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS));
}

/** A new mock credential id. */
function newId(kind: string): string {
  return `cred-${kind.toLowerCase()}-${Math.random().toString(16).slice(2, 6)}`;
}

/** Throw the first problem, as the backend's 422 would. */
function refuseIfInvalid(terms: MandateTerms): void {
  const problems = termProblems(terms);
  if (problems.length > 0) throw new Error(problems[0]);
}

/** The current mandate book without subscribing (tests and one-off reads). */
export function readMandateBook(): MandateBook {
  return book;
}

/** React hook: the current mandate book, re-rendered on every change. */
export function useMandateBook(): MandateBook {
  return useSyncExternalStore(
    (listener) => { listeners.add(listener); return () => listeners.delete(listener); },
    readMandateBook
  );
}

/** A full record for terms the district signs now. */
function freshRecord(terms: MandateTerms, signedBy: string, supersedes: MandateRecord | null, note: string | null): MandateRecord {
  const base = {
    credential_id: newId("commander_agent" in terms ? "T2" : "T3"), issuer_org: "ORG-DA", status: "active" as const,
    issued_at: new Date().toISOString(), issued_by: signedBy, supersedes: supersedes?.credential_id ?? null,
    superseded_by: null, change_note: note
  };
  if ("commander_agent" in terms) {
    const spent = supersedes?.kind === "T2" ? supersedes.spent_inr : 0;
    return { ...base, kind: "T2", schema_id: T2_SCHEMA, holder: terms.commander_agent, terms, spent_inr: spent };
  }
  return { ...base, kind: "T3", schema_id: T3_SCHEMA, holder: terms.partner_did, terms };
}

/** Approve (with the Collector's edited terms) or reject a drafted T2.
    Backend: POST /rahatnet/v1/console/approvals/{approval_id}/decision { approved_by, approve, terms }. */
export async function decideDraft(approvalId: string, approve: boolean, signedBy: string, terms: IncidentCommandTerms): Promise<void> {
  if (approve) refuseIfInvalid(terms);
  await settle();
  const drafts = book.drafts.map((draft) => (draft.approval_id === approvalId ? { ...draft, terms, decided: approve ? ("approved" as const) : ("rejected" as const) } : draft));
  const mandates = approve ? [freshRecord(terms, signedBy, null, null), ...book.mandates] : book.mandates;
  commit({ drafts, mandates });
}

/** Change a mandate's terms: issue a replacement and revoke the old one in the same step.
    Backend: POST /rahatnet/v1/console/mandates/{credential_id}/amend { terms, amended_by, note } → the new record. */
export async function amendMandate(credentialId: string, terms: MandateTerms, signedBy: string, note: string): Promise<MandateRecord> {
  refuseIfInvalid(terms);
  const old = book.mandates.find((entry) => entry.credential_id === credentialId);
  if (!old || old.status === "revoked") throw new Error("This mandate has already been replaced or revoked.");
  await settle();
  const next = freshRecord(terms, signedBy, old, note || null);
  const retired = { ...old, status: "revoked" as const, superseded_by: next.credential_id };
  commit({ ...book, mandates: [next, ...book.mandates.map((entry) => (entry === old ? retired : entry))] });
  return next;
}

/** Pause or reinstate a mandate.
    Backend: POST /rahatnet/v1/console/kill-switches (or /mb/v1/admin/credentials/{id}/{suspend|reinstate}). */
export async function setMandatePaused(credentialId: string, paused: boolean): Promise<void> {
  await settle();
  const status = paused ? ("paused" as const) : ("active" as const);
  commit({ ...book, mandates: book.mandates.map((entry) => (entry.credential_id === credentialId ? { ...entry, status } : entry)) });
}

/** Issue a brand-new mandate (used for partner accreditations).
    Backend: POST /rahatnet/v1/console/mandates { schema, terms, issued_by } → the new record. */
export async function issueMandate(terms: MandateTerms, signedBy: string): Promise<MandateRecord> {
  refuseIfInvalid(terms);
  await settle();
  const next = freshRecord(terms, signedBy, null, null);
  commit({ ...book, mandates: [next, ...book.mandates] });
  return next;
}

/** Restore the seed data (tests and the demo reset). */
export function resetMandateBook(): void {
  commit({ mandates: seedMandates(), drafts: seedDrafts() });
}
