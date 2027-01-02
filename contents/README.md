# Creating Event Articles

This guide explains how to add meetup, sprint, scitalks, training,
conference, and seminar events to the sciwork website.

## 1. File Structure and Placement

Place your MDX files in the appropriate directory according to this
structure:

- Meetup: `contents/meetup/YYYY/MMDD-location.mdx`, for example
  `contents/meetup/2025/0521-nycu.mdx`
- Sprint: `contents/sprint/YYYY/MM-location.mdx`, for example
  `contents/sprint/2025/05-hsinchu.mdx`
- Scitalks: `contents/scitalks/YYYY/MMDD-location.mdx`, for example
  `contents/scitalks/2026/1218-taipei.mdx`
- Training: `contents/training/YYYY/MM-name.mdx`, for example
  `contents/training/2024/03-workshop.mdx`
- Conference and seminar: `contents/conference/YYYY/MM-name.mdx`, for example
  `contents/conference/2025/06-seminar.mdx`

The year and filename form the article URL, such as
`/sprint/2025/05-hsinchu`, unless `externalUrl` is set.

## 2. MDX File Format

### Frontmatter

Every MDX file must include frontmatter at the beginning of the file.
This is a YAML block between triple dashes (`---`) that contains
metadata.

For a new event, supply a descriptive title and a quoted start date.
The body is optional:

```mdx
---
title: "scitalks 2027 January: Building a Verifiable Data Agent"
date: "2027-01-08"
---
```

The directory determines the type. The event date determines the
filter year. Add only the details you know:

```yaml
---
date: "2026-05-16"
eventTime: "10:00 - 17:00"
title: "Event Title"
location: "Venue Name"
address: "Street address"
registration: "https://example.org/register"
mapUrl: "https://example.org/campus-map.pdf"
mapEmbed: "https://www.google.com/maps/embed?pb=YOUR_EMBED_VALUE"
---
```

- `date` is required for collection sorting. Use the quoted start date
  (`YYYY-MM-DD`). Put the time range in `eventTime` only.
- `location` is the venue name and room. Put the street address in
  `address` without surrounding parentheses.
- `registration` is the sign-up URL. The same registration page link
  appears for all events.
- `mapUrl` links to a public map or campus PDF. For `mapEmbed`, use
  Google Maps > Share > Embed a map and copy only the iframe's `src`
  URL.
- `title`, `location`, `author`, and `description` are optional in the
  content model. Supply a title and location for a useful listing. If
  omitted, the description is derived from the article text.
- `eventDate` is optional. Set it to `"YYYY-MM-DD"` when `date` is the
  publication date rather than the event start date. The event listing
  and article summary use `eventDate` in preference to `date`.
- `endDate` is optional. Set it to `"YYYY-MM-DD"` for a multi-day
  event; otherwise the end is assumed to be on the start date.
- `eventTime` supplies the listing time and countdown.
- `externalUrl` makes the event listing link directly to an external site
  in a new tab. No local article page is generated. Use a full HTTPS URL.

The template displays Date (`#date`) and generates Sign Up
(`#sign-up`), Venue (`#venue`), and Venue Map (`#venue-map`) when the
corresponding data is present. Venue requires an address or map; a location
alone appears in the header. Link to these IDs instead of repeating
the headings, registration button, or map in MDX.

For scitalks, title the event `scitalks YYYY Month: Talk title` and order
the MDX sections as the talk, Agenda, Venue, Getting There, About
scitalks. The generated Venue is always last, so write `## Venue` with the
map link and `<Map>` in MDX instead; this turns off the generated one. In
Agenda, label the talk `Talk title / Speaker: Name`.

Use the talk title as the `##` heading, without a separate `## Talk`. Put
the English description first and the Chinese one under
`## 講題 (中文版)`, and link to that heading right below the speaker.
Set `description` to `Talk title (Speaker)` so that search results and
link previews still name the talk.

