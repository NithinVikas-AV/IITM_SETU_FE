/* A row of tabs that keeps a page to one section at a time.
   Lets a department show its secondary views without stacking every panel at once (NFR-06).
   Used by: district and auditor apps. Depends on: theme.css (.tabs, .tab). */
import { useState, type ReactNode } from "react";

export interface TabSpec { key: string; label: string; count?: number; render: () => ReactNode }

/** Tabs plus the selected tab's content; the first tab opens by default. */
export function TabBar({ tabs, label }: { tabs: TabSpec[]; label: string }) {
  const [selected, setSelected] = useState(tabs[0]?.key ?? "");
  const current = tabs.find((tab) => tab.key === selected) ?? tabs[0];
  return (
    <div className="tab-block">
      <div className="tabs" role="tablist" aria-label={label}>
        {tabs.map((tab) => (
          <button key={tab.key} role="tab" className="tab" aria-selected={tab.key === current?.key} onClick={() => setSelected(tab.key)}>
            {tab.label}
            {tab.count !== undefined && <span className="count">{tab.count}</span>}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="tab-content">{current?.render()}</div>
    </div>
  );
}
