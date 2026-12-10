import { CASE_WORKSHOP_PATH } from "../../data/caseCompetition";
import { WORKSHOP_PATH } from "../../data/claudeWorkshop";
import type { SMCEvent } from "./types";

export type EventCta = { label: string; url: string };

// Events whose card should link somewhere other than the WordPress post
// Key overrides by post ID or by title when an archived event can also
// appear as a WordPress post with a different ID.
const EVENT_CTAS = new Map<number | string, EventCta>([
  [219, { label: "View workshop guide", url: WORKSHOP_PATH }],
  ["case competition 101", { label: "View workshop guide", url: CASE_WORKSHOP_PATH }],
]);

export const getEventCta = (event: SMCEvent): EventCta | null =>
  EVENT_CTAS.get(event.id) ?? EVENT_CTAS.get(event.title.trim().toLowerCase().replace(/^smc\s+/, "")) ?? null;
