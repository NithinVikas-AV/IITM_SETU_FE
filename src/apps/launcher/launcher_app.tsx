/* Launcher: the landing page (/) that explains RahatNet in one picture and opens each department's app.
   The trust triangle first, then one card per organisation in its own colours, then the demo (W6, HR-01, FR-85).
   Used by: main.tsx. Depends on: app_brands.ts, trust_triangle_diagram.tsx, demo_scene_store.ts. */
import { APP_BRANDS, ORG_APP_KEYS, appUrl, monogram, type AppBrand } from "../../shared/brand/app_brands";
import { TrustTriangleDiagram } from "../../shared/components/trust_triangle_diagram";
import { useDemoScene } from "../../shared/data/demo_scene_store";
import "./launcher.css";

/** One department's card in its own accent and theme. */
function AppCard({ brand }: { brand: AppBrand }) {
  return (
    <a className={`ln-card ${brand.theme}`} href={appUrl(brand.key)} style={{ ["--card-accent" as string]: brand.accent }}>
      <span className="ln-mark">{monogram(brand.product)}</span>
      <strong>{brand.product}</strong>
      <span className="ln-org">{brand.orgName} · {brand.operator}</span>
      <span className="ln-tagline">{brand.tagline}</span>
    </a>
  );
}

/** The landing page. */
export function LauncherApp() {
  const { goTo, setEnabled } = useDemoScene();
  const startDemo = () => {
    goTo(0);
    setEnabled(true);
  };
  return (
    <main className="ln-main">
      <section className="ln-hero">
        <div>
          <span className="ln-kicker">RahatNet × MandateBridge · on SETHU</span>
          <h1>Trusted help in a flood, between organisations that have never met.</h1>
          <p>
            Each organisation runs its own app and its own AI agent. Before anything is promised, the receiver checks who is asking,
            whether they may, whether that is still true, and whether the boat or kit is still free.
          </p>
          <a className="btn primary large" href={appUrl("demo")} onClick={startDemo}>▶ Start the flood demo</a>
        </div>
        <TrustTriangleDiagram
          roles={{ issuer: "District Collector", holder: "Commander's agent", verifier: "Boat co-op's gateway" }}
          caption="Every arrow in RahatNet is one of these triangles."
        />
      </section>
      <h2 className="ln-section">Open a department</h2>
      <div className="ln-grid">{ORG_APP_KEYS.map((key) => <AppCard key={key} brand={APP_BRANDS[key]} />)}</div>
    </main>
  );
}
