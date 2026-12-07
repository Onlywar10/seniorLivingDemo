"use client";

// "Where it went": once something is posted, every place it reached. The website (which page and which block),
// texts sent and delivered, emails sent and opened, the weekly digest, and printed copies. Shown after sending on Post,
// and for each of the last few posts in "Recent posts" below the form.
import { useState } from "react";
import type { RecentPost, WentRow } from "@/data/staff/post";
import { Icon } from "../../Icon";
import { useHidden } from "../../demo/DemoMode";
import { Card } from "../ui";

const icons: Record<WentRow["k"], Parameters<typeof Icon>[0]["name"]> = { web: "globe", text: "sms", email: "mail", digest: "doc", print: "printer" };

export function WhereItWent({ rows, title = "Where it went" }: { rows: WentRow[]; title?: string }) {
  return (
    <section className="po-went" aria-label={title}>
      <h3>{title}</h3>
      <ul>
        {rows.map((r) => (
          <li key={r.k} className={r.off ? "off" : undefined}>
            <Icon name={icons[r.k]} />
            <b>{r.label}</b>
            <span>{r.detail}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The last few posts, newest first. Each opens to show where it went. */
export function RecentPosts({ posts }: { posts: RecentPost[] }) {
  const [open, setOpen] = useState<string | null>(null);
  // Seat limits wait for beta (alphaScope "staff.calendar.seats"): no "3 seats left" in a title.
  const noSeats = useHidden("staff.calendar.seats");
  if (!posts.length) return null;
  return (
    <Card title="Recent posts" sub="The last few things sent. Open one to see where it went." className="po-recent">
      <ul>
        {posts.map((p) => {
          const on = open === p.id;
          const title = noSeats ? p.title.replace(/:\s*\d+ seats? left$/i, "") : p.title;
          return (
            <li key={p.id}>
              <button type="button" aria-expanded={on} aria-controls={`po-went-${p.id}`} onClick={() => setOpen(on ? null : p.id)}>
                <span><b>{title}</b><small>{p.audience} · {p.by.split(" ")[0]} · {p.when}</small></span>
                <span className="po-recent-go">Where it went <Icon name="chev" /></span>
              </button>
              {on && <div id={`po-went-${p.id}`}><WhereItWent rows={p.rows} title={`Where “${title}” went`} /></div>}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
