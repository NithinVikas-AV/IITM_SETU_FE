/* MOCK: what the Collector sees in the demo flood: the approval queue, the authority in force, partners and recent receipts.
   Schema-shaped stand-ins until the backend serves GET /approvals, GET /mandates and GET /receipts; live rows replace them where they exist.
   Used by: district_app.tsx and the collector_* screens. Depends on: flood_story.ts, trust_checks.tsx. */
import type { TrustCheck } from "../../shared/components/trust_checks";
import { INCIDENT, LIMITS, formatInr } from "../../shared/data/flood_story";

export type QueueKind = "over-limit" | "over-cap" | "draft";

export interface QueueItem {
  id: string;
  title: string;
  from: string;
  ago: string;
  kind: QueueKind;
  flag: string;
  /** Right-hand figure on the overview, e.g. "₹1,20,000" or "900 kits". */
  figure?: string | undefined;
  facts: [string, string][];
  why: string;
  checks: TrustCheck[];
  approveLabel: string;
  noteTo: string;
}

const passCheck = (question: string, answer: string): TrustCheck => ({ question, answer, result: "pass" });

export const QUEUE: QueueItem[] = [
  {
    id: "REQ-0119", title: "6 boats for Zone-4 rescue", from: "Rescue Agent (AG-CMD)", ago: "4 min ago", kind: "over-limit",
    flag: `Above ${formatInr(LIMITS.approvalAboveInr)} limit`, figure: formatInr(120_000),
    facts: [
      ["What", "6 rescue boats"], ["Where", `${INCIDENT.zone} · ${INCIDENT.hazard}`], ["Incident", INCIDENT.id],
      ["Value", `${formatInr(120_000)} of ${formatInr(LIMITS.hardLimitInr)}`], ["Mandate valid until", "8 Dec, 06:12"], ["Handover by", "Boat Co-operative (AG-COOP)"]
    ],
    why: `${formatInr(120_000)} is above the ${formatInr(LIMITS.approvalAboveInr)} approval limit. Requests above ${formatInr(LIMITS.hardLimitInr)} are always denied.`,
    checks: [
      passCheck("Is it genuine?", "Mandate issued by the District Administration"), passCheck("Is it allowed?", "Inside Zone-4, flood, boats only"),
      passCheck("Is it still valid?", `Not revoked, expires in ${INCIDENT.hoursLeft} h`), passCheck("Is it available?", "6 boats free at the co-op")
    ],
    approveLabel: "Approve and release 6 boats", noteTo: "Rescue Force"
  },
  {
    id: "REQ-0121", title: "900 food kits for Hill School camp", from: "Relief Agent (AG-NGO)", ago: "11 min ago", kind: "over-cap",
    flag: "Above 3-day cap of 720", figure: "900 kits",
    facts: [
      ["What", "900 food kits"], ["Where", "Hill School camp · Zone-4"], ["Incident", INCIDENT.id],
      ["Camp headcount", "240 people (published by AG-CAMP)"], ["Cap", "720 kits = 240 × 3 days"], ["Handover by", "Boat Co-operative (AG-COOP)"]
    ],
    why: "900 kits is 180 more than three days for 240 people. The partner says more families are arriving tonight.",
    checks: [
      passCheck("Is it genuine?", "Accredited partner of the District"), { question: "Is it allowed?", answer: "Over the 3-day kit cap", result: "waiting", resultLabel: "Approval" },
      passCheck("Is it still valid?", "Accreditation valid for 84 days"), passCheck("Is it available?", "1,164 kits in lot A")
    ],
    approveLabel: "Approve 900 kits", noteTo: "Relief Partner"
  },
  {
    id: "DRAFT-07", title: "Incident command mandate: landslide, Zone-7", from: "Alert intake", ago: "19 min ago", kind: "draft",
    flag: "Draft needs your decision",
    facts: [
      ["What", "Incident command mandate"], ["Where", "Zone-7 · Landslide"], ["Incident", "INC-SLIDE-Z7"],
      ["Spend limit", formatInr(LIMITS.hardLimitInr)], ["Valid for", "48 hours"], ["Grant to", "Rescue Agent (AG-CMD)"]
    ],
    why: "A landslide alert came in for Zone-7. Nothing can be requested there until you sign this mandate.",
    checks: [
      passCheck("Is it genuine?", "Alert from the State Emergency Operations Centre"), passCheck("Is it allowed?", "Only the District can issue this"),
      passCheck("Is it still valid?", "Valid for 48 h, under the 72 h limit"), passCheck("Is it available?", "Rescue Agent is online")
    ],
    approveLabel: "Sign and issue mandate", noteTo: "Rescue Force"
  }
];

export interface Authority { agent: string; id: string; scope: string; state: "active" | "expiring" }

export const AUTHORITY: Authority[] = [
  { agent: "Rescue Agent", id: "AG-CMD", scope: "command Zone-4 · boats", state: "active" },
  { agent: "Camp Agent", id: "AG-CAMP", scope: "camp needs as counts", state: "active" },
  { agent: "Relief Agent", id: "AG-NGO", scope: "accredited partner", state: "active" },
  { agent: "Supply Agent", id: "AG-COOP", scope: "accredited partner", state: "expiring" }
];

export interface StoryReceipt { id: string; what: string; where: string; hash: string }

export const RECEIPTS: StoryReceipt[] = [
  { id: "rn-RCPT-0042", what: "3 boats handed to Rescue Force", where: "Zone-4 · 14:32", hash: "9f3a…c21" },
  { id: "rn-RCPT-0041", what: "400 food kits to Hill School camp", where: "Zone-4 · 13:05", hash: "71be…0d4" },
  { id: "rn-RCPT-0040", what: "2 earth-movers to Ward 12", where: "Zone-4 · 11:48", hash: "c08d…9ae" }
];

export interface Partner { name: string; org: string; role: string; until: string; state: "active" | "expiring" }

export const PARTNERS: Partner[] = [
  { name: "Rescue Force", org: "ORG-RF", role: "Incident command, Zone-4", until: "8 Dec", state: "active" },
  { name: "Relief camp office", org: "ORG-DA", role: "Camp counts (no names)", until: "8 Dec", state: "active" },
  { name: "Relief Partner NGO", org: "ORG-NGO", role: "Food kits and field reports", until: "27 Feb", state: "active" },
  { name: "Boat Co-operative", org: "ORG-BC", role: "Boats, kits and earth-movers", until: "Today 17:40", state: "expiring" }
];
