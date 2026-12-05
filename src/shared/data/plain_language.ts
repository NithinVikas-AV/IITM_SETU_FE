/* Turns the snapshot's internal ids and codes into words an official can read.
   Party, tool, credential, asset, incident and reason labels come from plain_labels.json, never hard-coded (NFR-06, FR-91).
   Used by: every org app and shared component. Depends on: plain_labels.json, console_types.ts. */
import type { CredentialState, DecisionOutcome } from "./console_types";
import labels from "./plain_labels.json";

export interface PartyLabel {
  /** Organisation name, e.g. "Rescue Force". */
  name: string;
  /** Who inside it, e.g. "Incident Commander's agent". */
  role: string;
  /** The raw ids, shown small for engineers. */
  ids: string;
  /** True for senders no organisation vouches for (attackers in the demo). */
  unknown: boolean;
}

type PartyEntry = { name: string; role: string };
const PARTIES: Record<string, PartyEntry> = labels.parties;
const TOOLS: Record<string, string> = labels.tools;
const CREDENTIALS: Record<string, { name: string; about: string }> = labels.credentials;
const HAZARDS: Record<string, string> = labels.hazards;
const REASONS: Record<string, string> = labels.reasons;
const CATEGORIES: Record<string, string> = labels.resource_categories;
const SWITCH_ACTIONS: Record<string, string> = labels.switch_actions;
const CAMPS: Record<string, string> = labels.camps;

/** Split a display string such as "AG-CMD · ORG-FR" into its id-like tokens. */
export function idTokens(text: string): string[] {
  return text.split(/[^A-Za-z0-9-]+/).filter(Boolean);
}

/** Find the most specific known party in a string: an agent beats its organisation. */
function knownParty(text: string): PartyEntry | null {
  const known = idTokens(text).filter((token) => token in PARTIES);
  const agent = known.find((token) => token.startsWith("AG-"));
  const pick = agent ?? known[0];
  return pick ? (PARTIES[pick] ?? null) : null;
}

/** Readable name and role for a requester or counterparty string. */
export function partyLabel(text: string): PartyLabel {
  const unknown = labels.unknown_party;
  if (idTokens(text).some((token) => unknown.prefixes.some((prefix) => token.startsWith(prefix)))) {
    return { name: unknown.name, role: unknown.role, ids: text, unknown: true };
  }
  const party = knownParty(text);
  return party ? { ...party, ids: text, unknown: false } : { name: text, role: "", ids: text, unknown: false };
}

/** Replace every known id inside free text with its short name, e.g. "ORG-BC gateway" → "Boat Co-operative gateway". */
export function humanizeIds(text: string): string {
  return text.replace(/\b(?:ORG|AG)-[A-Z0-9]+\b/g, (id) => {
    const party = PARTIES[id];
    if (!party) return id;
    return id.startsWith("AG-") ? party.role : party.name;
  });
}

/** Plain name of a gateway tool. */
export function toolLabel(tool: string): string {
  return TOOLS[tool] ?? sentenceCase(tool.replaceAll("_", " "));
}

/** First letter upper-case, the rest unchanged. */
export function sentenceCase(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** The credential code at the start of a string, e.g. "T3 ReliefPartnerAccreditation (ORG-NGO)" → "T3". */
export function credentialCode(text: string): string {
  return /^T\d+/.exec(text)?.[0] ?? text;
}

/** Plain name and one-line meaning of a credential code or label. */
export function credentialLabel(text: string): { name: string; about: string } {
  return CREDENTIALS[credentialCode(text)] ?? { name: text, about: "" };
}

/** Friendly asset name: "rn-BOAT-01" → "Boat 01". */
export function assetLabel(assetId: string): string {
  const match = Object.entries(labels.assets).find(([prefix]) => assetId.startsWith(prefix));
  return match ? `${match[1]}${assetId.slice(match[0].length)}` : assetId;
}

/** Plain resource category: "earth_mover" → "Earth-movers". */
export function categoryLabel(category: string): string {
  return CATEGORIES[category] ?? sentenceCase(category.replaceAll("_", " "));
}

/** Place name of a relief camp ("Velachery" for VLC-03), or an empty string when unknown. */
export function campPlace(campId: string): string {
  return CAMPS[campId] ?? "";
}

/** Readable incident: "INC-FLOOD-Z4" → "Flood · Zone 4"; anything else is returned unchanged. */
export function incidentLabel(incidentId: string): string {
  const match = /^INC-([A-Z]+)-Z(\d+)$/.exec(incidentId);
  if (!match) return incidentId.replace(/^Zone-(\d+)$/, "Zone $1").replace(/^([A-Z]{2,4}-\d{2,})$/, "Camp $1");
  return `${HAZARDS[match[1] ?? ""] ?? match[1]} · Zone ${match[2]}`;
}

/** Indian-style rupee amount: 1000000 → "₹10 L", 25000 → "₹25,000", 30000000 → "₹3 Cr". */
export function formatInr(amount: number): string {
  if (amount >= 1e7) return `₹${trimZero(amount / 1e7)} Cr`;
  if (amount >= 1e5) return `₹${trimZero(amount / 1e5)} L`;
  return `₹${amount.toLocaleString("en-IN")}`;
}

/** Up to two decimals without trailing zeros. */
function trimZero(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/** First rupee amount written as "<digits> INR" in a summary, if any. */
export function amountInSummary(summary: string): number | null {
  const match = /(\d{4,})\s*INR/.exec(summary);
  return match ? Number(match[1]) : null;
}

/** Make a backend summary readable: incident ids, zones, rupee amounts and party ids in words. */
export function humanizeSummary(text: string): string {
  return humanizeIds(text)
    .replace(/\bINC-[A-Z]+-Z\d+\b/g, (id) => incidentLabel(id))
    .replace(/\bZone-(\d+)\b/g, "Zone $1")
    .replace(/(\d{4,})\s*INR/g, (_match, digits: string) => formatInr(Number(digits)))
    .replace(/\bmax\b/g, "up to");
}

/** A sentence for a reason code when the backend sent no explanation. */
export function reasonSentence(reason: string, explanation?: string | null): string {
  if (explanation) return explanation;
  const head = reason.split(":")[0] ?? reason;
  return REASONS[head] ?? reason;
}

export const DECISION_WORD: Record<DecisionOutcome, string> = {
  allow: "Allowed",
  deny: "Blocked",
  needs_approval: "Awaiting approval"
};

export const DECISION_ICON: Record<DecisionOutcome, string> = { allow: "✓", deny: "✕", needs_approval: "⏸" };

export const STATE_WORD: Record<CredentialState, string> = { active: "Active", paused: "Paused", revoked: "Revoked" };

/** Verb on a kill-switch button, e.g. "withdraw" → "Withdraw". */
export function switchActionLabel(level: string): string {
  return SWITCH_ACTIONS[level] ?? sentenceCase(level);
}
