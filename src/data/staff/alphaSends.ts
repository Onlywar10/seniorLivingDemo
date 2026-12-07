// Alpha (demo control): the automatic messages the alpha sends, by automation id (see src/data/staff/automations.ts):
// joining, the weekly Your week, event reminders and changes, urgent notices and STOP. Personal invites, the morning
// menu, dining bookings, family requests, check-in cards, surveys, sales and AI-handled replies wait for beta.
// Small and data-free, so client components can import it. Read together with src/data/alphaScope.ts.
export const ALPHA_SENDS: ReadonlySet<string> = new Set(["j-signup", "j-welcome", "n-week", "e-remind", "e-change", "x-urgent", "q-stop"]);
