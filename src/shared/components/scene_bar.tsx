/* Demo scene bar pinned to the bottom of every app while demo mode is on.
   Shows the current flood scene, whether to look at this app, and steps or plays scenes in every window at once (FR-92, AC-01…AC-12).
   Used by: app_shell.tsx. Depends on: demo_scene_store.ts, demo_scenes.ts, scene_runner.ts, app_brands.ts. */
import { APP_BRANDS, type AppKey } from "../brand/app_brands";
import type { ConsoleSnapshot } from "../data/console_types";
import { useDemoScene } from "../data/demo_scene_store";
import { DEMO_SCENES } from "../data/demo_scenes";
import { isRunnable, runTrigger } from "../data/scene_runner";
import { useAction } from "./use_action";

interface SceneBarProps { appKey: AppKey; snapshot: ConsoleSnapshot; live: boolean }

/** The bar; renders nothing unless Demo Control switched demo mode on. */
export function SceneBar({ appKey, snapshot, live }: SceneBarProps) {
  const { index, enabled, goTo } = useDemoScene();
  const { busy, error, run } = useAction();
  const scene = DEMO_SCENES[index];
  if (!enabled || !scene) return null;
  const watchHere = scene.watch.includes(appKey);
  const watchList = scene.watch.map((key) => APP_BRANDS[key].product).join(" · ");
  return (
    <aside className={`scene-bar${watchHere ? " watch-here" : ""}`} aria-label="Demo scene">
      <span className="scene-step mono">{index + 1}/{DEMO_SCENES.length}</span>
      <div className="scene-text">
        <strong><span className="mono">{scene.id}</span> {scene.title}</strong>
        <span>{scene.story}</span>
      </div>
      <span className="scene-watch">{watchHere ? "👀 Watch this app" : `Watch: ${watchList}`}</span>
      {isRunnable(scene.trigger) && (
        <button className="btn primary" disabled={!live || busy} onClick={() => void run(() => runTrigger(scene.trigger, snapshot))}>
          ▶ Play
        </button>
      )}
      <button className="btn" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Previous scene">◀</button>
      <button className="btn" onClick={() => goTo(index + 1)} disabled={index === DEMO_SCENES.length - 1} aria-label="Next scene">▶</button>
      {error && <span className="error-text">{error}</span>}
    </aside>
  );
}
