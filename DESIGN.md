# sciwork Website Design System

> A distinct technical identity, expressed with editorial restraint.

This document defines the visual language and interface conventions of
the sciwork website. It is a reference for contributors and coding
agents, not a requirement to redesign existing pages. It describes
desired conventions and requirements, not a claim that every feature
is already implemented. Apply it to work in scope and document
intentional exceptions.

## 1. Design philosophy

sciwork is technical, editorial, human, and understated.

- **Technical:** reflect scientific computing, software engineering,
  and open source culture through purposeful typography and clear
  information architecture.
- **Editorial:** prioritize hierarchy, alignment, whitespace, and
  comfortable reading over decorative components.
- **Human:** use real community photography, authentic content, and
  direct language.
- **Understated:** give the brand a distinctive voice while keeping
  the interface quiet and content-focused.

Prefer consistency over novelty, clarity over decoration, and
refinement over redesign. Brand expression should be strongest on the
homepage and index pages; detail pages should prioritize their
content.

## 2. Typography

**Display for expression. Monospace for interaction. Sans-serif for
reading.**

Use the existing three font families. Do not introduce another Latin
UI font without a clear need.

| Font family       | Role       | Usage                                                                                                                   |
| ----------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| Yanone Kaffeesatz | Expression | Hero headlines, index page titles, detail page titles, section headings, event and project titles                       |
| IBM Plex Mono     | Interface  | Navbar, desktop TOC, buttons, standalone CTAs, dates, times, filters, taxonomy, structural labels, and compact metadata |
| Inter             | Reading    | Body text, articles, descriptions, biographies, agenda topics, and natural-language supporting information              |

Use appropriate system fallbacks for characters not covered by the
primary fonts, particularly Traditional Chinese. Code blocks and
inline code use the monospace family. Inline links inherit the
surrounding text's font family.

### Responsive type scale

Use shared semantic styles. The following values are the recommended
baseline, expressed in pixels for reference at a 16px root font size.
Implement them with existing responsive utilities or shared
`rem`-based tokens, not fixed pixel overrides on individual pages.

| Role                          | Mobile | Desktop |
| ----------------------------- | -----: | ------: |
| Homepage hero H1              |  Fluid |   Fluid |
| Index page H1                 |   40px |    56px |
| Event / article detail H1     |   36px |    48px |
| Homepage section heading      |   36px |    48px |
| Content H2                    |   28px |    36px |
| Content H3                    |   24px |    28px |
| Event listing title           |   24px |    30px |
| Project listing / person name |   30px |    36px |
| Blog listing title            |   30px |    36px |
| Featured blog title           |   30px |    48px (`lg`) |
| Body text                     |   16px |    18px |
| Navbar                        |   14px |    16px |
| Buttons and standalone CTAs   |   14px |    16px |
| Table of contents             | Hidden |    14px |
| Date and time                 |   14px |    16px |
| Compact metadata              |   12px |    14px |
| Structural labels             |   12px |    14px |

Preserve the existing fluid hero scale and composition. Listing scales
reflect different reading and scanning needs. Homepage featured events
may retain their more prominent existing title treatment. General reading
may use 16px / 32px on mobile; event and homepage prose may use
16px / 28px. Both use 18px / 32px on desktop.

### Line height, weight, and tracking

| Role             | Line height       |
| ---------------- | ----------------- |
| Hero             | 1.0–1.1           |
| Page titles      | 1.1–1.15          |
| Section headings | Approximately 1.2 |
| Body text        | 1.7–1.8           |
| Interface text   | 1.5–1.6           |

- Preserve the existing display font weights; use weight and size to
  establish a clear hierarchy.
- Use regular weight for body text and TOC entries, and medium weight
  for text-labeled buttons.
- Use normal letter spacing for body text, buttons, navigation, and
  metadata. Modest positive tracking is appropriate for uppercase
  structural labels.
