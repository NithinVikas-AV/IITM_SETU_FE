/* Form controls for mandate terms: labelled field, toggle pills, rupee amount with presets, end time, comma list.
   One control per schema field, each with a default and one-tap presets so the Collector rarely types (NFR-06).
   Used by: mandate_editor.tsx. Depends on: mandate_rules.ts, plain_language.ts. */
import type { ReactNode } from "react";
import { DURATION_PRESETS, dateWord, hoursUntil } from "../../shared/data/mandate_rules";
import { formatInr } from "../../shared/data/plain_language";

/** Add or remove one item from a list. */
export function toggled(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item];
}

/** A labelled block; `changed` marks a field that differs from the current mandate. */
export function Field({ label, hint, changed, children }: { label: string; hint?: string; changed?: boolean; children: ReactNode }) {
  return (
    <div className={`mnd-field ${changed ? "changed" : ""}`}>
      <span className="mnd-field-label">{label}{changed && <span className="mnd-changed-tag">changed</span>}</span>
      {children}
      {hint && <span className="muted small">{hint}</span>}
    </div>
  );
}

interface PillsProps { options: string[]; chosen: string[]; word?: (option: string) => string; onToggle: (option: string) => void }

/** Toggle pills for a set of choices. */
export function Pills({ options, chosen, word = (option) => option, onToggle }: PillsProps) {
  return (
    <div className="mnd-pills">
      {options.map((option) => (
        <button key={option} type="button" aria-pressed={chosen.includes(option)} className={`mnd-pill ${chosen.includes(option) ? "on" : ""}`} onClick={() => onToggle(option)}>
          {chosen.includes(option) ? "✓ " : ""}{word(option)}
        </button>
      ))}
    </div>
  );
}

/** Whole-rupee input with presets; shows the amount in words beside it. */
export function MoneyInput({ value, presets, onChange }: { value: number; presets: number[]; onChange: (amount: number) => void }) {
  return (
    <>
      <div className="row">
        <span className="mnd-rupee">₹</span>
        <input className="field mono mnd-money" type="number" min={0} step={50_000} value={value} onChange={(event) => onChange(Math.max(0, Math.round(Number(event.target.value))))} />
        <strong>{formatInr(value)}</strong>
      </div>
      <Pills options={presets.map(String)} chosen={[String(value)]} word={(amount) => formatInr(Number(amount))} onToggle={(amount) => onChange(Number(amount))} />
    </>
  );
}

/** An ISO string as the value of a datetime-local input (local time, minutes). */
function toLocalInput(iso: string): string {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

/** UTC ISO without milliseconds, as the schemas require (…T14:00:00Z). */
function toSchemaTime(date: Date): string {
  return date.toISOString().replace(/\.\d{3}Z$/, "Z");
}

/** The schema time `hours` from now, rounded to the minute (called from a click, never during render). */
function endTimeFromNow(hours: number): string {
  return toSchemaTime(new Date(Math.round(Date.now() / 60_000) * 60_000 + hours * 3_600_000));
}

/** End time: "N h from now" presets, or an exact date and time. */
export function EndTimeInput({ value, onChange }: { value: string; onChange: (iso: string) => void }) {
  const fromNow = (hours: number) => onChange(endTimeFromNow(hours));
  return (
    <>
      <div className="row">
        <input className="field" type="datetime-local" value={toLocalInput(value)} onChange={(event) => event.target.value && onChange(toSchemaTime(new Date(event.target.value)))} />
        <span className="muted small">{dateWord(value)} · {Math.round(hoursUntil(value))} h from now</span>
      </div>
      <div className="mnd-pills">
        {DURATION_PRESETS.map((hours) => <button key={hours} type="button" className="mnd-pill" onClick={() => fromNow(hours)}>{hours} h from now</button>)}
      </div>
    </>
  );
}

/** Free list typed as comma-separated words, e.g. districts. */
export function ListInput({ value, placeholder, onChange }: { value: string[]; placeholder: string; onChange: (items: string[]) => void }) {
  return (
    <input
      className="field" placeholder={placeholder} defaultValue={value.join(", ")}
      onChange={(event) => onChange([...new Set(event.target.value.split(",").map((item) => item.trim()).filter(Boolean))])}
    />
  );
}
