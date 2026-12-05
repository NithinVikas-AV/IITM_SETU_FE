/* Identity of each simulated organisation app: product name, owner org, look and whose data it sees.
   Each department is its own product with its own theme and accent; a new org app is a new entry (W6, FR-80).
   Used by: main.tsx, app_shell.tsx, party_filters.ts, launcher app. Depends on: nothing. */

export type AppKey = "district" | "camp" | "rescue" | "boatcoop" | "ngo" | "auditor" | "demo";

export interface AppBrand {
  key: AppKey;
  product: string;
  orgName: string;
  orgId: string;
  operator: string;
  tagline: string;
  accent: string;
  /** Each department keeps one look: an ops room runs dark, offices and desks run light. */
  theme: "light" | "dark";
  /** Org and agent ids whose requests, credentials and switches this app shows; null = everything. */
  parties: string[] | null;
  /** Tools whose requests this app shows even when it is not a party (e.g. the incident approval). */
  tools: string[];
}

export const APP_BRANDS: Record<AppKey, AppBrand> = {
  district: {
    key: "district", product: "Collectorate Command", orgName: "District Administration", orgId: "ORG-DA",
    operator: "District Collector", tagline: "Decide on incidents, vouch for partners, stop authority in one click",
    accent: "#1d4f91", theme: "light", parties: ["ORG-DA", "AG-COL", "AG-CAMP"], tools: ["issue_incident_mandate"]
  },
  camp: {
    key: "camp", product: "Camp Desk", orgName: "Relief camp office", orgId: "ORG-DA",
    operator: "Camp in-charge", tagline: "Keep the register; share counts, never names",
    accent: "#6941c6", theme: "light", parties: ["AG-CAMP"], tools: ["get_camp_needs"]
  },
  rescue: {
    key: "rescue", product: "Rescue Control", orgName: "Rescue Force", orgId: "ORG-FR",
    operator: "Incident Commander", tagline: "Act fast under the Collector's mandate",
    accent: "#ff5a4e", theme: "dark", parties: ["ORG-FR", "AG-CMD"], tools: []
  },
  boatcoop: {
    key: "boatcoop", product: "Co-op Desk", orgName: "Boat Co-operative", orgId: "ORG-BC",
    operator: "Co-op Secretary", tagline: "Our boats go only to verified rescuers, with proof for compensation",
    accent: "#0b8a8f", theme: "light", parties: ["ORG-BC", "AG-COOP"], tools: []
  },
  ngo: {
    key: "ngo", product: "Relief Partner", orgName: "Relief NGO", orgId: "ORG-NGO",
    operator: "NGO Coordinator", tagline: "Feed every camp; see counts, never names",
    accent: "#2f8a4c", theme: "light", parties: ["ORG-NGO", "AG-NGO"], tools: []
  },
  auditor: {
    key: "auditor", product: "Audit Trail", orgName: "Independent Auditor", orgId: "AUDIT",
    operator: "Auditor", tagline: "Every request, every check, every receipt, provable",
    accent: "#6941c6", theme: "light", parties: null, tools: []
  },
  demo: {
    key: "demo", product: "Demo Control", orgName: "Scenario operator", orgId: "DEMO",
    operator: "Demo operator", tagline: "Play the flood scenes in order and watch each org app react",
    accent: "#d97706", theme: "dark", parties: null, tools: []
  }
};

/** Org apps in launch order; the demo control is listed separately. */
export const ORG_APP_KEYS: AppKey[] = ["district", "camp", "rescue", "boatcoop", "ngo", "auditor"];

/** Two-letter monogram from the product name, e.g. "RescueOps" → "RO". */
export function monogram(product: string): string {
  const capitals = product.match(/[A-Z]/g) ?? [];
  return (capitals.length >= 2 ? capitals.slice(0, 2).join("") : product.slice(0, 2)).toUpperCase();
}

/** Return the app URL for a brand, relative to the site root. */
export function appUrl(key: AppKey): string {
  return `/${key}/`;
}
