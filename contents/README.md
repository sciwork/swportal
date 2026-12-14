# Creating Event Articles

This guide explains how to add meetup, sprint, scitalks, and training events to the sciwork website.

## 1. File Structure and Placement

Place your MDX files in the appropriate directory according to this structure:

- Meetup: `contents/meetup/YYYY/MMDD-location.mdx`, for example `contents/meetup/2025/0521-nycu.mdx`
- Sprint: `contents/sprint/YYYY/MM-location.mdx`, for example `contents/sprint/2025/05-hsinchu.mdx`
- Scitalks: `contents/scitalks/YYYY/MMDD-location.mdx`, for example `contents/scitalks/2026/1218-taipei.mdx`
- Training: `contents/training/YYYY/MM-name.mdx`, for example `contents/training/2024/03-workshop.mdx`

The year and filename form the article URL, such as `/sprint/2025/05-hsinchu`.

## 2. MDX File Format

### Frontmatter

Every MDX file must include frontmatter at the beginning of the file. This is a YAML block between triple dashes (`---`) that contains metadata.

Use a quoted `date` and a descriptive `title` for every event. Add `location`
and `eventTime` when known. For example:

```yaml
---
date: "2026-05-16 10:00"
eventTime: "10:00 - 17:00"
title: "Event Title"
location: "Venue Name"
---
```

- `date` is required by the content model and is used for collection sorting. Normally use the event start date and time in `YYYY-MM-DD HH:MM` format.
- `title`, `location`, `author`, and `description` are optional in the content model. Supply a title and location for a useful listing. If omitted, the description is derived from the article text.
- `eventDate` is optional. Set it to `"YYYY-MM-DD"` when `date` is the publication date rather than the event start date. The event listing and article summary use `eventDate` in preference to `date`.
- `endDate` is optional. Set it to `"YYYY-MM-DD"` for a multi-day event; otherwise the end is assumed to be on the start date.
- `eventTime` is optional and is displayed in the listing. The time portion of `date` alone does not enable a countdown.

For a countdown, `eventTime` must be a 24-hour range such as `"10:00 - 17:00"`: one or two digits for each hour, exactly two for each minute, and a hyphen, en dash, or em dash between the times. Hours must be 0-23 and minutes 00-59. The end must be later than the start; for an overnight or multi-day event, specify `endDate`. A missing or invalid range has no countdown. Times are interpreted as Taipei time (UTC+08:00); a `timezone` frontmatter field is not supported and cannot change this.

The Events page highlights the nearest upcoming event with a valid time range. The homepage considers only its first three upcoming events. A valid range also lets the site mark the event as happening or finished at its start and end times.

### Event Listings And External Events

Event data is collected when the page is generated, including at static build time. After the page loads, the browser updates the upcoming/past status and countdown using its clock, but it does not fetch new event entries. Rebuild and deploy to publish content changes.

Conference and seminar entries are also refreshed from their external sites during event-data generation. Refresh depends on the sites being reachable and their pages matching the expected date and venue format. Failed refreshes use the bundled historical snapshot where available; new editions without a snapshot may be missing. A local conference article with the same start date takes precedence over an external entry. These external entries do not supply a countdown time.

### Sprint Format For swmailer

Keep the following sections in sprint articles. swmailer reads the exported
HTML, so preserve the section names, strong Date and Time labels, the Venue
link, the `AgendaTable`, and the Project List structure:

```mdx
## Date

- **Date**: Saturday, May 16, 2026
- **Time**: 10:00 - 17:00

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

## Venue

[Venue name and address](https://maps.google.com/)
```

Add registration, project descriptions, and other sections as appropriate.

### Using AgendaTable Component

For structured agenda sections, use the `AgendaTable` component:

```jsx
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
    <AgendaTable.Topic title="Topic 1">Content for topic 1</AgendaTable.Topic>
    <AgendaTable.Topic title="Topic 2">Content for topic 2</AgendaTable.Topic>
  </AgendaTable.Row>
</AgendaTable>
```

Key points about using AgendaTable:

- `<AgendaTable.Row>` defines a time slot with the `time` prop
- Each row can contain multiple `<AgendaTable.Topic>` elements
- Each topic requires a `title` prop and can contain optional content (markdown/text)
- For lists inside topics, add two spaces after each line for proper line breaks

### Using Map Component

To embed a Google Maps location, use the `Map` component:

```jsx
<Map src="https://www.google.com/maps/embed?pb=YOUR_GOOGLE_MAPS_EMBED_URL" />
```

To get the embed URL from Google Maps:

1. Go to Google Maps and find your location
2. Click "Share" and select "Embed a map"
3. Copy the provided iframe src URL
4. Use this URL in the Map component's `src` attribute

## Example MDX Template

Here's a basic template for a meetup page:

```mdx
---
date: "2025-05-21 18:30"
eventTime: "18:30 - 21:30"
title: "Meetup 2025 May 21st in NYCU"
location: "National Yang Ming Chiao Tung University"
---

# Date

- **Date**: Wednesday, May 21, 2025
- **Time**: 18:30 - 21:30 (3 hours)

# Agenda

<AgendaTable>
  <AgendaTable.Row time="18:30 ~ 19:00">
    <AgendaTable.Topic title="Check-in" />
  </AgendaTable.Row>
  <AgendaTable.Row time="19:00 ~ 20:30">
    <AgendaTable.Topic title="Main Talk: Topic Title">
      1. Introduction to the topic
      2. Key concepts
      3. Demonstration
    </AgendaTable.Topic>
  </AgendaTable.Row>
  <AgendaTable.Row time="20:30 ~ 21:30">
    <AgendaTable.Topic title="Open Discussion" />
  </AgendaTable.Row>
</AgendaTable>

# Subjects

...

# Sign up

...

# About Meetup

...

# Venue

...

<div
  style={{
    overflow: "hidden",
    paddingBottom: "56.25%",
    position: "relative",
    height: 0,
  }}
>
  <Map src="GOOGLE_MAP_EMBED_URL" />
</div>

# Contact Us

...
```

## Preview And Submit

1. Install dependencies with `pnpm install`, then run `make devserver` from the repository root. Open `http://localhost:8000`.
2. Check the article URL, `/events`, and the homepage. Verify the date, time, location, links, agenda, and countdown where applicable.
3. Run `make html` to check the static build. For sprint agenda changes, run `pnpm test:integration` to check exported agenda compatibility with swmailer.
4. Open a pull request against `develop` and check its Netlify deploy preview. See the repository README for branch and preview URL conventions.
