/* The mandate book the Collector works from, and the mandate actions: sign a draft, change, pause/reinstate, issue.
   Reads GET /console/mandates and sends every action to the backend, which signs as the logged-in desk (FR-11, FR-14, FR-81).
   Used by: district mandate views and approval cards. Depends on: console_api.ts, mandate_types.ts, mandate_rules.ts. */
import { useSyncExternalStore } from "react";
import { CONSOLE_API, getJson, postJson, refusalMessage } from "./console_api";
import { seedDrafts, seedMandates } from "./mandate_mock_data";
import { termProblems } from "./mandate_rules";
import type { IncidentCommandTerms, MandateDraft, MandateRecord, MandateTerms } from "./mandate_types";

export interface MandateBook { mandates: MandateRecord[]; drafts: MandateDraft[] }

const MANDATES_URL = `${CONSOLE_API}/mandates`;
// How often an open app re-reads the book, so approvals made elsewhere show up without a reload.
const REFRESH_MS = 3000;
let book: MandateBook = { mandates: seedMandates(), drafts: seedDrafts() };
const listeners = new Set<() => void>();
let timer: number | null = null;

/** Replace the book and tell every subscribed view. */
function commit(next: MandateBook): void {
  book = next;
  listeners.forEach((listener) => listener());
}

/** Throw the first problem, as the backend's 422 would, before anything is sent. */
function refuseIfInvalid(terms: MandateTerms): void {
  const problems = termProblems(terms);
  if (problems.length > 0) throw new Error(problems[0]);
}

/** Run one backend call and rethrow a refusal as a plain Error carrying the backend's own reason. */
async function viaBackend<T>(call: () => Promise<T>): Promise<T> {
  try {
    return await call();
  } catch (error) {
    throw new Error(refusalMessage(error), { cause: error });
  }
}

/** Read the mandate book from the backend; keeps the last book when the backend is unreachable. */
export async function refreshMandateBook(): Promise<void> {
  try {
    commit(await getJson<MandateBook>(MANDATES_URL));
  } catch {
    // Offline: the views keep showing the last book they had.
  }
}

/** The current mandate book without subscribing (tests and one-off reads). */
export function readMandateBook(): MandateBook {
  return book;
}

/** Start re-reading while a view is subscribed; stop with the last one. */
function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (timer === null) {
    void refreshMandateBook();
    timer = window.setInterval(() => void refreshMandateBook(), REFRESH_MS);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== null) { window.clearInterval(timer); timer = null; }
  };
}

/** React hook: the current mandate book, re-rendered on every change. */
export function useMandateBook(): MandateBook {
  return useSyncExternalStore(subscribe, readMandateBook);
}

/** Approve (with the Collector's edited terms) or reject a drafted T2; the backend signs as the logged-in desk.
    POST /rahatnet/v1/console/approvals/{approval_id}/decision { approve, terms }. */
export async function decideDraft(approvalId: string, approve: boolean, terms: IncidentCommandTerms): Promise<void> {
  if (approve) refuseIfInvalid(terms);
  await viaBackend(() => postJson(`${CONSOLE_API}/approvals/${encodeURIComponent(approvalId)}/decision`, approve ? { approve, terms } : { approve }));
  await refreshMandateBook();
}

/** Change a mandate's terms: the backend revokes the old one and issues a replacement in the same step.
    POST /rahatnet/v1/console/mandates/{credential_id}/amend { terms, note } → the new record. */
export async function amendMandate(credentialId: string, terms: MandateTerms, note: string): Promise<MandateRecord> {
  refuseIfInvalid(terms);
  const next = await viaBackend(() => postJson<MandateRecord>(`${MANDATES_URL}/${encodeURIComponent(credentialId)}/amend`, { terms, note: note || null }));
  await refreshMandateBook();
  return next;
}

/** Pause or reinstate a mandate through the kill-switch route (the issuing desk only).
    POST /rahatnet/v1/console/kill-switches { credential_id, state }. */
export async function setMandatePaused(credentialId: string, paused: boolean): Promise<void> {
  await viaBackend(() => postJson(`${CONSOLE_API}/kill-switches`, { credential_id: credentialId, state: paused ? "paused" : "active" }));
  await refreshMandateBook();
}

/** Issue a brand-new mandate (partner accreditations).
    POST /rahatnet/v1/console/mandates { terms } → the new record. */
export async function issueMandate(terms: MandateTerms): Promise<MandateRecord> {
  refuseIfInvalid(terms);
  const next = await viaBackend(() => postJson<MandateRecord>(MANDATES_URL, { terms }));
  await refreshMandateBook();
  return next;
}

/** Empty the local book (tests and the demo reset); the next refresh reads the backend again. */
export function resetMandateBook(): void {
  commit({ mandates: seedMandates(), drafts: seedDrafts() });
}
