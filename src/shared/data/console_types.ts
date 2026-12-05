/* Typed shapes of the RahatNet console snapshot, mirrored from Python.
   Matches rahatnet/console/console_models.py ConsoleSnapshot field for field (FR-80..FR-85).
   Used by: every org app and shared component. Depends on: nothing. */

export type DecisionOutcome = "allow" | "deny" | "needs_approval";
export type CredentialState = "active" | "paused" | "revoked";
export type KillSwitchLevel = "pause" | "retire" | "withdraw" | "expel";
export type HashStatus = "verified" | "mismatch" | "pending_gateway";
export type ApprovalStatus = "pending" | "approved" | "rejected";
/** An incident mandate draft, or a request parked at a gateway for a human (G10). */
export type ApprovalKind = "incident" | "gateway";

export interface ConsoleOrg { org_id: string; name: string; org_type: string; endpoint: string }

export interface ConsoleAgent {
  agent_id: string;
  org_id: string;
  role: string;
  did_label: string;
  status: CredentialState;
}

export interface CheckResult { step: string; name: string; pass: boolean; detail: string | null }

export interface RequestFeedEntry {
  request_id: string;
  at: string;
  requester: string;
  tool: string;
  counterparty: string;
  decision: DecisionOutcome;
  reason: string;
  explanation?: string | null;
  checks: CheckResult[];
  receipt_id: string | null;
}

export interface ApprovalEntry {
  approval_id: string;
  incident_id: string;
  summary: string;
  status: ApprovalStatus;
  approver_org: string;
  kind?: ApprovalKind;
}

export interface ReceiptEntry {
  receipt_id: string;
  at: string;
  camp_id: string;
  lot_id: string;
  quantity: number;
  terms_hash: string | null;
  hash_status: HashStatus;
}

export interface TrustTriangle {
  credential: string;
  schema_id: string;
  issuer: string;
  holder: string;
  verifier: string;
  status: CredentialState;
  note: string | null;
}

export interface KillSwitchEntry {
  subject: string;
  credential: string;
  level: KillSwitchLevel;
  status: CredentialState;
  /** The ledger credential the switch acts on; null for a row shown but not switchable here. */
  credential_id?: string | null;
  issuer_org?: string | null;
  enabled?: boolean;
}

export interface FleetView {
  asset_id: string;
  resource_category: string;
  capacity: number;
  home_zone: string;
  holder: string | null;
}

export interface StockView { asset_id: string; resource_category: string; quantity: number; committed_to: string | null }

export interface CampNeedsCounts {
  camp_id: string;
  incident_id: string;
  headcount: number;
  infants: number;
  elderly: number;
  medical_needs_count: number;
  dietary_veg_count: number;
  dietary_nonveg_count: number;
}

export interface ConsoleSnapshot {
  generated_at: string;
  source: "predefined" | "live";
  orgs: ConsoleOrg[];
  agents: ConsoleAgent[];
  requests: RequestFeedEntry[];
  approvals: ApprovalEntry[];
  receipts: ReceiptEntry[];
  triangles: TrustTriangle[];
  kill_switches: KillSwitchEntry[];
  fleet: FleetView[];
  stock: StockView[];
  camp_needs: CampNeedsCounts[];
}
