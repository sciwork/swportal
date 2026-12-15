# sciwork Design Principles

> Distinctive in identity. Quiet in presentation. Clear in purpose.

This document defines the visual language and interface conventions of
the sciwork website. It is a reference for contributors and coding
agents, not a requirement to redesign existing pages.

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
| Event / project listing title |   24px |    30px |
| Body text                     |   16px |    18px |
| Navbar                        |   14px |    16px |
| Buttons and standalone CTAs   |   14px |    16px |
| Table of contents             | Hidden |    14px |
| Date and time                 |   14px |    16px |
| Compact metadata              |   12px |    14px |
| Structural labels             |   12px |    14px |

Preserve the existing fluid hero scale and composition. The proposed
index title and listing title sizes should be validated against the
Projects and Blog layouts before being treated as final. Homepage
featured events may retain their more prominent existing title
treatment.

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
| Buttons and standalone actions     | Sentence case                      | `Register now`, `Load more`                      |
| Standalone navigation links        | Sentence case                      | `Back to events`, `More about us`, `All projects` |
| Event, project, and article titles | Preserve casing except brand names | `scisprint 2026 Nov in Taipei`                    |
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
event type. Do not assign individual accent colors to event
categories. Past events use the neutral palette.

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
- Provide visible keyboard focus and accessible names for icon-only
  controls. Avoid unnecessary all-caps labels, pill shapes, shadows,
  gradients, and animation.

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

- **Homepage:** an invitation to the community. Preserve the
  distinctive hero and subdued Matrix background. Feature upcoming
  events, a concise introduction to sciwork with a link to About, and
  the existing What we build content.
- **Index pages:** provide direct, scannable access to events,
  projects, and articles. Use lowercase page titles with the red
  period and consistent list patterns where appropriate.
- **Event detail:** prioritize the event title, date, time, venue,
  registration, agenda, and readable content. The title should not
  compete with the homepage hero in visual scale.
- **About:** explain the community, its original philosophy, and
  activities before introducing the organizers. Preserve the existing
  organizer biographies and community photography.

## 7. Responsive design and navigation

Adapt the interface to the needs of the viewport instead of
reproducing every desktop feature on mobile.

- Keep the desktop TOC as a quiet sidebar using IBM Plex Mono at 14px,
  normal tracking, regular weight, and the existing red active
  indicator.
- Keep the TOC hidden on mobile and tablet using the existing desktop
  layout breakpoint. Do not introduce a collapsible, floating, or
  replacement mobile TOC.
- Use clear section headings to support natural vertical reading on
  smaller screens.
- Keep mobile navigation and filters simple, with accessible controls
  and clear expanded, collapsed, and selected states.
- Allow long event titles, translated text, labels, and metadata to
  wrap without horizontal overflow.
- Preserve the existing responsive layout unless a specific usability
  issue warrants a change.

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
  `19:00 – 21:00`.
- Use a human-readable date on detail pages when appropriate, for
  example `Friday, December 18, 2026`.
- Keep metadata concise and meaningful; do not remove useful
  information simply to achieve visual uniformity.
- Preserve authored content when refining the interface. Changes to
  content should serve a specific editorial or information
  architecture goal.

## 9. Accessibility and interaction

- Preserve semantic landmarks and logical heading order. Use the main
  landmark for the page's primary content, including the homepage
  hero.
- Provide a skip-to-content link and clear, visible keyboard focus.
- Ensure menus, filters, links, buttons, and desktop TOC navigation
  can be used with a keyboard and assistive technology.
- Use meaningful labels, appropriate alternative text, and accurate
  current, expanded, and selected states.
- Keep the Matrix animation subdued and respect
  `prefers-reduced-motion`. Avoid unnecessary scroll animations and
  motion.
- Check text contrast, zoom, wrapping, touch targets, and responsive
  layouts with real content.

## 10. Implementation and review

Reuse existing components, Tailwind utilities, and shared semantic
design tokens. Keep the implementation simple and avoid new
dependencies or abstractions without a demonstrated need.

- Treat the typography roles, casing conventions, semantic color
  assignments, and desktop-only TOC as shared design rules.
- Keep numeric type sizes and spacing in a shared theme or stylesheet.
  The type scale in this document is a recommended starting point, not
  a reason to override every component individually.
- Prefer existing Tailwind token names over arbitrary values. Use
  semantic tokens for intentional exceptions such as Discord colors.
- Keep SEO and social metadata accurate: descriptions should be plain
  text, and canonical and Open Graph URLs should resolve to the
  production domain.
- Test representative homepage, index, detail, and article layouts on
  desktop and mobile before finalizing global changes.
- Document intentional exceptions rather than silently introducing
  page-specific design rules.

When reviewing a change, ask whether it improves clarity, hierarchy,
accessibility, or consistency; whether it preserves sciwork's existing
identity; and whether the same result could be achieved with less
visual or implementation complexity.

Every design decision should serve a clear purpose.
