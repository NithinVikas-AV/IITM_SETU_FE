/* Filters that give each org app only its own slice of the shared snapshot.
   Matches org / agent ids inside the snapshot's display strings (FR-80, BR-08: no other org's data).
   Used by: org apps. Depends on: app_brands.ts, console_types.ts. */
import type { AppBrand } from "../brand/app_brands";
import type { ConsoleAgent, KillSwitchEntry, ReceiptEntry, RequestFeedEntry, TrustTriangle } from "./console_types";
import labels from "./plain_labels.json";
import { credentialCode } from "./plain_language";

const SWITCH_CONTROLLER: Record<string, string> = labels.switch_controller;
/** Who pulls the network-level switch (expel an issuer); not one of the four organisations (SRS §5.4). */
export const OPERATOR = "operator";

/** True when any party id appears as a whole token in the text, e.g. "AG-CMD · ORG-FR". */
export function mentionsParty(text: string, parties: string[]): boolean {
  const tokens = new Set(text.split(/[^A-Za-z0-9-]+/).filter(Boolean));
  return parties.some((party) => tokens.has(party));
}

/** Requests the app sent or received, plus those on tools it oversees. */
export function requestsFor(brand: AppBrand, requests: RequestFeedEntry[]): RequestFeedEntry[] {
  const parties = brand.parties;
  if (parties === null) return requests;
  return requests.filter(
    (entry) =>
      brand.tools.includes(entry.tool) ||
      mentionsParty(entry.requester, parties) ||
      mentionsParty(entry.counterparty, parties)
  );
}

/** Credentials the app's org issues, holds or verifies (FR-85). */
export function trianglesFor(brand: AppBrand, triangles: TrustTriangle[]): TrustTriangle[] {
  const parties = brand.parties;
  if (parties === null) return triangles;
  return triangles.filter((item) => mentionsParty(`${item.issuer} ${item.holder} ${item.verifier}`, parties));
}

/** Kill switches that concern the app's org or agents. */
export function switchesFor(brand: AppBrand, switches: KillSwitchEntry[]): KillSwitchEntry[] {
  const parties = brand.parties;
  if (parties === null) return switches;
  return switches.filter((entry) => mentionsParty(`${entry.subject} ${entry.credential}`, parties));
}

/** The org that may pull a switch: the holder's own org for its agents' mandates, else the issuer from config (FR-70..FR-72). */
export function switchController(entry: KillSwitchEntry, agents: ConsoleAgent[]): string {
  const rule = SWITCH_CONTROLLER[credentialCode(entry.credential)] ?? OPERATOR;
  if (rule !== "holder_org") return rule;
  return agents.find((agent) => agent.agent_id === entry.subject)?.org_id ?? entry.subject;
}

/** Switches this org may pull itself (or the operator's, with OPERATOR). */
export function switchesControlledBy(orgId: string, switches: KillSwitchEntry[], agents: ConsoleAgent[]): KillSwitchEntry[] {
  return switches.filter((entry) => switchController(entry, agents) === orgId);
}

/** Receipts for the given assets (an org's own boats or kit lots). */
export function receiptsForAssets(receipts: ReceiptEntry[], assetIds: string[]): ReceiptEntry[] {
  const owned = new Set(assetIds);
  return receipts.filter((receipt) => owned.has(receipt.lot_id));
}

/** Newest first, so the latest decision is always at the top of a feed. */
export function newestFirst<T extends { at: string }>(items: T[]): T[] {
  return [...items].sort((left, right) => right.at.localeCompare(left.at));
}
