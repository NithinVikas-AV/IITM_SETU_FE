/* Layout building blocks: a titled panel, a row of stat tiles and an empty-list note.
   Each department arranges these in its own layout; they only keep spacing and headings consistent (W6, NFR-06).
   Used by: every org app. Depends on: theme.css. */
import type { ReactNode } from "react";

interface PanelProps { title: string; count?: number; hint?: string; className?: string; children: ReactNode }

/** A titled card; `count` shows a small number beside the title, `hint` one line under it. */
export function Panel({ title, count, hint, className, children }: PanelProps) {
  return (
    <section className={className ? `panel ${className}` : "panel"}>
      <h2>
        {title}
        {count !== undefined && <span className="count">{count}</span>}
      </h2>
      {hint && <p className="panel-hint">{hint}</p>}
      {children}
    </section>
  );
}

export interface Stat { label: string; value: number | string; accent?: boolean }

/** A row of big-number tiles at the top of an app. */
export function StatTiles({ stats }: { stats: Stat[] }) {
  return (
    <div className="tiles">
      {stats.map((stat) => (
        <div key={stat.label} className={stat.accent ? "tile accent" : "tile"}>
          <div className="value">{stat.value}</div>
          <div className="label">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}

/** A muted one-line message for an empty list. */
export function Empty({ text }: { text: string }) {
  return <p className="empty">{text}</p>;
}