- Use tabular numerals for dates, times, and other aligned numerical
  information where useful.
- Allow long titles and labels to wrap naturally. Do not truncate
  important content or force a heading onto one line.
- Keep long-form reading widths approximately 65–75 characters where
  practical; validate with the actual font and content.

### Hierarchy in practice

- Give each page one clear H1. Use heading levels to describe the
  content structure, not merely to obtain a particular size.
- Distinguish titles, structural labels, metadata, and body copy through
  their semantic roles rather than arbitrary page-specific styles.
- Keep dates and taxonomy compact without making essential information
  difficult to read. Test mixed English and Traditional Chinese text
  with the intended fallback fonts.

## 3. Capitalization

**Lowercase for identity and taxonomy. Uppercase for structure.
Sentence case for content and actions.**

| Element                            | Convention                         | Examples                                          |
| ---------------------------------- | ---------------------------------- | ------------------------------------------------- |
| Brand and event names              | lowercase                          | `sciwork`, `scisprint`                            |
| Homepage hero slogan               | lowercase                          | `science, code, and open source.`                 |
| Navbar links                       | lowercase                          | `events`, `projects`, `blog`, `about`             |
| Navbar CTA                         | lowercase                          | `join us`                                         |
| Index page H1                      | lowercase + red period             | `events.`, `projects.`, `blog.`, `about.`         |
| Event types                        | lowercase                          | `sprint`, `meetup`, `scitalks`, `training`        |
| Taxonomy and filter group labels   | lowercase                          | `type`, `year`, `status`                          |
| Structural labels                  | UPPERCASE                          | `UPCOMING EVENTS`, `PAST EVENTS`                  |
| Footer category labels             | UPPERCASE                          | `COMMUNITY`, `FOLLOW US`                          |
| Content section headings           | Sentence case                      | `About sciwork`, `What we build`, `Getting there` |
| TOC entries                        | Match their corresponding headings | `Agenda`, `Getting there`                         |
| Buttons and standalone actions     | Sentence case                      | `Register now`, `Sign up now`, `Load more`       |
| Standalone navigation links        | Sentence case                      | `Back to events`, `More about us`, `All projects` |
| Event, project, and article titles | Preserve authored casing           | `scisprint 2026 Nov in Taipei`                    |
| Proper nouns and acronyms          | Preserve canonical casing          | `GitHub`, `Discord`, `Python`, `API`              |

Body text follows normal English capitalization, with the exception of
the lowercase sciwork and scisprint names and other intentionally styled names.
Event types remain lowercase wherever they are presented as taxonomy,
including filters and detail-page metadata. Do not use a global
lowercase or uppercase transformation on authored content.

## 4. Color

**Color should communicate meaning rather than decoration.**

Use the default Tailwind CSS palette wherever possible. Prefer the
`neutral` family for grayscale colors rather than mixing `gray`,
`slate`, `zinc`, and `stone`.

The hex values below reference the Tailwind CSS v3 default palette.
Token names are the implementation reference; Tailwind v4 uses OKLCH
and some rendered values differ. Do not recreate a separate hardcoded
palette to force a version match. Verify contrast using the actual
installed version and rendered color pairs.

### Foundation

| Tailwind token | Hex (v3)  | Usage                               |
| -------------- | --------- | ----------------------------------- |
| `black`        | `#000000` | Navbar and hero background          |
| `neutral-950`  | `#0A0A0A` | Primary text, headings, footer      |
| `white`        | `#FFFFFF` | Main content surfaces, inverse text |
| `neutral-50`   | `#FAFAFA` | Secondary surfaces, when needed     |

### Brand and interaction

| Tailwind token | Hex (v3)  | Usage                                                                |
| -------------- | --------- | -------------------------------------------------------------------- |
| `red-600`      | `#DC2626` | Brand period, primary action background                              |
| `red-700`      | `#B91C1C` | Text links and active states on light surfaces, primary action hover |
| `red-500`      | `#EF4444` | Accent and active states on dark surfaces                            |

