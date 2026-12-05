/* Entry point for every RahatNet app page: picks the app from <body data-app> and renders it.
   One bundle, one page per department, each with its own theme, accent and layout (W6).
   Used by: apps/<app>/index.html. Depends on: app_brands.ts, console_stream.ts, every app under src/apps. */
import { StrictMode, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import type { AppPageProps } from "./apps/app_props";
import { AuditorApp } from "./apps/auditor/auditor_app";
import { BoatcoopApp } from "./apps/boatcoop/boatcoop_app";
import { CampApp } from "./apps/camp/camp_app";
import { DemoApp } from "./apps/demo/demo_app";
import { DistrictApp } from "./apps/district/district_app";
import { LauncherApp } from "./apps/launcher/launcher_app";
import { NgoApp } from "./apps/ngo/ngo_app";
import { RescueApp } from "./apps/rescue/rescue_app";
import { APP_BRANDS, type AppKey } from "./shared/brand/app_brands";
import "./shared/brand/theme.css";
import { AppShell } from "./shared/components/app_shell";
import "./shared/components/console_components.css";
import { useConsoleSnapshot } from "./shared/data/console_stream";

const APP_PAGES: Record<AppKey, ComponentType<AppPageProps>> = {
  district: DistrictApp,
  camp: CampApp,
  rescue: RescueApp,
  boatcoop: BoatcoopApp,
  ngo: NgoApp,
  auditor: AuditorApp,
  demo: DemoApp
};

/** The department's page inside the shared frame, fed by the live snapshot. */
function ConnectedApp({ appKey }: { appKey: AppKey }) {
  const state = useConsoleSnapshot();
  const brand = APP_BRANDS[appKey];
  const Page = APP_PAGES[appKey];
  return (
    <AppShell brand={brand} state={state}>
      <Page
        brand={brand} snapshot={state.snapshot} connection={state.connection}
        live={state.connection === "live"} arrived={state.arrived}
      />
    </AppShell>
  );
}

/** Read the app key from the page; anything unknown shows the launcher. */
function pageApp(): AppKey | null {
  const key = document.body.dataset.app;
  return key && key in APP_BRANDS ? (key as AppKey) : null;
}

const appKey = pageApp();
const brand = appKey ? APP_BRANDS[appKey] : null;
document.documentElement.style.setProperty("--accent", brand?.accent ?? "#1d4f91");
document.documentElement.dataset.theme = brand?.theme ?? "light";
document.title = brand ? `${brand.product} · ${brand.orgName}` : "RahatNet";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(<StrictMode>{appKey ? <ConnectedApp appKey={appKey} /> : <LauncherApp />}</StrictMode>);
}
