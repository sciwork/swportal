import { RawContent } from "@/components/Content";
import {
  BackToEvents,
  EventHeader,
  EventTOC,
} from "@/components/EventNavigation";
import Map from "@/components/Map";
import type { ArticleType } from "@/utils/collection";
import { DayUtils } from "@/utils/date";

export default function EventDetail({
  collection,
  params,
  article,
}: ArticleType) {
  const {
    title,
    location,
    address,
    mapUrl,
    mapEmbed,
    registration,
    eventTime,
  } = article;
  const content = article.content.trim();
  // Older articles may use the publication date in frontmatter. Keep the authored date intact.
  const legacyDate = content.match(
    /(?:^|\n)#{1,2} +(date|date and time|time) *\r?\n[\s\S]*?(?=\n#{1,2} |$)/i,
  )?.[0];
  const body = legacyDate ? content.replace(legacyDate, "").trim() : content;
  const venueHeading = body
    .match(/^#{1,6} +(venue|location)\s*$/im)?.[1]
    .toLowerCase();
  // Keep the original punctuation of legacy map labels consumed by swmailer.
  const venue =
    location && address
      ? location + (/^[（(]/.test(address) ? address : ` (${address})`)
      : location || address;
  const showVenue = !venueHeading && (address || mapUrl || mapEmbed);
  const event = {
    type: collection,
    href: `/${collection}/${params.year}/${params.article}`,
    date: DayUtils.from(article.eventDate ?? article.date).format("YYYY-MM-DD"),
    endDate: article.endDate,
    time: eventTime,
  };
  return (
    <>
      <BackToEvents collection={collection} />
      <h1 className="mb-6 mt-5 max-w-5xl text-balance text-4xl leading-[1.1] md:text-5xl">
        {title}
      </h1>
      <EventHeader
        events={[event]}
        location={location}
        registration={
          /^#{1,6} +(sign up|registration)\s*$|<RegistrationButton\b/im.test(
            body,
          )
            ? undefined
            : registration
        }
      >
        {legacyDate ? <RawContent content={legacyDate} /> : null}
      </EventHeader>
      <div className="event-layout">
        <EventTOC />
        <div className="reading max-w-3xl" id="event-body">
          {body && <RawContent content={body} />}
          {showVenue && (
            <>
              <h2 id="venue">Venue</h2>
              {(venue || mapUrl) && (
                <p id={mapEmbed ? undefined : "venue-map"}>
                  {mapUrl ? <a href={mapUrl}>{venue || "View map"}</a> : venue}
                </p>
              )}
              {mapEmbed && (
                <div id="venue-map">
                  <Map src={mapEmbed} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