Reserve the decorative red period for the homepage hero and index page
titles. Do not append it to every heading. Normal punctuation in
authored text is unaffected.

### Event status

| Tailwind token | Hex (v3)  | Usage                                                  |
| -------------- | --------- | ------------------------------------------------------ |
| `green-700`    | `#15803D` | Upcoming event accents, registration button background |
| `green-800`    | `#166534` | Upcoming section labels, registration button hover     |

Green communicates an upcoming event or registration action, not an
event type. Do not assign individual accent colors to event categories.
Past event listings use the neutral palette; their registration actions
may retain green without implying that registration is still open.

### Supporting information

| Tailwind token | Hex (v3)  | Usage                                               |
| -------------- | --------- | --------------------------------------------------- |
| `neutral-700`  | `#404040` | Secondary body text                                 |
| `neutral-600`  | `#525252` | Metadata and supporting information                 |
| `neutral-500`  | `#737373` | Auxiliary labels on light surfaces                  |
| `neutral-400`  | `#A3A3A3` | Secondary text on dark surfaces                     |
| `neutral-300`  | `#D4D4D4` | Strong decorative dividers and subtle field borders |
| `neutral-200`  | `#E5E5E5` | Subtle decorative dividers                          |
| `neutral-800`  | `#262626` | Dividers on dark surfaces                           |

Subtle divider colors are not automatically suitable for control
boundaries. When a border is necessary to identify a control, use a
sufficiently contrasting color (for example, `neutral-500` on white),
or another accessible visual treatment.

### External brand colors

| Semantic token  | Hex       | Usage                             |
| --------------- | --------- | --------------------------------- |
| Discord blurple | `#5865F2` | Discord-related action background |
| Discord hover   | `#4752C4` | Discord-related action hover      |

Discord colors are intentional exceptions to the Tailwind default
palette. Keep them in a shared component or semantic token rather than
repeating arbitrary hex values. Use them only for Discord-related
actions and verify contrast for the actual foreground/background
combination; darken the background if necessary for text readability.

### Color accessibility

- Target WCAG AA: at least 4.5:1 for normal text, 3:1 for large text,
  and 3:1 for essential control boundaries and graphical information
  where applicable.
- Never rely on color alone to communicate status, selection, or
  interactivity. Pair color with labels, indicators, or other
  meaningful cues.
- Use context-appropriate hover, focus, and disabled states; do not
  apply a single shade change indiscriminately to light and dark
  surfaces.
- Avoid decorative gradients and unnecessary accent colors.

## 5. Buttons, links, and actions

Use IBM Plex Mono for all text-labeled buttons, standalone CTAs, and
standalone navigation actions. Inline links within prose inherit the
surrounding font.

| Property             | Convention                                              |
| -------------------- | ------------------------------------------------------- |
| Font family          | `font-mono` (IBM Plex Mono)                             |
| Font size            | `text-sm` mobile, `text-base` desktop                   |
| Font weight          | `font-medium` (500)                                     |
| Letter spacing       | `tracking-normal`                                       |
| Line height          | Approximately 1.5                                       |
| Capitalization       | Sentence case; navbar CTA uses lowercase                |
| Filled button radius | `rounded-lg` (8px with the default scale)               |
| Touch target         | Aim for at least 44 × 44 CSS px for standalone controls |
| Icon size            | Typically 16–18px; align consistently with the label    |

| Action                             | Default                          | Hover                                        |
| ---------------------------------- | -------------------------------- | -------------------------------------------- |
| Primary (e.g. `explore events`)    | `bg-red-600 text-white`          | `bg-red-700`                                 |
| Registration (e.g. `Register now`) | `bg-green-700 text-white`        | `bg-green-800`                               |
| Discord (e.g. `join us`)           | `#5865F2` with white text        | `#4752C4`                                    |
| Standalone text link               | `text-red-700` on light surfaces | Underline or a stronger accessible treatment |

