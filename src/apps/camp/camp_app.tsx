/* Camp Desk: the relief camp office's app (AG-CAMP, Hill School camp), in the shared org frame.
   Today, the on-site register, publishing counts and raising zone signals; the register stays here and only counts are shared (BR-05, BR-08, BR-11).
   Used by: main.tsx. Depends on: org_shell.tsx, ui_kit.tsx, flood_story.ts, camp_story.ts and the camp_* screens. */
import { useState, type ReactNode } from "react";
import { OrgShell, type NavItem } from "../../shared/components/org_shell";
import { Pill } from "../../shared/components/ui_kit";
import { INCIDENT, mandateLeft } from "../../shared/data/flood_story";
import type { AppPageProps } from "../app_props";
import { CampPublish } from "./camp_publish";
import { CampRecords } from "./camp_records";
import { CampRegister } from "./camp_register";
import { CampSignal } from "./camp_signal";
import { baseCounts, RECENT_SIGNALS, REGISTER, type CampCounts, type Household, type SentSignal } from "./camp_story";
import { CampToday } from "./camp_today";
import "./camp.css";

type Page = "today" | "register" | "publish" | "signals" | "records";
const TITLES: Record<Page, string> = { today: "Camp today", register: "Household register", publish: "Publish counts", signals: "Zone signals", records: "Records" };
const NAV: NavItem<Page>[] = [
  { key: "today", label: "Today", icon: "home" }, { key: "register", label: "Register", icon: "users" },
  { key: "publish", label: "Publish counts", icon: "send" }, { key: "signals", label: "Zone signals", icon: "radio" }, { key: "records", label: "Records", icon: "file" }
];

/** The base counts plus every household added in this session. */
function withAdded(base: CampCounts, added: Household[]): CampCounts {
  const sum = (pick: (entry: Household) => number) => added.reduce((total, entry) => total + pick(entry), 0);
  return {
    people: base.people + sum((entry) => entry.members), households: base.households + added.length,
    under5: base.under5 + sum((entry) => entry.under5), over60: base.over60 + sum((entry) => entry.over60), medical: base.medical + sum((entry) => entry.medical)
  };
}

/** The camp in-charge's app: shell, page switching, added households, the publish and sent signals. */
export function CampApp({ snapshot, live }: AppPageProps) {
  const [page, setPage] = useState<Page>("today");
  const [added, setAdded] = useState<Household[]>([]);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [signals, setSignals] = useState<SentSignal[]>(RECENT_SIGNALS);
  const counts = withAdded(baseCounts(live, snapshot.camp_needs), added);
  const addHousehold = (entry: Household) => { setAdded((all) => [entry, ...all]); setPublishedAt(null); };
  const body: Record<Page, () => ReactNode> = {
    today: () => <CampToday counts={counts} publishedAt={publishedAt} signal={signals[0]} onPublish={() => setPage("publish")} />,
    register: () => <CampRegister households={[...added, ...REGISTER]} counts={counts} onAdd={addHousehold} onPublish={() => setPage("publish")} />,
    publish: () => <CampPublish counts={counts} publishedAt={publishedAt} onPublish={() => setPublishedAt("14:32")} onDone={() => setPage("today")} />,
    signals: () => <CampSignal people={counts.people} signals={signals} onSend={(signal) => setSignals((all) => [signal, ...all])} onCancel={() => setPage("today")} />,
    records: () => <CampRecords publishedAt={publishedAt} signals={signals} />
  };
  return (
    <OrgShell<Page>
      brandName="Camp Desk" orgLine={`Hill School camp · ${INCIDENT.zone}`} brandIcon="home"
      nav={NAV} active={page} onNavigate={setPage}
      operator="Camp in-charge" operatorId="AG-CAMP · CAMP-HS-04" title={TITLES[page]} context={INCIDENT.context}
      status={<Pill tone="ok" label={`Mandate active · ${mandateLeft()}`} />}
    >
      {body[page]()}
    </OrgShell>
  );
}
