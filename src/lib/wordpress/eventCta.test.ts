import assert from "node:assert/strict";
import { getEventCta } from "./eventCta";
import type { SMCEvent } from "./types";

const event = (id: number): SMCEvent => ({
  id,
  title: `Event ${id}`,
  image: "",
  summary: "",
  location: "",
  rsvpUrl: "",
  postUrl: `https://sites.uw.edu/smcommittee/${id}/`,
});

assert.equal(getEventCta(event(219))?.url, "/skills/claude-digital-twin");
assert.equal(getEventCta({ ...event(-1), title: "Case Competition 101" })?.url, "/skills/case-competition-101");
assert.equal(getEventCta({ ...event(300), title: "SMC Case Competition 101" })?.url, "/skills/case-competition-101");

// Every other event keeps its normal "Read more" link too.
assert.equal(getEventCta(event(220)), null);

console.log("wordpress event cta tests passed");