Use filled actions for prominent tasks and plain text links for
secondary navigation. Do not make every link a filled button. Keep
icon direction meaningful: forward for navigation, back for return
links, and down for loading or revealing more content where
appropriate.

- Use semantic links for navigation and buttons for actions that
  change state.
- Keep padding, icon alignment, and component states consistent
  through shared action styles.
- Inline prose links should have a recognizable non-color cue, such as
  an underline.
- Avoid unnecessary all-caps labels, pill shapes, shadows, gradients,
  and animation.

### Interaction states

- Give interactive elements recognizable default, hover, and keyboard
  focus states. Hover must not be the only way to discover an action.
- Make disabled controls visibly distinct and explain unavailable
  actions when the reason is not clear. Do not use a disabled state to
  imply registration closure without an authoritative source.
- Use a meaningful accessible name for each action, including icon-only
  controls. Link text should identify its destination without relying
  on nearby visual decoration.
- Mark the current page or selection semantically as well as visually.
  Navbar links use red and a stronger font weight without an underline;
  keep keyboard focus visible and distinct from the active state.

## 6. Layout and composition

Favor flat editorial layouts, consistent alignment, generous but
purposeful whitespace, and subtle dividers.

- Preserve the existing responsive container and spacing system. Align
  index page titles and primary content across pages.
- Maintain a clear distinction between index pages, listing entries,
  and long-form detail pages.
- Use real community photography rather than generic stock imagery or
  decorative illustrations. Choose crops that preserve the important
  subjects.
- Prefer flat lists over decorative cards for chronological archives
  and structured information.
- Keep venue names concise in event listings; place full addresses on
  detail pages. Preserve complete historical data.
- Avoid unnecessary bento grids, glass effects, excessive rounding,
  decorative badges, and floating UI.

### Page roles

- **Homepage:** an invitation to the community; see the homepage pattern
  below.
- **Index pages:** provide direct, scannable access to events,
  projects, and articles; see the listing patterns below.
- **Detail pages:** prioritize readable event, article, or project
  content. Event titles should not compete with the homepage hero in
  visual scale.
- **About:** explain the community, its original philosophy, and
  activities before introducing the organizers. Preserve the existing
  organizer biographies and community photography. Introductory prose may
  use the full content container. Organizer dividers run continuously
  across the name and biography columns.
- **404:** clearly identify the missing page and provide a useful route
  back to the site. Follow the metadata and indexing rules in section 8.

### Homepage pattern

1. Lead with the distinctive hero, a clear community proposition, and
   a relevant primary action. Keep the Matrix background subordinate
   to readable foreground content.
2. Feature upcoming events when available. Give each event a clear
   title, date, concise venue, and a link to its details. Provide a
   route to the events index rather than duplicating the full archive.
3. Introduce sciwork briefly and link to About for the full story.
4. Present What we build and relevant paths to projects or community
   participation. Use real content rather than decorative placeholders.

If there are no upcoming events, use a concise, truthful empty state
and retain a useful route to the events index. Do not invent events or
hide other homepage content to fill the space.

### Index and listing patterns

- Start each index with its lowercase H1 and red period. Follow with a
  short introduction only when it helps visitors understand the page.
- Use consistent alignment and spacing for entries. Make titles the
  primary entry points, with secondary metadata subordinate to them.
- On the events index, distinguish upcoming and past events with
  explicit section labels. Show useful dates, types, and concise venue
  names; retain access to historical events and their details.
- On projects and blog indexes, use titles and concise descriptions or
  relevant metadata to support scanning. Preserve authored titles and
  avoid forcing unrelated content into identical cards.
- Where filters or incremental loading are used, label controls and
  expose selected and loading states. Offer a useful empty result and a
  way to adjust or clear filters. Keep the content accessible without
  relying on color or animation.

