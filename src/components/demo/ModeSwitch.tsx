"use client";

// The Alpha | Beta pill. A demo control, not part of the product: it sits in the staff top bar, the community sites'
// utility bar and on /phones, and is marked "Demo" so no one mistakes it for a Kinlight setting.
import { useDemoMode } from "./DemoMode";
import type { DemoMode } from "@/lib/demoModeCore";
import "./demo.css";

const MODES: { m: DemoMode; label: string; title: string }[] = [
  { m: "alpha", label: "Alpha", title: "Show only what the alpha ships" },
  { m: "beta", label: "Beta", title: "Show the whole demo" },
];

export function ModeSwitch({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  const { mode, setMode, pending } = useDemoMode();
  return (
    <div className={`dm-switch dm-${tone} ${className}`} role="group" aria-label="Demo control: which version to show" data-no-translate aria-busy={pending || undefined}>
      <span className="dm-tag" aria-hidden="true">Demo</span>
      {MODES.map(({ m, label, title }) => (
        <button key={m} type="button" aria-pressed={mode === m} title={title} onClick={() => setMode(m)}>
          {label}
        </button>
      ))}
    </div>
  );
}
