# Spec: Academic Content Separation & Compact Figures

**Capability ID:** `academic-content`  
**Capability map:** [CAPABILITY-MAP.md](./CAPABILITY-MAP.md)  
**Depends on:** `visual-shell`

## Objective

Separate formal **Publications** (`manuscript`, `preprint`) and academic **Contributions**
(`poster`, `talk`, `workshop`, `school`) into dedicated bilingual navigation destinations, add
accessible year/topic and contribution-type filters with clear selected states, redesign
publication cards for compact right-side figures, and hide the existing self-created schematic SVGs
until supplied paper/poster figures are available.

## User and Success

Admissions committees, supervisors, and collaborators can immediately distinguish peer-reviewed
manuscripts/preprints from conference posters, invited talks, workshops, and schools in both
English and Spanish, filter each list smoothly without page reloads, and copy BibTeX entries with
localized confirmation feedback.

## Requirements

1. **Separate Navigation Destinations (EN & ES):**
   - `/publications` and `/es/publications` list `showOnSite: true` records with `kind` in
     `["manuscript", "preprint"]`.
   - `/contributions` and `/es/contributions` list `showOnSite: true` records with `kind` in
     `["poster", "talk", "workshop", "school"]`.
   - Add `Contributions` / `Contribuciones` right after `Publications` / `Publicaciones` in both
     desktop and mobile navigation inside `src/components/Header.astro`.
2. **Publications Year & Topic Filtering:**
   - Provide **Year** (`All` + unique descending years) and **Topic** (`All` + unique non-kind topic
     tags) filter controls on `/publications` and `/es/publications`.
   - Combine active Year and Topic filters with logical `AND`, maintain a visible selected-filter
     state (`.active-filter` + `aria-pressed`), show a live visible count, and display a localized
     empty-state message with a one-click reset button when zero items match.
3. **Contributions Type Filtering:**
   - Retain contribution-type filters (`All`, `Posters`, `Talks`, `Workshops`, `Schools`) on
     `/contributions` and `/es/contributions` with the same high-contrast `.active-filter` state,
     `aria-pressed`, and localized empty-state fallback.
4. **Compact Right-Side Figures & Hidden Schematics:**
   - Update `src/components/PublicationCard.astro` so figures render **only** when
     `figure.kind === "paper-figure"`. Existing `figure.kind === "schematic"` SVGs remain preserved
     in `archive/data/publications.yaml` and `public/images/figures/` without being rendered on the
     live site.
   - When a `paper-figure` is supplied, render it as a compact right-side thumbnail
     (`md:grid-cols-[minmax(0,1fr)_220px]`) with `aspect-[4/3] object-contain` and an optional
     caption underneath. When absent, let card copy span the full column width cleanly.
   - Localize card action labels (`View record ↗` / `Ver registro ↗`, BibTeX copy confirmation with
     automatic reset).

## Boundaries

- **Always:** Keep all routes statically generated; preserve EN/ES parity and all existing
  `archive/data/*.yaml` schemas; keep `tests/archive.test.ts`, `tests/cv-generator.test.ts`, and
  `tests/build-seo.test.ts` green.
- **Never:** Render self-created `*-schematic.svg` files in built HTML or fabricate replacement
  scientific figures; modify Vercel Analytics integrations.

## Success Criteria

- `/publications`, `/es/publications`, `/contributions`, and `/es/contributions` all build with
  unique titles, canonical URLs, `hreflang` alternates, and sitemap entries.
- No built HTML page references `*-schematic.svg`.
- Publications year/topic filters and Contributions type filters highlight selected buttons clearly
  in both dark and light themes.
- `npm run check`, `npm run lint`, `npm run build`, and `npm test` pass.