### Detail and long-form patterns

- Begin with a clear title and relevant metadata. Use a predictable
  reading order from summary to sections and supporting information.
- For events, keep date, time, venue, registration, and agenda easy to
  find when provided. Show full venue and address details where useful.
  Preserve registration links for past events as specified in section 8.
- For articles and projects, retain authored prose, images, and useful
  context. Use headings, lists, code, and tables according to their
  meaning. Provide a clear route back to the related index.
- Use a desktop TOC only where the content warrants one; follow the TOC
  behavior in section 7.
- Do not add empty sections, invented summaries, or decorative metadata
  merely to make every detail page look the same.

### Shared page frame

Use a consistent site header, primary navigation, main content region,
and footer. Align the page frame with the responsive container. Keep
footer links and community destinations legible and clearly grouped.
The frame should support page content, not compete with it.

## 7. Responsive design and navigation

Adapt the interface to the needs of the viewport instead of
reproducing every desktop feature on mobile.

- Keep the desktop TOC as a quiet sidebar using IBM Plex Mono at 14px,
  normal tracking, regular weight, and the existing red active
  indicator.
- Keep the TOC hidden on mobile and tablet using the existing desktop
  layout breakpoint. Do not introduce a collapsible, floating, or
  replacement mobile TOC, hide content, or disrupt heading structure.
- Use clear section headings to support natural vertical reading on
  smaller screens.
- Keep mobile navigation and filters simple, with accessible controls
  and clear expanded, collapsed, and selected states.
- Allow long event titles, translated text, labels, and metadata to
  wrap without horizontal overflow.
- Preserve the existing responsive layout unless a specific usability
  issue warrants a change.

### Viewport behavior

- At narrow widths, use a single reading column and preserve comfortable
  side padding. Let lists and metadata stack in their natural order.
- At wider widths, use available space for a stable content column and,
  where appropriate, the desktop TOC. Do not stretch long-form text
  beyond a comfortable reading measure merely to fill the viewport.
- Size images within their containers and preserve meaningful subjects
  when cropping. Keep controls reachable and prevent ordinary text from
  requiring horizontal scrolling.
- Test at the existing layout breakpoints and at intermediate widths;
  content, not a particular device model, should determine whether a
  layout remains usable.

### Navigation and TOC behavior

- The site navigation should identify the current page and remain usable
  with keyboard and touch. A mobile menu, when present, needs a labeled
  control and an accurate expanded state.
- A desktop TOC should use the actual section labels and link to stable
  heading anchors as ordinary links. Indicate the current section
  without relying only on red; keep focus visible and do not obscure
  the target heading.

## 8. Content and formatting

Use English for site-authored interface text, headings, and general
copy. Preserve original proper names, venue names, event titles,
biographies, and other authored content in their appropriate language
and casing.

- Use direct, natural language appropriate for researchers and
  engineers. Avoid generic marketing copy, inflated claims, and
  unnecessary rewriting.
- Use `YYYY/MM/DD` for compact dates and 24-hour time for event
  metadata. Use an en dash for time ranges, for example
  `19:00 – 21:00`. Show the date and time once each; do not repeat a
  date already included in a time range. Preserve the event's stated
  timezone when provided.
- Use a human-readable date on detail pages when appropriate, for
  example `Friday, December 18, 2026`.
- Keep metadata concise and meaningful; do not remove useful
  information simply to achieve visual uniformity.
- Preserve registration information and links regardless of event date.
  Never infer that registration is closed from the date alone; show a
  closed state only when the authoritative event content says so.
- Preserve authored casing and natural-language typography in reading
  tables. Use uppercase structural labels and monospace time or numerical
  fields where their meaning is known, not for every header or first column.
- Preserve authored content when refining the interface. Changes to
  content should serve a specific editorial or information
  architecture goal.

### Public metadata and SEO

