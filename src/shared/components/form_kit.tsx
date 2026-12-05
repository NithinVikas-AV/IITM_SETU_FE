/* Form and progress parts for the redesigned org apps: labelled fields, radio cards, segmented choice, steppers and bars.
   Native inputs underneath so keyboard and screen readers work; locked fields show why they cannot change (NFR-06).
   Used by: every redesigned org app. Depends on: icon.tsx, org_kit.css. */
import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";

/** A label over a control, with an optional hint under it. */
export function Field({ label, hint, children }: { label: string; hint?: string | undefined; children: ReactNode }) {
  return (
    <label className="os-field">
      <span className="os-field-label">{label}</span>
      {children}
      {hint && <span className="os-muted small">{hint}</span>}
    </label>
  );
}

interface InputProps {
  value: string;
  onChange?: (value: string) => void;
  icon?: IconName | undefined;
  suffix?: string | undefined;
  placeholder?: string | undefined;
  /** Locked by the mandate: shown with a lock and not editable. */
  locked?: boolean | undefined;
  mono?: boolean | undefined;
  inputMode?: "numeric" | "text" | undefined;
}

/** A text input in a bordered box with an optional leading icon and trailing unit. */
export function TextInput({ value, onChange, icon, suffix, placeholder, locked, mono, inputMode }: InputProps) {
  return (
    <span className={locked ? "os-input locked" : "os-input"}>
      {(locked || icon) && <Icon name={locked ? "lock" : (icon ?? "lock")} size={16} />}
      <input
        value={value} readOnly={locked || !onChange} placeholder={placeholder} inputMode={inputMode} className={mono ? "mono" : undefined}
        onChange={(event) => onChange?.(event.target.value)}
      />
      {suffix && <span className="os-muted small">{suffix}</span>}
    </span>
  );
}

/** A multi-line text box. */
export function TextArea({ value, onChange, rows = 3 }: { value: string; onChange: (value: string) => void; rows?: number | undefined }) {
  return <textarea className="os-textarea" rows={rows} value={value} onChange={(event) => onChange(event.target.value)} />;
}

export interface RadioOption<V extends string> { value: V; label: string; sub?: string | undefined; aside?: string | undefined }
interface RadioCardsProps<V extends string> { name: string; options: RadioOption<V>[]; value: V; onChange: (value: V) => void; columns?: number | undefined }

/** Choice cards: one per option, the chosen one tinted and outlined. */
export function RadioCards<V extends string>({ name, options, value, onChange, columns = 1 }: RadioCardsProps<V>) {
  return (
    <div className="os-radios" role="radiogroup" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {options.map((option) => (
        <label key={option.value} className={option.value === value ? "os-radio on" : "os-radio"}>
          <input type="radio" name={name} checked={option.value === value} onChange={() => onChange(option.value)} />
          <span className="os-radio-text"><strong>{option.label}</strong>{option.sub && <span className="os-muted small">{option.sub}</span>}</span>
          {option.aside && <span className="mono">{option.aside}</span>}
        </label>
      ))}
    </div>
  );
}

interface SegmentedProps<V extends string> { label: string; options: V[]; value: V; onChange: (value: V) => void }

/** A row of mutually exclusive buttons (e.g. Watch / Warning / Danger). */
export function Segmented<V extends string>({ label, options, value, onChange }: SegmentedProps<V>) {
  return (
    <div className="os-seg" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button key={option} type="button" role="radio" aria-checked={option === value} className={option === value ? "on" : undefined} onClick={() => onChange(option)}>
          {option}
        </button>
      ))}
    </div>
  );
}

export type StepState = "done" | "now" | "todo";
export interface Step { state: StepState; title: string; sub: string }

/** A vertical progress list: done steps ticked, the current one marked as waiting. */
export function Stepper({ steps }: { steps: Step[] }) {
  return (
    <ol className="os-steps">
      {steps.map((step) => (
        <li key={step.title} className={step.state}>
          <span className="os-step-dot">{step.state !== "todo" && <Icon name={step.state === "done" ? "check" : "clock"} size={15} />}</span>
          <span><strong>{step.title}</strong><span className="os-muted small">{step.sub}</span></span>
        </li>
      ))}
    </ol>
  );
}

/** A thin bar for a fraction 0..1 (time left, spend used). */
export function ProgressBar({ fraction, tone }: { fraction: number; tone?: "warn" | "bad" | undefined }) {
  const width = `${Math.round(Math.min(1, Math.max(0, fraction)) * 100)}%`;
  return <span className="os-bar"><span className={tone} style={{ width }} /></span>;
}

/** A requested amount against its cap: the part above the cap shows in the warning colour. */
export function CapBar({ value, cap }: { value: number; cap: number }) {
  const total = Math.max(value, cap, 1);
  const within = Math.min(value, cap) / total;
  const over = Math.max(0, value - cap) / total;
  return (
    <span className="os-bar split" role="img" aria-label={`${value} requested, cap ${cap}`}>
      <span style={{ width: `${within * 100}%` }} />
      {over > 0 && <span className="warn" style={{ width: `${over * 100}%` }} />}
    </span>
  );
}

interface SelectProps<V extends string> { value: V; options: { value: V; label: string }[]; onChange: (value: V) => void }

/** A native select styled like the text inputs. */
export function Select<V extends string>({ value, options, onChange }: SelectProps<V>) {
  return (
    <span className="os-input os-select">
      <select value={value} onChange={(event) => onChange(event.target.value as V)}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </span>
  );
}

/** A list of checkbox rows; `checked` holds the ticked values. */
export function CheckList<V extends string>({ options, checked, onToggle }: { options: { value: V; label: string }[]; checked: V[]; onToggle: (value: V) => void }) {
  return (
    <div className="os-radios">
      {options.map((option) => (
        <label key={option.value} className="os-radio">
          <input type="checkbox" checked={checked.includes(option.value)} onChange={() => onToggle(option.value)} />
          <span className="os-radio-text"><strong>{option.label}</strong></span>
        </label>
      ))}
    </div>
  );
}
