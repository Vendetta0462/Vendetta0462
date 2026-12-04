# Spec: Concise Home Experience & Accessible Motion

**Capability ID:** `home-experience`  
**Capability map:** [CAPABILITY-MAP.md](./CAPABILITY-MAP.md)  
**Depends on:** `visual-shell`, `academic-content`

## Objective

Turn the bilingual Home page (`/` and `/es/`) into a concise, scannable academic overview:
integrate the research & background narrative directly into the introduction, trim selected
research previews to the first summary paragraph, add responsive hover/focus feedback to
technology controls, and introduce restrained, progressive-enhancement transitions that respect
`prefers-reduced-motion`.

## User and Success

Visitors land on a calm, editorial overview that communicates identity, trajectory, flagship
research, selected publications, and technical capabilities without scrolling through redundant
walls of text. Full bullet lists, methods, and complete biographical context remain one click away
on `/research`, `/publications`, `/contributions`, and `/cv`.

## Requirements

1. **Integrated Introduction & Concise Home Structure:**
   - Preserve the approved hero layout with `showSidebar={false}`, color portrait strictly beside
     the name above the fold on mobile, inline `ProfileLinkButtons`, and primary/secondary CTAs.
   - Integrate a concise research & background excerpt directly into the introduction (drawing
     from `profile.shortBio` and an expandable/integrated `profile.narrative` summary with a link
     to the full background on `/cv`).
   - Remove the redundant bottom `Research & background` section and fix the duplicate `03 /`
     numbering so Home presents three crisp numbered overview sections:
     - `01 / Selected research` (`Investigación seleccionada`)
     - `02 / Selected publications` (`Publicaciones seleccionadas`) with links to both
       `/publications` and `/contributions`
     - `03 / Technical stack` (`Herramientas técnicas`)
   - Share a single `src/components/HomePage.astro` component across `src/pages/index.astro` and
     `src/pages/es/index.astro` to keep English and Spanish layouts in lockstep.
2. **Shortened Selected Research Previews:**
   - Add a `preview?: boolean` prop to `src/components/ResearchCard.astro` (default `false` so
     `/research` and `/es/research` keep full bullets and methods).
   - When `preview={true}` on Home, render only the period, role, institution/location, and the
     **first summary paragraph** (`item.summary`)—omitting detailed bullet lists and method tag
     clusters.
3. **Technology Control Hover & Detail Feedback:**
   - Upgrade `src/components/SkillGroup.astro` items (`.skill-item`) with restrained, crisp hover
     and keyboard focus feedback (subtle border accent, surface shift, `-1px` vertical lift, and
     primary text contrast in `<= 180ms`).
   - Surface optional `detail` text cleanly on items that carry proficiency or library metadata
     (e.g., `Python`, spoken languages) via inline secondary copy or accessible `title` attributes.
4. **Restrained, Accessible Transitions:**
   - Add smooth compositor-only transitions (`opacity`, `transform`) for micro-interactions and
     progressive-enhancement section reveal (`.reveal-section`), initialized only when JavaScript
     runs and `prefers-reduced-motion` is not `reduce`.
   - Ensure static HTML renders with `opacity: 1` by default (zero-latency content availability,
     full no-JS readability, and clean printing).
   - Disable transitions and reveal motion under `@media (prefers-reduced-motion: reduce)`.

## Boundaries

- **Always:** Keep all routes statically generated; preserve EN/ES parity; maintain existing
  navbar monogram sizing, sticky navbar, back-to-top button, and `showSidebar={false}` on Home.
- **Never:** Hide content permanently if JavaScript is disabled; animate layout geometry on scroll
  or hover; alter Vercel Analytics/SpeedInsights integrations; duplicate private contact data.

## Success Criteria

- Home (`/`, `/es/`) has no duplicate section numbers and no separate bottom `Research &
background` block.
- Selected research cards on Home show only the first summary paragraph, while `/research` and
  `/es/research` still show full bullet lists and method tags.
- `SkillGroup` items respond visibly to hover/focus and settle within 180ms.
- `prefers-reduced-motion: reduce` disables transitions and reveal animations.
- `npm run check`, `npm run lint`, `npm run build`, and `npm test` all pass.
