import EventList from "@/components/EventList";
import { getEvents } from "@/utils/events";
import { siteUrl } from "@/utils/seo";

export const metadata = {
  title: "events",
  description:
    "Explore sciwork meetups, coding sprints, training, conferences, and seminars in Taiwan and online.",
  alternates: { canonical: siteUrl("/events") },
};

export default async function Events() {
  return <EventList {...await getEvents()} />;
}
