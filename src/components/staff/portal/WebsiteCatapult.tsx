"use client";

// Alpha: website pages are edited in Catapult, not here. The button stands in for single sign-on into Catapult
// (one Kinlight sign-in, no second password); in the demo it only says so.
import { Icon } from "../../Icon";
import { say } from "../store";

export function OpenCatapult({ site }: { site: string }) {
  return (
    <button type="button" className="sx-btn sx-btn-primary" onClick={() => say(`Opening Catapult for ${site}. You’re signed in with your Kinlight account.`)}>
      <Icon name="globe" /> Open Catapult
    </button>
  );
}