Keep `## Agenda` and `AgendaTable` only in the MDX body. Keep
introductions, Discord instructions, talk details, projects, and
directions there too. Preserve other heading IDs when migrating an
article. Only share an introduction if the text matches exactly.

For a countdown, `eventTime` must be a 24-hour range such as
`"10:00 - 17:00"`: one or two digits for each hour, exactly two for
each minute, and a hyphen, en dash, or em dash between the times.
Hours must be 0-23 and minutes 00-59. The end must be later than the
start; for an overnight or multi-day event, specify `endDate`. A
missing or invalid range has no countdown. Times are interpreted as
Taipei time (UTC+08:00); a `timezone` frontmatter field is not
supported and cannot change this.

The Events page highlights the nearest upcoming event with a valid
time range. The homepage considers only its first three upcoming
events. A valid range also lets the site mark the event as happening
or finished at its start and end times.

### Event Listings And External Events

Event data is collected when the page is generated, including at
static build time. After the page loads, the browser updates the
upcoming/past status and countdown using its clock, but it does not
fetch new event entries. Rebuild and deploy to publish content
changes.

Conference and seminar entries must be added manually like other events.
Use `externalUrl` when the event details are maintained on another site.

### Sprint Format For swmailer

swmailer reads the exported HTML. Check that the generated Date
section has bold Date and Time labels. The first link in Venue must
point to `mapUrl` and read exactly `location (address)`. Keep Agenda
and Project List in MDX:

```mdx
## Agenda

<AgendaTable>
  <AgendaTable.Row time="10:00 - 10:30">
    <AgendaTable.Topic title="Check-in" />
  </AgendaTable.Row>
</AgendaTable>

## Project List

### Example project

- **Project Link:** [GitHub](https://github.com/sciwork/swportal)
- **Project Contact:** Contact name

Describe the project and how participants can contribute.
```

### Using AgendaTable Component

For structured agenda sections, use the `AgendaTable` component:

```mdx
<AgendaTable>
  <AgendaTable.Row time="18:30 ~ 19:30">
    <AgendaTable.Topic title="Welcome and Introduction">
      Brief description or bullet points about this session.

      1. Point one
      2. Point two
      3. Point three
    </AgendaTable.Topic>
  </AgendaTable.Row>

  <AgendaTable.Row time="19:30 ~ 20:30">
    <AgendaTable.Topic title="Topic 1">
      Content for topic 1
    </AgendaTable.Topic>
    <AgendaTable.Topic title="Topic 2">
      Content for topic 2
    </AgendaTable.Topic>
  </AgendaTable.Row>
</AgendaTable>
```

Key points about using AgendaTable:

- `<AgendaTable.Row>` defines a time slot with the `time` prop
- Each row can contain multiple `<AgendaTable.Topic>` elements
- Each topic requires a `title` prop and can contain optional content
  (markdown/text)
- For lists inside topics, add two spaces after each line for proper
  line breaks

## Example Articles

- [Meetup](meetup/2026/0527-nycu.mdx): Discord instructions and a
  bilingual address
- [Sprint](sprint/2026/11-taipei.mdx): project list and venue link for
  swmailer
- [Scitalks](scitalks/2027/0108-taipei.mdx): bilingual talk description
  and directions

## Preview And Submit

1. Install dependencies with `pnpm install`, then run `make devserver`
   from the repository root. Open `http://localhost:8000`.
2. Check the article URL or external link, `/events`, and the homepage. Verify the
   date, time, location, links, agenda, and countdown where
   applicable.
3. Run `make html` to check the static build. For sprint agenda
   changes, run `pnpm test:integration` to check exported agenda
   compatibility with swmailer.
4. Open a pull request against `develop` and check its Netlify deploy
   preview. See the repository README for branch and preview URL
   conventions.

To also run the real parser against the migrated sprint, use a Python
environment with `lxml` and a local swmailer checkout:

```sh
SWMAILER_PARSER=../swmailer/src/swmailer/common_data.py pnpm test:integration
```
