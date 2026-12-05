/* The frame every redesigned org app shares: a left rail (brand, navigation, operator) and a top bar with the page title.
   Standard working-tool layout so people moving between organisations find things in the same place; each app brings its own theme (W6, NFR-06).
   Used by: district, camp, rescue, boatcoop and ngo apps. Depends on: icon.tsx, org_kit.css. */
import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";
import "./org_kit.css";

export interface NavItem<K extends string> { key: K; label: string; icon: IconName; count?: number | undefined }

interface OrgShellProps<K extends string> {
  brandName: string;
  orgLine: string;
  brandIcon: IconName;
  nav: NavItem<K>[];
  active: K;
  onNavigate: (key: K) => void;
  operator: string;
  operatorId: string;
  title: string;
  /** Incident chip beside the title, e.g. "INC-FLOOD-Z4 · Flood · Zone-4". */
  context?: string | undefined;
  /** Right side of the top bar: status pills, the kill switch. */
  status?: ReactNode | undefined;
  children: ReactNode;
}

/** One rail entry; the count badge shows how many items wait there. */
function NavButton<K extends string>({ item, active, onNavigate }: { item: NavItem<K>; active: boolean; onNavigate: (key: K) => void }) {
  return (
    <button className={active ? "os-nav-item active" : "os-nav-item"} aria-current={active ? "page" : undefined} onClick={() => onNavigate(item.key)}>
      <Icon name={item.icon} size={18} />
      <span>{item.label}</span>
      {item.count !== undefined && item.count > 0 && <span className="os-nav-count">{item.count}</span>}
    </button>
  );
}

/** Brand block at the top of the rail. */
function RailBrand({ name, org, icon }: { name: string; org: string; icon: IconName }) {
  return (
    <div className="os-brand">
      <span className="os-seal"><Icon name={icon} size={20} /></span>
      <span className="os-brand-text"><strong>{name}</strong><span>{org}</span></span>
    </div>
  );
}

/** Rail, top bar and the scrolling page body. */
export function OrgShell<K extends string>(props: OrgShellProps<K>) {
  const { nav, active, onNavigate } = props;
  return (
    <div className="os">
      <aside className="os-rail" aria-label="Main navigation">
        <RailBrand name={props.brandName} org={props.orgLine} icon={props.brandIcon} />
        <nav className="os-nav">
          {nav.map((item) => <NavButton key={item.key} item={item} active={item.key === active} onNavigate={onNavigate} />)}
        </nav>
        <span className="spacer" />
        <div className="os-operator"><strong>{props.operator}</strong><span className="mono">{props.operatorId}</span></div>
      </aside>
      <div className="os-main">
        <header className="os-top">
          <h1>{props.title}</h1>
          {props.context && <span className="os-context mono">{props.context}</span>}
          <span className="spacer" />
          {props.status}
        </header>
        <main className="os-content">{props.children}</main>
      </div>
    </div>
  );
}