Treat metadata and crawl resources as public-facing parts of the site.
Generate them from the same authoritative content and production URL
configuration as the page; do not maintain conflicting copies.

Use the same title for the browser, Open Graph, and Twitter metadata:

- Homepage: `sciwork`.
- Navbar index pages and cookie policy: the lowercase page name with a
  period, followed by ` | sciwork`, for example `events. | sciwork` and
  `cookie policy. | sciwork`.
- Detail pages: the exact authored MDX title, without a site suffix or
  added topics.
- 404 page: `Page not found`.

| Resource | Requirements |
| -------- | ------------ |
| Browser title | Use the title convention above for each public page. |
| Description | Use concise, factual plain text that reflects the visible page. Prefer a complete sentence when practical. Avoid markup, fabricated claims, and the same generic description on every detail page. |
| Canonical | Provide an absolute canonical URL for each indexable public page, using its preferred production URL. Avoid query, preview, and duplicate variants unless they are the preferred URL. |
| Open Graph | Supply appropriate `og:title`, `og:description`, `og:type`, `og:url`, and `og:image` values. Match the canonical URL and page content; use an appropriate site or page image and image alternative text. |
| Twitter cards | Supply an appropriate `twitter:card`, title, description, and image, with image alternative text. Keep the preview consistent with the page and Open Graph metadata. |
| Favicon | Provide a recognizable site icon with valid references and supported formats or sizes. Check its appearance in browser tabs and against light and dark backgrounds. |
| `robots.txt` | Serve a valid production crawl policy and reference the production sitemap. Do not accidentally block public pages or treat robots rules as access control. |
| Sitemap | Provide a valid sitemap of canonical, indexable public URLs on the production domain. Exclude redirects, error pages, and intentionally non-indexable pages. Keep it current with published content. |

Social image URLs should be absolute, publicly accessible, and suitable
for sharing. For blog details, use an existing Flickr image from the
article when available; otherwise use the brand image `/sciworkbkg.webp`.
Use the brand image for other pages unless a suitable page image is
available. Provide meaningful alt text; for a blog image, describe the
image when its content is known, or identify it as an image from the
named post when only the image URL is available. Use `https://sciwork.dev`
as the production origin, `website` for ordinary pages and events, `article`
for blog posts, and `summary_large_image` for Twitter cards. Include the
`sciwork` Open Graph site name. Give the 404 `noindex`.
Prevent deployment previews from being indexed; canonical URLs and robots
rules alone do not guarantee this. Verify actual previews and HTTP responses rather than
assuming that tags alone guarantee a particular search or social result.
Apply any deliberate indexing restrictions consistently across robots
directives, canonical links, and sitemap inclusion.

## 9. Accessibility and interaction

Target WCAG 2.2 AA for new and changed work. Use semantic HTML first;
ARIA supplements native semantics and should not replace working
keyboard behavior. Validate against the actual rendered interface.

- Preserve semantic landmarks and logical heading order. Use the main
  landmark for the page's primary content, including the homepage
  hero.
- Provide a skip-to-content link and clear, visible keyboard focus.
- Ensure menus, filters, links, buttons, and desktop TOC navigation
  can be used with a keyboard and assistive technology.
- Use meaningful labels and accurate current, expanded, and selected
  states.
- Keep the Matrix animation subdued and respect
  `prefers-reduced-motion`. Avoid unnecessary scroll animations and
  motion.
- Check text contrast, zoom, wrapping, touch targets, and responsive
  layouts with real content.

### Practical checks

- Navigate from the skip link through the header, main content, and
  footer using only a keyboard. Focus order should follow the visual
  reading order, and focus must not be hidden by sticky content.
- Test menus, filters, and other stateful controls for accessible names,
  state announcements, and predictable operation. Do not trap focus
  except in a correctly implemented modal that provides a way to exit.
- Associate form labels, instructions, and errors with their controls.
  Identify errors in text and provide a useful way to correct them.
