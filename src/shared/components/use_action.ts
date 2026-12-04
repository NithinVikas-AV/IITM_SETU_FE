/* Runs one console action and tracks its busy and error state for the button that started it.
   Keeps action buttons honest: disabled while sending, error shown inline (FR-81, FR-83).
   Used by: approval_cards.tsx, switch_control.tsx, scene_bar.tsx, demo app. Depends on: nothing. */
import { useCallback, useState } from "react";

export interface ActionState {
  busy: boolean;
  error: string | null;
  run: (action: () => Promise<unknown>) => Promise<void>;
}

/** Wrap an async action: busy while it runs, its error message kept until the next run. */
export function useAction(): ActionState {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : String(failure));
    } finally {
      setBusy(false);
    }
  }, []);

  return { busy, error, run };
}
