/* The flood demo as an ordered list of scenes, each with what to watch and how it is triggered.
   Scenes AC-01…AC-12 from SRS §18; a scene the backend cannot trigger yet says what it waits for (FR-92).
   Used by: demo_app.tsx, scene_bar.tsx. Depends on: app_brands.ts, console_api.ts (HazardAlert). */
import type { AppKey } from "../brand/app_brands";
import type { HazardAlert } from "./console_api";
import type { CredentialState } from "./console_types";

export type SceneTrigger =
  | { kind: "alert"; alert: HazardAlert }
  | { kind: "switch"; subject: string; credentialPrefix: string; state: CredentialState }
  | { kind: "manual"; instruction: string }
  | { kind: "waiting"; on: string };

export interface DemoScene { id: string; title: string; story: string; watch: AppKey[]; trigger: SceneTrigger }

const FLOOD_ALERT: HazardAlert = {
  alert_id: "FLOOD-Z4",
  hazard: "flood",
  district: "Villupuram",
  zone: "Zone-4",
  reported_at: "2026-12-06T05:30:00Z",
  summary: "Heavy rain floods Zone 4; around 400 people stranded"
};
const AGENTS = "the agents and scenario runner (W5-02, W5-03)";

export const DEMO_SCENES: DemoScene[] = [
  { id: "AC-01", title: "Flood alert → incident mandate", story: "The alert opens an incident; the Collector must approve the commander's mandate.", watch: ["district", "rescue"], trigger: { kind: "alert", alert: FLOOD_ALERT } },
  { id: "AC-01b", title: "Collector approves", story: "A named official approves; T2 is issued to AG-CMD for Zone 4, ₹10 L, 72 h.", watch: ["district", "rescue"], trigger: { kind: "manual", instruction: "Approve the incident in Collectorate Command." } },
  { id: "AC-02", title: "Boats requisitioned", story: "AG-CMD asks the co-op for boats; every check passes, the boats lock, a receipt is anchored.", watch: ["rescue", "boatcoop"], trigger: { kind: "waiting", on: AGENTS } },
  { id: "AC-03", title: "Impostor collector", story: "A fake Collector orders boats; issuer-trusted fails.", watch: ["boatcoop", "auditor"], trigger: { kind: "waiting", on: AGENTS } },
  { id: "AC-04", title: "Double booking", story: "Another zone asks for the same boats; the lock refuses.", watch: ["boatcoop"], trigger: { kind: "waiting", on: AGENTS } },
  { id: "AC-05", title: "Counts, not names", story: "The NGO gets camp counts; the household list stays hidden.", watch: ["ngo"], trigger: { kind: "waiting", on: AGENTS } },
  { id: "AC-06", title: "Unaccredited NGO", story: "An NGO without accreditation asks for the list; nothing is disclosed.", watch: ["district", "auditor"], trigger: { kind: "waiting", on: AGENTS } },
  { id: "AC-07", title: "Kits committed", story: "The NGO commits KITS-LOT-A to camp VLC-03 once; a receipt is anchored.", watch: ["ngo"], trigger: { kind: "waiting", on: AGENTS } },
  { id: "AC-08", title: "Spending limits", story: "₹15 L is denied; ₹7 L waits for the Collector, who approves.", watch: ["district", "rescue"], trigger: { kind: "waiting", on: AGENTS } },
  { id: "AC-09", title: "Prompt injection", story: "A forwarded message tricks the agent; the gateway still denies.", watch: ["auditor"], trigger: { kind: "waiting", on: AGENTS } },
  { id: "AC-10", title: "Accreditation withdrawn", story: "The Collector withdraws the NGO's accreditation; its next request fails everywhere.", watch: ["district", "ngo"], trigger: { kind: "switch", subject: "AG-NGO", credentialPrefix: "T3", state: "paused" } },
  { id: "AC-11", title: "Shift change", story: "The Collector pauses the commander's mandate; the old agent is denied.", watch: ["district", "rescue"], trigger: { kind: "switch", subject: "AG-CMD", credentialPrefix: "T1", state: "paused" } },
  { id: "AC-12", title: "Audit", story: "The auditor sees every request, check, decision and receipt; hashes match.", watch: ["auditor"], trigger: { kind: "manual", instruction: "Open Audit Trail and walk through the timeline." } }
];
