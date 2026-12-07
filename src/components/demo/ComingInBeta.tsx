// Shown in alpha in place of a page that waits for beta (see betaOnlyRoute in src/lib/demoMode.ts), instead of a 404.
import NextLink from "next/link";
import SiteLink from "@/i18n/Link";
import { alphaScope, type AlphaKey } from "@/data/alphaScope";
import { Icon } from "../Icon";
import "./demo.css";

export function ComingInBeta({ feature, back, backLabel, variant = "staff" }: { feature: AlphaKey; back?: string; backLabel?: string; variant?: "staff" | "site" | "bare" }) {
  const what = alphaScope[feature].what.replace(/\.$/, "");
  if (variant === "staff") {
    return (
      <div className="dm-soon">
        <span className="dm-badge">Coming in beta</span>
        <header className="sx-head">
          <div>
            <h1>Coming in beta</h1>
            <p>{what} isn’t part of the alpha. It comes with the beta.</p>
          </div>
        </header>
        <p><NextLink className="sx-btn sx-btn-primary" href={back ?? "/staff/today"}><Icon name="left" /> {backLabel ?? "Back to Today"}</NextLink></p>
      </div>
    );
  }
  if (variant === "site") {
    return (
      <section className="wrap dm-soon dm-soon-site">
        <span className="dm-badge">Coming in beta</span>
        <h1>Coming soon</h1>
        <p>{what} isn’t on this site yet. In the meantime, our team is happy to help by phone or in person.</p>
        <SiteLink className="btn btn-green" href={back ?? "/"}>{backLabel ?? "Back to home"}</SiteLink>
      </section>
    );
  }
  return (
    <main className="dm-soon dm-soon-bare">
      <span className="dm-badge">Coming in beta</span>
      <h1>Coming in beta</h1>
      <p>{what} isn’t part of the alpha.</p>
      {back && <NextLink href={back}>{backLabel ?? "Back"}</NextLink>}
    </main>
  );
}
