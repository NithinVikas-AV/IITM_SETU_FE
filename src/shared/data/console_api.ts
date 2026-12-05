/* HTTP calls from the org apps to the RahatNet console API.
   Reads one snapshot and posts the console actions: raise alert, approval decision, kill switch (FR-81, FR-83).
   Used by: console_stream.ts, district and demo apps. Depends on: console_types.ts. */
import type { ApprovalKind, ConsoleSnapshot, CredentialState, KillSwitchEntry } from "./console_types";

export const CONSOLE_API = "/rahatnet/v1/console";
export const STREAM_URL = `${CONSOLE_API}/stream`;
const ALERTS_URL = "/rahatnet/v1/alerts";
// With the backend in open-access mode (CONSOLE_OPEN_ACCESS=true) each app names its desk instead of logging in.
const DESK_HEADER = "X-Console-Desk";
const DESK_BY_APP: Record<string, string> = {
  district: "collector", camp: "collector", demo: "collector", rescue: "commander",
  boatcoop: "coop_secretary", ngo: "ngo_coordinator", auditor: "auditor"
};

/** Request headers carrying this app's desk. */
function deskHeaders(extra: Record<string, string>): Record<string, string> {
  return { ...extra, [DESK_HEADER]: DESK_BY_APP[typeof document === "undefined" ? "" : (document.body.dataset.app ?? "")] ?? "collector" };
}

/** Error raised when the backend refuses an action; carries the status and body for display. */
export class ActionRefusedError extends Error {
  /** Build the error from the HTTP status and the response text. */
  constructor(readonly status: number, readonly body: string) {
    super(`Action refused (${status}): ${body}`);
  }
}

/** POST a JSON body and return the parsed reply; throws ActionRefusedError on a non-2xx answer. */
export async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: deskHeaders({ "content-type": "application/json", accept: "application/json" }),
    body: JSON.stringify(body)
  });
  if (!response.ok) throw new ActionRefusedError(response.status, await response.text());
  return (await response.json()) as T;
}

/** GET a JSON document; throws ActionRefusedError on a non-2xx answer. */
export async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: deskHeaders({ accept: "application/json" }) });
  if (!response.ok) throw new ActionRefusedError(response.status, await response.text());
  return (await response.json()) as T;
}

/** The backend's own reason for a refusal ({"detail": {"message"}}), else the raw text. */
export function refusalMessage(error: unknown): string {
  if (!(error instanceof ActionRefusedError)) return error instanceof Error ? error.message : String(error);
  try {
    const detail = (JSON.parse(error.body) as { detail?: { message?: string; code?: string } | string }).detail;
    if (typeof detail === "string") return detail;
    return detail?.message ?? detail?.code ?? error.message;
  } catch {
    return error.message;
  }
}

/** Read the current snapshot once; throws when the backend is unreachable. */
export async function fetchSnapshot(): Promise<ConsoleSnapshot> {
  const response = await fetch(`${CONSOLE_API}/snapshot`, { headers: deskHeaders({ accept: "application/json" }) });
  if (!response.ok) throw new ActionRefusedError(response.status, await response.text());
  return (await response.json()) as ConsoleSnapshot;
}

/** Record an approve / reject on one queued approval (FR-83, G10). */
export function decideApproval(approvalId: string, approve: boolean, kind: ApprovalKind = "incident"): Promise<unknown> {
  const route = kind === "gateway" ? "gateway-approvals" : "approvals";
  return postJson(`${CONSOLE_API}/${route}/${encodeURIComponent(approvalId)}/decision`, { approve });
}

/** Move one ledger credential to a new state from its kill switch; rows without a credential id cannot be switched here (FR-81). */
export function applyKillSwitch(entry: KillSwitchEntry, state: CredentialState): Promise<KillSwitchEntry> {
  if (!entry.credential_id) return Promise.reject(new ActionRefusedError(400, `${entry.subject} cannot be switched from this console`));
  return postJson(`${CONSOLE_API}/kill-switches`, { credential_id: entry.credential_id, state });
}

/** Shape of a hazard alert from the district feed (rahatnet/intake/alert_models.py HazardAlert). */
export interface HazardAlert {
  alert_id: string;
  hazard: string;
  district: string;
  zone: string;
  reported_at: string;
  summary: string;
}

/** Raise a hazard alert, which opens an incident and queues the Collector's approval (FR-10, UC-01). */
export function raiseAlert(alert: HazardAlert): Promise<unknown> {
  return postJson(ALERTS_URL, alert);
}
