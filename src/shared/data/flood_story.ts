/* MOCK: the shared facts of the demo flood every redesigned app tells the same way (incident, limits, the Hill School camp).
   Schema-shaped stand-ins until the backend serves them; live snapshot data replaces them where it exists (see liveOr).
   Used by: every redesigned org app. Depends on: nothing. */

export const INCIDENT = {
  id: "INC-FLOOD-Z4",
  hazard: "Flood",
  zone: "Zone-4",
  context: "INC-FLOOD-Z4 · Flood · Zone-4",
  /** Mandates last at most 72 h and must be extended on purpose (BR-10). */
  validHours: 72,
  hoursLeft: 61
} as const;

export const LIMITS = {
  /** Above this a person must approve (BR-03). */
  approvalAboveInr: 50_000,
  /** Above this the request is always denied (BR-04). */
  hardLimitInr: 500_000,
  /** Food kits are capped at headcount × this many days unless approved (BR-07). */
  kitDays: 3
} as const;

/** Rupees with Indian digit grouping, e.g. 120000 → "₹1,20,000". */
export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

/** A count with Indian digit grouping, e.g. 1450 → "1,450". */
export function formatCount(value: number): string {
  return value.toLocaleString("en-IN");
}

/** The kit cap for a camp: headcount × the allowed days (BR-07). */
export function kitCap(headcount: number): number {
  return headcount * LIMITS.kitDays;
}

/** "61 h left" for the mandate pill. */
export function mandateLeft(hours: number = INCIDENT.hoursLeft): string {
  return `${hours} h left`;
}

/** Live rows when the backend is connected and has some, otherwise the story's rows. */
export function liveOr<T>(live: boolean, liveRows: T[], storyRows: T[]): T[] {
  return live && liveRows.length > 0 ? liveRows : storyRows;
}
