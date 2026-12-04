# Nicolas Mantilla Molina — Academic Site & Career Archive

Bilingual (English `/` and Spanish `/es/`) Astro 5 static academic website, master career archive, and GitHub profile automation for Nicolas Mantilla Molina (`https://nicolasmantillamolina.vercel.app`, deployed on Vercel).

The root `README.md` serves as the public GitHub profile page; this file is the single consolidated technical and maintainer reference for the site.

## Tech Stack

- **Framework:** Astro 5 (`output: "static"`, strict TypeScript, built-in `i18n` routing, `<Image />` optimization, `<ClientRouter />` view transitions)
- **Styling:** Tailwind CSS 4 (`@import "tailwindcss";` + `@custom-variant dark`) with custom CSS tokens in `src/styles/global.css`
- **Data & Validation:** YAML master archive (`archive/data/*.yaml`) parsed with `js-yaml` and strictly validated with Zod (`src/lib/archive.ts`)
- **Math Rendering:** KaTeX (`katex` compile-time rendering via `src/lib/text.ts`)
- **SEO & Analytics:** `@astrojs/sitemap`, canonical/hreflang links, `Person` & `ProfilePage` JSON-LD (`src/lib/seo.ts`), `@vercel/analytics`, `@vercel/speed-insights`
- **CV Generation:** Deterministic LaTeX generator (`scripts/generate-cv.ts`) with automated EN/ES PDF compilation via GitHub Actions (`.github/workflows/build-cv.yml`)
- **Quality:** Vitest (`tests/`), ESLint, Prettier (`prettier-plugin-astro`), `astro check`, and `tsc --noEmit`

## Routes & Information Architecture

Every public route is statically generated in both English (default) and Spanish (`/es/`):

| English          | Spanish             | Purpose                                                                                                                               | Sidebar |
| ---------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `/`              | `/es/`              | Concise overview: hero + portrait, rotating Selected Research cards, Selected Publications, and 4-panel interactive Technical Stack   | Hidden  |
| `/research`      | `/es/research`      | Full research timeline with detailed bullet lists and method tags                                                                     | Visible |
| `/publications`  | `/es/publications`  | Manuscripts and preprints (`publications.yaml`) with combinable Year + Topic filters, active states, empty-state reset, and BibTeX    | Visible |
| `/contributions` | `/es/contributions` | Posters, talks, workshops, and schools (`contributions.yaml`) with type filters (`All`, `Posters`, `Talks`, `Workshops`, `Schools`)   | Visible |
| `/outreach`      | `/es/outreach`      | Outreach, teaching, leadership, and citizen science initiatives                                                                       | Visible |
| `/cv`            | `/es/cv`            | Live printable web CV (including full Research & Background narrative), inline profile icon links, and localized PDF download buttons | Hidden  |

First-visit visitors are redirected to `/es/` or `/` based on `navigator.languages` / `navigator.language`, while manual `EN | ES` toggles in the header persist their preference in `localStorage`.

## Visual Shell, Branding & Motion

- **Theme:** Dark mode is the default (`<html class="dark">`) with a light-mode toggle persisted in `localStorage` and re-applied across view transitions (`astro:after-swap`).
  - Dark palette: `#0d0917` canvas, `#151026` surface, `#1f1738` subtle, `#312554` border, `#d8b4fe` / `#c084fc` lavender accents.
  - Light palette: `#faf8ff` canvas, `#ffffff` surface, `#f1ecfa` subtle, `#dfd5f2` border, `#4c1d95` / `#6d28d9` violet accents.
- **Typography:** `Fraunces` (editorial serif headings), `Plus Jakarta Sans` (body copy), and `JetBrains Mono` (eyebrows, dates, tabular metadata), loaded with `display=swap`.
- **Brand mark & icons:** Inline editorial serif `N. / M-M` SVG monogram (`src/components/BrandMark.astro`), adaptive `public/favicon.svg`, and `180×180` `public/apple-touch-icon.png`.
- **Portrait:** Full-color portrait (`src/assets/portrait.jpg`), positioned strictly beside the name above the fold on mobile Home.
- **Navigation & shell:**
  - Sticky translucent header (`sticky top-0 z-40`, anchored via `transition:name="site-header"`) with single-row desktop nav, wrapped mobile nav, locale switch, and theme toggle.
  - Persistent responsive `IdentitySidebar.astro` on content pages (`lg:sticky lg:top-24` on desktop, compact collapsible strip on mobile, `.no-print`). Hidden on Home and CV, where `ProfileLinkButtons.astro` displays inline ORCID, Google Scholar, GitHub, and LinkedIn icon buttons.
  - Minimalistic floating back-to-top button in the bottom-right corner that appears after scrolling past `320px`.
- **Transitions & progressive animation:**
  - Astro `<ClientRouter />` cross-fades `<main>` (`transition:name="page-content"`) between tabs while keeping the site 100% static; all interactive scripts re-bind on `astro:page-load`.
  - Home **Selected Research** renders the 3 featured items in `preview` mode (first summary paragraph only) as an auto-alternating spotlight deck (`5.5s` hairline progress bar, pauses on hover/focus, manual arrow/dot/click selection).
  - Home **Technical Stack** renders a `2×2` grid of 4 panels (`Programming Languages & Scientific Libraries`, `HPC, Simulation & Developer Tools`, `AI Tools`, and `Languages`) with staggered panel/chip reveal animations on scroll. Technology chips link to official product/project sites; spoken languages remain unlinked.
  - All transitions use compositor-only properties (`opacity`, `transform`), remain visible with JavaScript disabled, and are disabled under `@media (prefers-reduced-motion: reduce)`.

