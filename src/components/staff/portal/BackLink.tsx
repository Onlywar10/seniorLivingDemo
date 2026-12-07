"use client";

// Back to wherever the person came from (Today, the calendar, a message), for a page opened from a name. With no
// page to go back to (opened in a new tab), it goes to `fallback`.
import { useRouter } from "next/navigation";
import { Icon } from "../../Icon";

export function BackLink({ fallback, label = "Back" }: { fallback: string; label?: string }) {
  const router = useRouter();
  return (
    <a
      className="sx-link"
      href={fallback}
      onClick={(e) => {
        if (window.history.length > 1) { e.preventDefault(); router.back(); }
      }}
    >
      <Icon name="left" /> {label}
    </a>
  );
}
