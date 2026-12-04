/* Runs one demo scene's trigger against the live backend.
   Raises the flood alert or flips a kill switch; manual and waiting scenes do nothing here (FR-92).
   Used by: demo_app.tsx, scene_bar.tsx. Depends on: console_api.ts, demo_scenes.ts. */
import { applyKillSwitch, raiseAlert } from "./console_api";
import type { ConsoleSnapshot } from "./console_types";
import type { SceneTrigger } from "./demo_scenes";

/** True when the app itself can play this scene's trigger. */
export function isRunnable(trigger: SceneTrigger): boolean {
  return trigger.kind === "alert" || trigger.kind === "switch";
}

/** Play a scene's trigger; throws when the switch it needs is missing or the backend refuses. */
export async function runTrigger(trigger: SceneTrigger, snapshot: ConsoleSnapshot): Promise<void> {
  if (trigger.kind === "alert") {
    await raiseAlert(trigger.alert);
  } else if (trigger.kind === "switch") {
    const entry = snapshot.kill_switches.find(
      (item) => item.subject === trigger.subject && item.credential.startsWith(trigger.credentialPrefix)
    );
    if (!entry) throw new Error(`No kill switch for ${trigger.subject} ${trigger.credentialPrefix}`);
    await applyKillSwitch(entry, trigger.state);
  }
}
