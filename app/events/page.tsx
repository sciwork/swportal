import EventList from "@/components/EventList";
import { getEvents } from "@/utils/events";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata(
  "/events",
  "events. | sciwork",
  "Upcoming and past sciwork meetups, coding sprints, technical talks, training, and conferences in Taiwan and online.",
);

export default async function Events() {
  return <EventList {...await getEvents()} />;
}
