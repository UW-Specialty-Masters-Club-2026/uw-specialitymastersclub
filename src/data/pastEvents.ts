import caseCompetitionImage from "@/assets/Events/Case_Competition_101.png";
import fallCoffeeChatImage from "@/assets/Events/fall_coffee_chat_mixer.jpg";
import resumeReviewImage from "@/assets/Events/Resume review.jpg";
import type { SMCEvent } from "@/lib/wordpress/types";

const archivedEvents: SMCEvent[] = [
  {
    id: -1,
    title: "Case Competition 101",
    image: caseCompetitionImage,
    summary: "An introduction to case competition strategy led by Tejash Bagri.",
    startAt: "2026-11-23T16:00:00-08:00",
    endAt: "2026-11-23T17:30:00-08:00",
    location: "PACCAR 190",
    rsvpUrl: "",
    postUrl: "",
  },
  {
    id: -2,
    title: "Resume Speed Review",
    image: resumeReviewImage,
    summary: "A peer workshop for swapping résumés and sharing feedback.",
    startAt: "2026-11-19T16:00:00-08:00",
    endAt: "2026-11-19T17:30:00-08:00",
    location: "",
    rsvpUrl: "",
    postUrl: "",
  },
  {
    id: -3,
    title: "Fall Coffee Chat Mixer",
    image: fallCoffeeChatImage,
    summary: "A drop-in mixer for Specialty Master’s students and Foster faculty to meet the SMC board and connect over refreshments.",
    startAt: "2026-10-17T12:30:00-07:00",
    endAt: "2026-10-17T13:30:00-07:00",
    location: "Outside Deloitte Commons (PACCAR, 2nd floor)",
    rsvpUrl: "",
    postUrl: "",
  },
];

const eventTitleKey = (title: string) =>
  title.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase().replace(/^smc\s+/, "");

export const withArchivedEvents = (events: SMCEvent[]): SMCEvent[] => {
  const merged = [...events];
  for (const archived of archivedEvents) {
    const index = merged.findIndex((event) => eventTitleKey(event.title) === eventTitleKey(archived.title));
    if (index === -1) {
      merged.push(archived);
      continue;
    }

    const event = merged[index];
    merged[index] = {
      ...event,
      image: archived.image,
      startAt: archived.startAt,
      endAt: archived.endAt,
      location: event.location || archived.location,
      summary: event.summary || archived.summary,
    };
  }
  return merged;
};