## Commands

- `npm run dev` — start the local development server (`0.0.0.0:3000`).
- `npm run check` — run `astro check && tsc --noEmit`.
- `npm run lint` — run ESLint and Prettier checks.
- `npm test` — run the Vitest suite (requires `dist/` from `npm run build` for `tests/build-seo.test.ts`).
- `npm run build` — generate the static production site in `dist/`.
- `npm run cv:build` — generate and compile both English and Spanish public CVs (pass `-- --tex-only` when `pdflatex` is unavailable locally).
- `npm run profile:readme` — refresh the generated technology badges in root `README.md`.
- Tailored local CVs:
  - `npx tsx scripts/generate-cv.ts --preset cv/presets/example-tailored.yaml --lang en`
  - `npx tsx scripts/generate-cv.ts --preset cv/presets/example-tailored.yaml --lang es`

## Archive workflow

All career records live in `archive/data/` and are validated at build time by `src/lib/archive.ts`:

- `profile.yaml` — identity, bilingual bios/narrative, public emails (`showOnSite` / `showInCv`), academic links, and SEO metadata.
- `education.yaml` — degree records, thesis, honors, and coursework.
- `research.yaml` — research positions, summaries, detailed bullets, and methods.
- `publications.yaml` — strictly `manuscript` and `preprint` records.
- `contributions.yaml` — strictly `poster`, `talk`, `workshop`, and `school` records (unique IDs enforced across both `publications.yaml` and `contributions.yaml`).
- `honors.yaml` — awards, grants, and distinctions.
- `outreach.yaml` — outreach, teaching, leadership, and media entries.
- `skills.yaml` — skill groups (`programming`, `tools`, `ai`, `spoken`) with optional `detail` and official `url` links.

Common flags and rules:

- Set `showOnSite: false` to hide a record from the public website.
- Set `showInCv: false` to exclude a record from public-CV defaults.
- Set `featured: true` to highlight a record on the Home page.
- Keep English (`en`) and Spanish (`es`) text complete for every record with `showOnSite: true`.
- The profile owner's name (`citationName` / `fullName`) is automatically bolded in author lists across the site and in generated LaTeX CVs via `isSelfAuthor()`.
- **Publication & contribution figures:** Place real paper/poster images in `public/images/figures/<card-id>.png` (PNG, WebP, JPG, or SVG) and link them under `figure:` with `kind: "paper-figure"`, `src: "/images/figures/<card-id>.png"`, bilingual `alt`, and optional bilingual `caption`. `PublicationCard.astro` renders figures in a compact right-side slot (`md:grid-cols-[minmax(0,1fr)_220px]`) on a white backdrop for dark-mode legibility.
- Run `npx vitest run tests/archive.test.ts` after archive edits.

## CV workflow

Public CV presets live in `cv/presets/public.yaml` (generating both EN and ES outputs: `Nicolas_Mantilla_Molina_CV.{tex,pdf}` and `Nicolas_Mantilla_Molina_CV_ES.{tex,pdf}`). Tailored presets live in `cv/presets/example-tailored.yaml`.

- The generator merges `publications.yaml` and `contributions.yaml` sorted descending by `dateSort` for the CV's Publications and Presentations section, bolds the author's name, and includes ORCID and Google Scholar links in the header.
- Pushing changes to `archive/data/**`, `cv/presets/public.yaml`, `scripts/generate-cv.ts`, or `src/lib/archive.ts` on `main` triggers `.github/workflows/build-cv.yml`, which compiles both EN and ES PDFs via TeX Live and commits updated artifacts automatically.
- A preset may set `includePhone`, `includeIds`, `excludeIds`, `includeTags`, `selectedEmails`, `lang`, and output paths. Tailored presets may select records independently of `showInCv`, but public presets must keep `includePhone: false`.
- **Privacy:** The phone number is never stored in tracked files or built output (verified by `tests/build-seo.test.ts` and `tests/cv-generator.test.ts`). To include it in a local tailored CV written to gitignored `cv/tailored/`, export `CV_PHONE` in your shell before running the generator.

## GitHub profile README

The root `README.md` is the GitHub profile presentation. Refresh its generated technology badges locally with `npm run profile:readme`. The weekly GitHub Actions workflow (`.github/workflows/update-profile-readme.yml`) can also be triggered manually; it uses public repository metadata and the built-in `GITHUB_TOKEN` only when the generated block changes (no personal access token required).

Badges reflect primary languages in original, non-archived public repositories (omitting the profile repository itself). The profile uses an animated typing SVG and clickable technology/contact badges, with no unreliable external activity-stats cards or selected-project list.

## CI & Deployment

- **CI (`.github/workflows/ci.yml`):** runs type checking, linting/formatting, static build, and Vitest tests.
- **Public CV PDFs (`.github/workflows/build-cv.yml`):** rebuilds EN and ES `.tex`/`.pdf` files on `main`.
- **Profile README (`.github/workflows/update-profile-readme.yml`):** scheduled/manual refresh of repository language badges.
- **Hosting:** Vercel static deployment (`SITE_URL` validated with `URL.canParse` in `astro.config.mjs`, falling back to `https://nicolasmantillamolina.vercel.app`).
- **Action tracker:** Local, gitignored planning and checklist records live under `tasks/`.
