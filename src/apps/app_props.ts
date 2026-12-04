/* Props every org app page receives from main.tsx.
   One shape so each app is a pure view of the shared snapshot, drawn in its department's own layout (W6).
   Used by: every app under src/apps. Depends on: app_brands.ts, console_types.ts, console_stream.ts. */
import type { AppBrand } from "../shared/brand/app_brands";
import type { Connection } from "../shared/data/console_stream";
import type { ConsoleSnapshot } from "../shared/data/console_types";

export interface AppPageProps {
  brand: AppBrand;
  snapshot: ConsoleSnapshot;
  connection: Connection;
  /** True when connected to the live API; actions are offered only then. */
  live: boolean;
  /** Request ids that arrived while the page was open (they flash once). */
  arrived: string[];
}
