/* The current demo scene and whether demo mode is on, shared by every open app window.
   Kept in localStorage so the scene bar in each org app follows Demo Control without a backend (FR-92).
   Used by: demo_app.tsx, scene_bar.tsx. Depends on: demo_scenes.ts. */
import { useCallback, useSyncExternalStore } from "react";
import { DEMO_SCENES } from "./demo_scenes";

const SCENE_KEY = "rahatnet-demo-scene";
const MODE_KEY = "rahatnet-demo-mode";
// 'storage' only fires in other windows; this event tells the window that wrote the change.
const LOCAL_EVENT = "rahatnet-demo-store";

/** Re-render on a change from this window or any other window of the same site. */
function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(LOCAL_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(LOCAL_EVENT, onChange);
  };
}

/** Save one value and tell this window's listeners. */
function save(key: string, value: string): void {
  window.localStorage.setItem(key, value);
  window.dispatchEvent(new Event(LOCAL_EVENT));
}

/** Clamp a stored scene number into the list. */
function sceneIndex(raw: string | null): number {
  const value = Number(raw ?? 0);
  return Number.isInteger(value) ? Math.min(Math.max(value, 0), DEMO_SCENES.length - 1) : 0;
}

export interface DemoSceneStore {
  index: number;
  enabled: boolean;
  goTo: (index: number) => void;
  setEnabled: (enabled: boolean) => void;
}

/** The shared scene position and demo-mode switch. */
export function useDemoScene(): DemoSceneStore {
  const rawIndex = useSyncExternalStore(subscribe, () => window.localStorage.getItem(SCENE_KEY));
  const rawMode = useSyncExternalStore(subscribe, () => window.localStorage.getItem(MODE_KEY));
  const goTo = useCallback((index: number) => save(SCENE_KEY, String(sceneIndex(String(index)))), []);
  const setEnabled = useCallback((enabled: boolean) => save(MODE_KEY, enabled ? "on" : "off"), []);
  return { index: sceneIndex(rawIndex), enabled: rawMode === "on", goTo, setEnabled };
}
