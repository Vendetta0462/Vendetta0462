# Spec: Visual Shell & Identity Sidebar

**Capability ID:** `visual-shell`  
**Capability map:** [CAPABILITY-MAP.md](./CAPABILITY-MAP.md)

## Objective

Replace the initial navy/slate visual shell with a distinctive dark purple/lavender
scientific-editorial theme (with a harmonious light mode counterpart), a
loaded editorial font pairing, the `N.M-M` logo mark, a full-color portrait, and
a persistent identity/contact sidebar that adapts into a compact header strip on
mobile viewports.

## User and Success

Visitors (admissions committees, research supervisors, collaborators) immediately
experience a cohesive, memorable academic identity across every route in both
English (`/`) and Spanish (`/es/`), with one-click access to public emails,
ORCID, Google Scholar, GitHub, LinkedIn, and the downloadable PDF CV without
scrolling back to the footer.

## Requirements

1. **Color Palette:**
   - Replace the navy/slate CSS custom properties in `src/styles/global.css` with
     a dark purple/lavender palette for `.dark` (`#0d0a16` canvas, `#151024`
     surface, `#d8b4fe` / `#c084fc` lavender accents) and a matching soft-violet
     light palette for `:root`.
   - Maintain clear text contrast (WCAG AA) for primary, secondary, muted, and
     link/button states in both light and dark themes.
2. **Typography:**
   - Load a distinctive serif + sans + monospace pairing (`Fraunces` for
     headings, `Plus Jakarta Sans` for body copy, `JetBrains Mono` for
     eyebrows/metadata) in `src/layouts/BaseLayout.astro` via Google Fonts with
     `display=swap`, and bind them in `src/styles/global.css`.
3. **Brand Mark & Navigation:**
   - Update the header logo mark in `src/components/Header.astro` from `NM.` to
     `N.M-M`.
   - Ensure navigation links remain accessible on mobile viewports as well as
     desktop.
4. **Full-Color Portrait:**
   - Remove `grayscale` from every portrait `<Image />` across the site so the
     portrait renders in full natural color.
5. **Persistent Identity & Contact Sidebar:**
   - Create `src/components/IdentitySidebar.astro` and render it inside
     `src/layouts/BaseLayout.astro` alongside `<main>`.
   - On desktop (`lg`+), render as a sticky left rail displaying the color
     portrait, `Nicolas Mantilla Molina`, localized location and status/headline,
     public emails (`showOnSite: true`), academic/social links (ORCID, Google
     Scholar, GitHub, LinkedIn), and a PDF CV download link.
   - On mobile/tablet (`< lg`), render as a compact horizontal identity card
     above main content without overflowing narrow viewports.
   - Mark the sidebar `.no-print` so printed CVs remain clean, and never expose
     private contact details (phone number).

## Boundaries

- **Always:** Keep all routes statically generated; preserve EN/ES parity and
  all existing `archive/data/*.yaml` schemas; omit private phone numbers.
- **Never:** Introduce `grayscale` back onto the portrait; alter analytics
  integrations; break `tests/build-seo.test.ts` or `tests/archive.test.ts`.

## Success Criteria

- `N.M-M` mark appears in the header on all EN and ES pages.
- Dark mode renders the purple/lavender palette and light mode renders its
  matching light counterpart.
- Loaded `Fraunces`, `Plus Jakarta Sans`, and `JetBrains Mono` fonts apply to
  headings, body, and metadata.
- Portrait renders in full color everywhere.
- Persistent sidebar is visible on desktop and compact on mobile with working
  contact/profile links.
- `npm run check`, `npm run lint`, `npm test`, and `npm run build` pass, and
  rendered pages are visually verified in desktop and mobile viewports.

