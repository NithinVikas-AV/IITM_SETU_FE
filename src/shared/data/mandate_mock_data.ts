/* Starting contents of the mandate book: empty until the backend serves mandates and drafts (the mock data was removed).
   Also holds the T2 / T3 schema ids and the time helper the forms use.
   Used by: mandate_store.ts, mandates_view.tsx, mandate_store.test.ts. Depends on: mandate_types.ts. */
import type { MandateDraft, MandateRecord } from "./mandate_types";

export const T2_SCHEMA = "rn-c-star-incident-command-v1";
export const T3_SCHEMA = "rn-c-star-partner-accreditation-v1";
export const ISSUED_BY_ROLE = "District Collector / DDMA Chair";

/** An ISO time (whole seconds, UTC) `hours` from now; negative is in the past. */
export function hoursFromNow(hours: number): string {
  return new Date(Math.round((Date.now() + hours * 3_600_000) / 1000) * 1000).toISOString().replace(".000Z", "Z");
}

/** No mandates until the backend provides them. */
export function seedMandates(): MandateRecord[] {
  return [];
}

/** No drafts until the backend provides them. */
export function seedDrafts(): MandateDraft[] {
  return [];
}