- Give informative images meaningful alternative text and decorative
  images empty alternative text. Do not repeat surrounding prose in
  image descriptions without a reason.
- Check reflow at a 320 CSS-pixel viewport and text at 200% zoom. Keep
  content and controls available without two-dimensional scrolling,
  except where the content itself requires it, such as a data table.
- Use semantic tables for tabular data, not layout. Use captions when
  needed for context and `th` with appropriate `scope` or explicit
  associations for complex headers.
  If horizontal scrolling is necessary, make the scroll region
  discoverable and keyboard accessible without separating headers from
  their data.
- Check normal and large text contrast, control boundaries, focus
  visibility, and non-text indicators against their actual backgrounds.
  Aim for 44 × 44 CSS px touch targets; meet applicable WCAG 2.2 target
  size requirements even where the larger target is not practical.
- Respect reduced-motion settings and provide controls for moving
  content where required. Automated checks help find issues but do not
  replace keyboard, screen-reader, and visual review.

## 10. Implementation and review

Reuse existing components, Tailwind utilities, and shared semantic
design tokens. Keep the implementation simple and avoid new
dependencies or abstractions without a demonstrated need.

### Source of truth

- Authored event, project, article, and community content governs its
  facts, language, links, and historical record. A date can determine
  chronological grouping, but not registration closure. Do not invent
  details, status, or metadata to satisfy a visual pattern.
- Shared components and styles govern repeated presentation; shared
  tokens govern reusable visual values. Prefer updating the shared
  source over creating page-specific copies.
- Production URL configuration governs canonical and social URLs and
  sitemap entries. Page-specific metadata should derive from the same
  content as the visible page, with a truthful fallback where needed.
- This document governs design intent. If it conflicts with the actual
  content or implementation, verify the intended change rather than
  assuming either that the feature already exists or that the content
  should be rewritten.

### Implementation guidance

- Treat the typography roles, casing conventions, semantic color
  assignments, and desktop-only TOC as shared design rules.
- Keep numeric type sizes and spacing in a shared theme or stylesheet.
  The type scale in this document is a recommended starting point, not
  a reason to override every component individually.
- Prefer existing Tailwind tokens and utilities over arbitrary values.
  Reuse shared styles and components; avoid overdesign. Use semantic
  tokens for intentional exceptions such as Discord colors.
- Test representative homepage, index, detail, and article layouts on
  desktop and mobile before finalizing global changes.
- Document intentional exceptions rather than silently introducing
  page-specific design rules.

When reviewing a change, ask whether it improves clarity, hierarchy,
accessibility, or consistency; whether it preserves sciwork's existing
identity; and whether the same result could be achieved with less
visual or implementation complexity.

Scope review and verification to the pages and shared components the
change affects. Check representative pages when a shared rule changes;
do not treat this document as a mandate to redesign unrelated pages.

### Representative review checklist

Use the relevant checks for the change. For shared changes, sample the
homepage, events/projects/blog indexes, an upcoming and a past event,
an article or project detail, and About as applicable.

- [ ] Check desktop, tablet, and mobile layouts, including long titles,
      mixed-language content, empty states, and narrow widths.
- [ ] Check hierarchy, typography, palette, spacing, and the page's
      intended role against the shared conventions.
- [ ] Check navigation, focus, keyboard operation, link names, current
      states, contrast, reduced motion, and semantic headings and tables.
- [ ] Check event facts and registration links against their source,
      including a past event; do not infer registration closure.
- [ ] Inspect rendered titles, descriptions, canonical and social tags,
      icon references, `robots.txt`, and sitemap entries when affected.
      Verify production URLs and representative social images.
- [ ] Check desktop TOC anchors and active state where present. Confirm
      mobile and tablet reading works without a replacement TOC.
- [ ] Record intentional exceptions and any checks not performed. Do
      not expand the change into an unrelated redesign.

Every design decision should serve a clear purpose.
