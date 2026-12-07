// The week's automatic messages in one calm line, for Reports (Families) and the monthly scorecard: the same numbers
// Automations shows at the top. Works in Server Components.
import Link from "next/link";
import type { WeekSummary } from "@/data/staff/automations";
import type { MessagesSent } from "@/data/staff/messagesAlpha";
import { Icon } from "../../Icon";
import { Card, fmt } from "../ui";
import { Help } from "./Help";

export function AutoSummaryCard({ w, link }: { w: WeekSummary; link: boolean }) {
  return (
    <Card
      title="Automatic messages"
      sub="The last 7 days"
      action={
        <Help label="About automatic messages" align="end">
          <p>Reminders, invites, confirmations, the morning menu and the acknowledgement to questions about living here: everything Kinlight sends without anyone pressing send. Posts and the newsletter aren’t counted.</p>
          <p>Promise D8 (“No question left waiting”) and T6 (“Families stay subscribed”) are checked from this log.</p>
        </Help>
      }
    >
      <p className="au-rep-line">
        <b>This week:</b> {fmt(w.total)} automatic messages · {w.deliveredPct}% delivered · {w.failed} failed · {w.optedOut} opted out · {w.handled} replies handled
      </p>
      <ol className="au-days au-days-rep" aria-label="Messages each day">
        {w.days.map((d) => (
          <li key={d.label}><span className="au-day-l">{d.label}</span><b>{fmt(d.n)}</b>{d.failed > 0 && <small>{d.failed} failed</small>}</li>
        ))}
      </ol>
      {link && <p className="au-rep-link"><Link className="sx-link" href="/staff/automations">Open Automations <Icon name="right" /></Link> for the log, problems and what’s due next.</p>}
    </Card>
  );
}

/**
 * Alpha (demo control, staff.messages.automatic): "Messages sent" in place of Automatic messages. Only what the alpha
 * sends: posts, the weekly digest, event reminders and alerts. No automations, and no replies handled.
 */
export function MessagesSentCard({ m, sub = "The last 7 days" }: { m: MessagesSent; sub?: string }) {
  return (
    <Card
      title="Messages sent"
      sub={sub}
      action={
        <Help label="About messages sent" align="end">
          <p>Everything Kinlight sent for the community: posts, the Sunday digest, reminders to residents signed up for an event, and urgent alerts. Each in the person’s own language, and never during quiet hours unless it’s urgent.</p>
        </Help>
      }
    >
      <p className="au-rep-line">
        <b>This week:</b> {fmt(m.total)} messages sent · {m.deliveredPct}% delivered · {m.failed} failed · {m.optedOut} opted out
      </p>
      <ul className="pt-week" aria-label="What was sent">
        {m.parts.map((p) => (
          <li key={p.label}><span><b>{p.label}</b><small>{p.note}</small></span><span><b>{fmt(p.n)}</b></span></li>
        ))}
      </ul>
    </Card>
  );
}
