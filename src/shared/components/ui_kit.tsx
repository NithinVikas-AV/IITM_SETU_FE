/* Display building blocks for the redesigned org apps: cards, status pills, buttons, notes, stats, key-value lists, rows and tables.
   Same parts in every app; the app's theme tokens give each its own look. Status is always icon plus word (NFR-06).
   Used by: every redesigned org app. Depends on: icon.tsx, org_kit.css. */
import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";

export type PillTone = "ok" | "bad" | "warn" | "idle";
const PILL_ICON: Record<PillTone, IconName> = { ok: "check", bad: "x", warn: "clock", idle: "minus" };

/** A status pill: tone colour, icon and word. */
export function Pill({ tone, label, icon }: { tone: PillTone; label: string; icon?: IconName | undefined }) {
  return <span className={`os-pill ${tone}`}><Icon name={icon ?? PILL_ICON[tone]} size={13} />{label}</span>;
}

interface CardProps { title?: string | undefined; aside?: ReactNode | undefined; className?: string | undefined; children: ReactNode }

/** A titled panel; `aside` sits at the right of the title row. */
export function Card({ title, aside, className, children }: CardProps) {
  return (
    <section className={className ? `os-card ${className}` : "os-card"}>
      {(title || aside) && <div className="os-card-head">{title && <h2>{title}</h2>}<span className="spacer" />{aside}</div>}
      {children}
    </section>
  );
}

export type ButtonKind = "primary" | "secondary" | "danger" | "solid-danger" | "ghost";
interface ButtonProps { kind?: ButtonKind | undefined; icon?: IconName | undefined; disabled?: boolean | undefined; onClick?: () => void; type?: "button" | "submit" | undefined; children: ReactNode }

/** A button in one of the shared kinds; danger kinds are kept apart from primary actions by the caller. */
export function Button({ kind = "secondary", icon, disabled, onClick, type = "button", children }: ButtonProps) {
  return (
    <button type={type} className={`os-btn ${kind}`} disabled={disabled} onClick={onClick}>
      {icon && <Icon name={icon} size={16} />}{children}
    </button>
  );
}

export type NoteTone = "neutral" | "accent" | "ok" | "warn" | "bad";
interface NoteProps { icon: IconName; title?: string | undefined; tone?: NoteTone | undefined; children: ReactNode }

/** A tinted callout with an icon, an optional bold title and a sentence. */
export function Note({ icon, title, tone = "neutral", children }: NoteProps) {
  return (
    <div className={`os-note ${tone}`} role={tone === "bad" || tone === "warn" ? "status" : undefined}>
      <Icon name={icon} size={18} />
      <div>{title && <strong>{title}</strong>}<p>{children}</p></div>
    </div>
  );
}

/** A big-number tile. */
export function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string | undefined; tone?: "bad" | "warn" | undefined }) {
  return (
    <div className="os-stat">
      <span className="os-label">{label}</span>
      <strong className={tone ? `os-stat-value ${tone}` : "os-stat-value"}>{value}</strong>
      {sub && <span className="os-muted">{sub}</span>}
    </div>
  );
}

/** Label / value pairs, one per line, value right-aligned. */
export function KeyValues({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="os-kv">
      {rows.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}

interface ListRowProps { title: ReactNode; meta?: string | undefined; detail?: string | undefined; aside?: ReactNode | undefined }

/** One row of a divided list: title, a small mono meta line, a muted detail, and something on the right. */
export function ListRow({ title, meta, detail, aside }: ListRowProps) {
  return (
    <div className="os-row">
      <div className="os-row-main">
        <strong>{title}</strong>
        {meta && <span className="mono os-muted">{meta}</span>}
        {detail && <span className="os-muted small">{detail}</span>}
      </div>
      {aside}
    </div>
  );
}

export interface Column { label: string; align?: "right" | undefined; width?: number | undefined }
interface TableProps { columns: Column[]; rows: ReactNode[][]; highlight?: number | undefined; dim?: number[] | undefined; caption?: string | undefined }

/** A bordered table; `highlight` tints one row, `dim` fades rows that no longer count. */
export function Table({ columns, rows, highlight, dim, caption }: TableProps) {
  const rowClass = (index: number) => [index === highlight ? "hl" : "", dim?.includes(index) ? "dim" : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className="os-table-wrap">
      <table className="os-table">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead><tr>{columns.map((column) => <th key={column.label} className={column.align} style={{ width: column.width }}>{column.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((cells, index) => (
            <tr key={index} className={rowClass(index)}>
              {cells.map((cell, at) => <td key={at} className={columns[at]?.align}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Two columns that sit side by side and stack on narrow screens; the fixed-width side column is on the right, or on the left with `lead`. */
export function Columns({ side = 380, lead, children }: { side?: number | undefined; lead?: boolean | undefined; children: ReactNode }) {
  return <div className={lead ? "os-columns lead" : "os-columns"} style={{ ["--side" as string]: `${side}px` }}>{children}</div>;
}

interface DialogProps { title: string; onClose: () => void; children: ReactNode }

/** A modal dialog over a dimmed page; Escape or the scrim closes it. */
export function Dialog({ title, onClose, children }: DialogProps) {
  return (
    <div className="os-scrim" onClick={onClose} onKeyDown={(event) => event.key === "Escape" && onClose()} role="presentation">
      <div className="os-dialog" role="dialog" aria-modal="true" aria-label={title} onClick={(event) => event.stopPropagation()}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}
