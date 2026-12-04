/* Demo Control: the presenter's app that steps the flood scenes and drives the scene bar in every open app window.
   Plays what the backend supports, opens the right org apps per scene, and holds the network operator's expel switch (FR-72, FR-92, AC-01…AC-12).
   Used by: main.tsx. Depends on: demo_scenes.ts, demo_scene_store.ts, scene_runner.ts, shared components. */
import { APP_BRANDS, ORG_APP_KEYS, appUrl, type AppKey } from "../../shared/brand/app_brands";
import { ConnectionChip } from "../../shared/components/app_shell";
import { DecisionFeed } from "../../shared/components/decision_feed";
import { Panel } from "../../shared/components/panel";
import { Badge } from "../../shared/components/status_badge";
import { SwitchRow } from "../../shared/components/switch_control";
import { useAction } from "../../shared/components/use_action";
import type { ConsoleSnapshot } from "../../shared/data/console_types";
import { useDemoScene } from "../../shared/data/demo_scene_store";
import { DEMO_SCENES, type DemoScene } from "../../shared/data/demo_scenes";
import { OPERATOR, newestFirst, switchesControlledBy } from "../../shared/data/party_filters";
import { isRunnable, runTrigger } from "../../shared/data/scene_runner";
import type { AppPageProps } from "../app_props";
import "./demo.css";

/** Open one org app in its own named window so several can sit side by side. */
function openApp(key: AppKey): void {
  window.open(appUrl(key), `rahatnet-${key}`, "noopener");
}

/** What the presenter can do for one scene. */
function SceneAction({ scene, snapshot, live }: { scene: DemoScene; snapshot: ConsoleSnapshot; live: boolean }) {
  const { busy, error, run } = useAction();
  const trigger = scene.trigger;
  if (trigger.kind === "waiting") return <Badge text={`Waits for ${trigger.on}`} tone="neutral" />;
  if (trigger.kind === "manual") return <span className="muted small">{trigger.instruction}</span>;
  return (
    <span className="row">
      <button className="btn primary" disabled={!live || busy || !isRunnable(trigger)} onClick={() => void run(() => runTrigger(trigger, snapshot))}>
        {live ? "▶ Play scene" : "Needs the live backend"}
      </button>
      {error && <span className="error-text">{error}</span>}
    </span>
  );
}

/** The scene list; clicking a scene moves every window's scene bar to it. */
function SceneList({ snapshot, live }: { snapshot: ConsoleSnapshot; live: boolean }) {
  const { index, goTo } = useDemoScene();
  return (
    <ol className="dc-scenes">
      {DEMO_SCENES.map((scene, position) => (
        <li key={scene.id} className={position === index ? "on" : ""} onClick={() => goTo(position)}>
          <div className="dc-scene-head"><span className="mono">{scene.id}</span><strong>{scene.title}</strong></div>
          <p>{scene.story}</p>
          {position === index && (
            <div className="row">
              {scene.watch.map((key) => <button key={key} className="btn" onClick={() => openApp(key)}>Open {APP_BRANDS[key].product}</button>)}
              <SceneAction scene={scene} snapshot={snapshot} live={live} />
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}

/** Demo mode toggle and the button that opens every org app. */
function StageControls() {
  const { enabled, setEnabled } = useDemoScene();
  return (
    <div className="dc-stage">
      <label className="dc-toggle">
        <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />
        Show the scene bar in every app
      </label>
      <button className="btn primary" onClick={() => ORG_APP_KEYS.forEach(openApp)}>Open all five apps</button>
    </div>
  );
}

/** The presenter's page. */
export function DemoApp({ brand, snapshot, connection, live, arrived }: AppPageProps) {
  const operatorSwitches = switchesControlledBy(OPERATOR, snapshot.kill_switches, snapshot.agents);
  return (
    <>
      <header className="dc-header">
        <h1>{brand.product}</h1><span className="muted">{brand.tagline}</span>
        <span className="spacer" /><ConnectionChip connection={connection} />
      </header>
      <main className="dc-main">
        <Panel title="Flood demo scenes" count={DEMO_SCENES.length}><SceneList snapshot={snapshot} live={live} /></Panel>
        <div className="dc-side">
          <Panel title="Stage"><StageControls /></Panel>
          <Panel title="Network operator" hint="Expelling an organisation makes every credential it issued fail the issuer-trusted check.">
            <div className="switch-list">{operatorSwitches.map((entry) => <SwitchRow key={entry.subject} entry={entry} live={live} />)}</div>
          </Panel>
          <Panel title="What the gateways decided" count={snapshot.requests.length}>
            <DecisionFeed entries={newestFirst(snapshot.requests)} emptyText="No requests yet. Play AC-01." options={{ arrived }} />
          </Panel>
        </div>
      </main>
    </>
  );
}
