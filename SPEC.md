# Spec: Nicolas Mantilla Molina — Academic Website & Master Career Archive

**Constitution:** [docs/intent/academic-personal-site.md](./docs/intent/academic-personal-site.md)

## Assumptions

Before finalizing implementation, this spec assumes:

1. All content updates, translations, and curation toggles (`showOnSite`, `showInCv`, `featured`) happen in version-controlled repo data files (edited by Copilot on your request, or by you directly)—no runtime database or admin login.
2. The target public URL is `https://nicolasmantillamolina.vercel.app` (free Vercel hobby deployment), with `SITE_URL` configurable via environment variable if a custom domain is added later.
3. English is the default language (`/`), with a complete native Spanish version at `/es/` (`/es`, `/es/research`, `/es/publications`, `/es/outreach`, `/es/cv`), and original McGill `.tex` files preserved verbatim under `archive/legacy-latex/`.
4. Tailored application PDFs generated locally via `cv/presets/` (which may opt into including your phone number) live in `cv/tailored/` (gitignored or kept out of `public/`), so private contact details never publish to the live site.

---

## Objective

Build a fast, distinctive, non-generic academic personal website and unified career archive in `vendetta0462/vendetta0462` that:

1. **Curates your academic identity** for graduate admissions committees, physics supervisors, fellowship reviewers, and technical collaborators:
   - Computational & theoretical nuclear physics first (VS-IMSRG at TRIUMF/UBC, RMF/TOV neutron star EoS at Universidad Mayor, Grupo Halley).
   - Technical & HPC stack clearly surfaced (Python, C/C++, Rust, Fortran, Slurm, OpenMP, CUDA, Docker).
   - Outreach, teaching, and background highlighted as a core strength (RACiMo citizen science, LaCoNGA, InvEsLec, Latin Hire tutoring, Varsity Judo captaincy, and your narrative as a Cum Laude Latin American physicist).
2. **Separates "record everything" from "publish selectively"**:
   - Every publication, preprint, poster, talk, seminar, research stay, course, award, grant, outreach initiative, media/internet appearance, and skill lives in a single schema-validated master archive (`archive/data/`).
   - Each record declares `showOnSite`, `showInCv`, and `featured` flags so you can store 100% of your career history in the repository while curating exactly what appears on the live website and in your downloadable CV.
3. **Keeps your public web CV, downloadable PDF, and tailored application CVs synchronized**:
   - `/cv` and `/es/cv` render directly from the master archive (`showInCv: true`).
   - A deterministic generator (`scripts/generate-cv.ts`) renders LaTeX `.tex` from the same master archive (preserving your clean navy/sans-serif McGill CV aesthetic) and compiles PDFs locally via MiKTeX `pdflatex`:
     - **Public CV (`public/files/Nicolas_Mantilla_Molina_CV.pdf`):** includes only `showInCv: true` items and **omits** your phone number.
     - **Tailored CV mode (`--preset <file>` or CLI overrides):** lets you or any agent generate job/fellowship-specific CVs into `cv/tailored/` using _any_ subset of records in `archive/data/` (regardless of `showInCv` / `showOnSite`), custom section ordering/tags, English or Spanish (`--lang en|es`), and optional `--include-phone`.
4. **Provides a native bilingual experience (English primary + Spanish `/es`)**:
   - Every curated page is natively authored in both English (`/`) and Spanish (`/es/`) using Astro i18n routing (`prefixDefaultLocale: false`), with a one-click `EN | ES` toggle in the header and proper `<html lang>` + `hreflang` SEO tags.
5. **Maximizes search-engine discoverability** for `"Nicolas Mantilla Molina"` (target: #1 result) and `"Nicolas Mantilla"` via semantic HTML, `Person` + `ScholarlyArticle` JSON-LD structured data (linking ORCID, Google Scholar, GitHub, and LinkedIn via `sameAs`), OpenGraph/Twitter metadata, `sitemap.xml`, `robots.txt`, and high-signal canonical naming.

---

## Architecture Decision & Tech Stack

### Why Astro (instead of `academicpages` / Jekyll or Next.js)

| Criterion                           | `academicpages` (Jekyll)                                       | Next.js                         | **Astro 5 (Selected)**                                                                     |
| ----------------------------------- | -------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------ |
| **Local Windows setup**             | Requires Ruby + DevKit or Docker (Ruby not installed here)     | Node.js (installed)             | **Node.js `v22.17.0` (already installed)**                                                 |
| **Visual distinctiveness**          | Immediately recognizable 2015 Jekyll template                  | Full control, heavier JS bundle | **Full editorial/scientific design control, 0 KB JS by default**                           |
| **Master archive vs. curated site** | Scattered `_publications/`, `_talks/` folders; weak validation | Manual JSON/TS wiring           | **Type-safe Zod schemas validate every archive entry at build time**                       |
| **LaTeX / Physics math**            | MathJax client-side flicker                                    | Extra setup                     | **Built-in Markdown/MDX + KaTeX compile-time math ($^{48}\text{Ca}$, $\beta\beta$-decay)** |
| **SEO & Page Speed**                | Moderate                                                       | Good, heavier hydration         | **Pure static HTML, near-100 Lighthouse SEO & Performance**                                |
| **Vercel Free Tier**                | Unsupported natively (Ruby)                                    | Native                          | **Native zero-config static deployment**                                                   |

### Selected Stack

- **Framework:** Astro `^5.x` (static output mode, built-in `i18n` routing for `en` + `es`, `<Image />` optimization) + TypeScript (strict)
- **Styling:** Tailwind CSS `^4.x` with custom CSS design tokens (editorial/scientific typography: `Source Serif 4` or `Newsreader` for headings + `IBM Plex Sans` / `Inter` for body + `JetBrains Mono` for physics/code metadata; dark/light mode toggle with `prefers-color-scheme` support)
- **Validation & Archive Parsing:** `zod` + `js-yaml`
- **Math Rendering:** `remark-math` + `rehype-katex` + `katex`
- **SEO:** `@astrojs/sitemap`, structured JSON-LD (`Person`, `ProfilePage`, `ScholarlyArticle`), canonical `<link>` tags, `hreflang="en"` / `hreflang="es"` alternates, OpenGraph image/meta
- **Analytics & Performance:** `@vercel/analytics` + `@vercel/speed-insights` (included in Vercel Hobby free tier)
- **CV Sync & Tailoring Pipeline:** Node/TypeScript generator (`scripts/generate-cv.ts`) reading `archive/data/*.yaml` + optional `cv/presets/*.yaml` → producing `.tex` → compiled with local MiKTeX `pdflatex` to `public/files/Nicolas_Mantilla_Molina_CV.pdf` (public) or `cv/tailored/*.pdf` (application-specific)
- **Testing & Quality:** `vitest` (schema, i18n coverage, filtering, CV generation/staleness, and SEO output tests), `tsx` (running TypeScript scripts), `eslint` + `prettier` (`prettier-plugin-astro`), plus integrated browser visual checks during development
- **Hosting:** Vercel (free Hobby tier, connected to `vendetta0462/vendetta0462`, target project name `nicolasmantillamolina` → `https://nicolasmantillamolina.vercel.app`)

---

## Information Architecture & Design Direction

### Pages & Routes (English `/` & Spanish `/es/`)

All primary routes ship in both English (`/`) and native Spanish (`/es/`), linked via an `EN | ES` toggle in the header:

1. **`/` & `/es` (Home — Curated Overview)**
   - **Hero & Identity:** Portrait photo (`src/assets/portrait.jpg`, optimized via Astro `<Image />`), name (`Nicolas Mantilla Molina`), subtitle (`Computational & Theoretical Nuclear Physics · B.Sc. Cum Laude, UIS`), concise value proposition, quick links (Emails, ORCID, Google Scholar, GitHub, LinkedIn, Download CV PDF), and status/location badge.
   - **Research & Background Narrative:** Adapted from your Statement of Purpose—your journey from Colombia to computational nuclear astrophysics (Universidad Mayor) and ab-initio nuclear structure (TRIUMF/UBC), without admissions-letter framing.
   - **Featured Research & Publications:** Curated `featured: true` items with physics context, equations/tags (`VS-IMSRG`, `RMF`, `TOV`, `$^{48}\text{Ca}$`, `$^{76}\text{Ge}$`), and arXiv/PDF links.
   - **Selected Talks, Posters & Honors:** Concise highlights linking to full pages.
   - **Computational & Technical Stack:** Grouped cleanly (Scientific Computing & Languages, HPC & Simulation Tools, Languages).
2. **`/research` & `/es/research` (Research Experience & Projects)**
   - Full curated research timeline (TRIUMF/UBC, Universidad Mayor, Grupo Halley) with methodology, collaborators, tools, and linked outputs.
3. **`/publications` & `/es/publications` (Publications, Preprints & Presentations)**
   - Filterable/grouped list (Journal Manuscripts & Preprints, Conference Posters & Contributed Talks, Invited Talks & Schools) with BibTeX copy button, arXiv/DOI links, and KaTeX abstracts.
4. **`/outreach` & `/es/outreach` (Outreach, Teaching & Leadership)**
   - RACiMo-Móncora & RACiMo-Orquídeas citizen science, LaCoNGA, InvEsLec, IPT 2022 organizing committee, Latin Hire STEM tutoring, and UIS Varsity Judo captaincy.
5. **`/cv` & `/es/cv` (Live Web CV + Synced PDF Download)**
   - Rendered live from the exact same `archive/data/` files with a prominent **Download PDF CV** button (`/files/Nicolas_Mantilla_Molina_CV.pdf`, plus optional Spanish PDF) and print-friendly layout.
6. **`/appearances` (Optional Future Route — Public Appearances & Media)** _(or integrated into `/publications` & `/outreach`)_
   - Dedicated place for podcasts, press articles, university spotlights, GitHub/open-source highlights, and other public internet appearances as your archive grows.

### Aesthetic Direction (Non-Generic, Scientific-Editorial)

- **Look & Feel:** Crisp academic-editorial layout inspired by physics journals, InspireHEP clarity, and modern research labs—clean grid alignment, subtle quantum/nuclear coordinate or grid-line visual motifs (restrained, zero gimmicky particle animations), generous whitespace, scannable metadata pills (`VS-IMSRG`, `arXiv:2607.14805`, `MITACS 2026`), and clear light/dark themes.
- **Persistent Bio Rail / Header:** Clean top navigation + structured identity summary so first-time visitors (and search crawlers) immediately see who you are, where you've worked, and how to reach you.

---

## Master Archive & Curation Schema

All career records live in `archive/data/` as human-readable YAML files, validated strictly by `src/lib/archive.ts` (Zod). Every record carries:

```yaml
id: string # stable kebab-case ID (e.g. "triumf-mitacs-2026")
showOnSite: boolean # true = rendered on live frontend; false = stored in repo archive only
showInCv: boolean # true = included in generated CV page & PDF
featured: boolean # true = surfaced on Home page
tags: string[] # e.g. ["nuclear-physics", "vs-imsrg", "hpc"]
```

### Archive Files (`archive/data/`)

All human-facing strings support bilingual `en` (required) and `es` (required for `showOnSite: true` items, enforced by tests) fields:

- `profile.yaml` — Name, preferred citation name (`N. Mantilla-Molina`), bilingual headline, short bio, adapted research story paragraphs, portrait metadata, public emails (`nicomantimol1@gmail.com`, `nicolas2210707@correo.uis.edu.co`, `nmanti@student.ubc.ca`), social/academic links. An optional phone number is supplied only through the local `CV_PHONE` environment variable when generating a tailored CV; it is not stored in the repository or public artifacts.
  - ORCID: `https://orcid.org/0000-0003-0757-8801`
  - Google Scholar: `https://scholar.google.com/citations?user=wGWg3NoAAAAJ&hl=en&oi=ao`
  - GitHub: `https://github.com/Vendetta0462`
  - LinkedIn: `https://www.linkedin.com/in/nicolasm63/`
- `education.yaml` — Degrees, institutions, GPA, rank, honors, thesis title, and **selected relevant coursework** (structured per course with `showOnSite`, `showInCv`, and `tags` so only curated relevant courses appear publicly, while tailored CV presets can pick any subset).
- `research.yaml` — Research appointments & projects (TRIUMF/UBC, Universidad Mayor, Grupo Halley).
- `publications.yaml` — Manuscripts, preprints, posters, talks, conferences, schools (with `kind`: `manuscript | preprint | poster | talk | workshop | school`, authors, venue, date, DOI/arXiv, BibTeX metadata, abstract, and optional `figure`: `{ src, kind: "paper-figure" | "schematic", alt: { en, es }, caption?: { en, es } }`—using real paper/poster figures when available or clean vector scientific schematics rather than AI-generated images).
- `honors.yaml` — Honors, awards, fellowships, travel/living grants.
- `outreach.yaml` — Citizen science, tutoring, tournament organizing, varsity judo, public internet/media appearances.
- `skills.yaml` — Categorized programming languages, HPC/simulation tools, and spoken languages.

### Legacy Sources Preserved

- `archive/legacy-latex/McGill_MSc_cv.tex` (verbatim original copy, including phone number for reference)
- `archive/legacy-latex/McGill_MSc_statement.tex` (verbatim original copy)

### Tailored CV Presets (`cv/presets/`)

- Optional YAML preset files (e.g., `cv/presets/public.yaml`, or application-specific presets like `cv/presets/phd-nuclear-theory.yaml`) define:
  - `lang`: `"en" | "es"`
  - `includePhone`: `boolean` (`false` for public, `true` allowed for local tailored PDFs)
  - `includeIds` / `excludeIds` / `includeTags` (selects any items from `archive/data/` independently of `showInCv` and `showOnSite`)
  - `selectedEmails`: subset of emails to print on that CV
  - `subtitle`: custom role/application headline (e.g., `"Applicant for Ph.D. in Physics"` or `"Computational Physicist & Scientific Software Engineer"`)
  - `outputPath`: e.g. `cv/tailored/<name>.pdf` (gitignored so private/tailored CVs don't clutter the public site)

---

## Commands

```powershell
# Install dependencies
npm install

# Start local Astro dev server (http://localhost:4321)
npm run dev

# Type-check Astro + TypeScript + validate all archive YAML schemas
npm run check

# Build static production site to dist/
npm run build

# Preview production build locally
npm run preview

# Generate public LaTeX CV(s) from archive/data/*.yaml and compile PDF via MiKTeX pdflatex
npm run cv:build

# Generate a tailored CV from a preset (independent of showInCv flags)
npx tsx scripts/generate-cv.ts --preset cv/presets/example-tailored.yaml

# Run unit & build-output verification tests (Vitest)
npm test

# Lint and format check
npm run lint
```

---

## Project Structure

```text
vendetta0462/
├── archive/
│   ├── data/                      # Master career archive (source of truth for everything)
│   │   ├── profile.yaml
│   │   ├── education.yaml
│   │   ├── research.yaml
│   │   ├── publications.yaml
│   │   ├── honors.yaml
│   │   ├── outreach.yaml
│   │   └── skills.yaml
│   └── legacy-latex/              # Preserved original McGill .tex sources
│       ├── McGill_MSc_cv.tex
│       └── McGill_MSc_statement.tex
├── cv/
│   ├── generated/
│   │   └── Nicolas_Mantilla_Molina_CV.tex   # Auto-generated public CV from archive/data/
│   ├── presets/                           # Preset configs for public + tailored CVs
│   │   └── public.yaml
│   └── tailored/                          # Gitignored local tailored .tex/.pdf outputs
├── docs/
│   └── intent/
│       └── academic-personal-site.md        # Confirmed Statement of Intent
├── public/
│   ├── files/
│   │   └── Nicolas_Mantilla_Molina_CV.pdf   # Compiled public PDF served at /files/...
│   ├── robots.txt
│   └── favicon.svg
├── scripts/
│   └── generate-cv.ts             # Renders .tex from archive/data/ + preset and runs pdflatex
├── src/
│   ├── assets/
│   │   └── portrait.jpg           # Portrait provided by Nicolas (optimized by Astro)
│   ├── components/                # Astro UI components (Header, Footer, LangSwitch, Cards, BibTeXCopy, SeoHead)
│   ├── i18n/
│   │   └── ui.ts                  # EN / ES interface labels, nav, section headers
│   ├── layouts/                   # BaseLayout with SEO + JSON-LD + Vercel Analytics/SpeedInsights + theme toggle
│   ├── lib/
│   │   ├── archive.ts             # Zod schemas, loaders, curation filters (site vs. CV vs. preset)
│   │   └── seo.ts                 # JSON-LD Person / ScholarlyArticle builders + hreflang helpers
│   ├── pages/
│   │   ├── index.astro
│   │   ├── research.astro
│   │   ├── publications.astro
│   │   ├── outreach.astro
│   │   ├── cv.astro
│   │   └── es/                    # Spanish localized routes mirroring English structure
│   │       ├── index.astro
│   │       ├── research.astro
│   │       ├── publications.astro
│   │       ├── outreach.astro
│   │       └── cv.astro
│   └── styles/
│       └── global.css             # Tailwind CSS v4 + design tokens + print styles
├── tests/
│   ├── archive.test.ts            # Schema validation, visibility filtering, seed completeness
│   ├── cv-generator.test.ts       # LaTeX escaping, CV filtering (no phone leak), sync check
│   └── build-seo.test.ts          # Verifies built dist/ HTML has JSON-LD, canonical, sitemap, no phone
├── .github/
│   └── workflows/
│       └── ci.yml                 # Runs check, test, lint, build on every push/PR
├── astro.config.mjs
├── package.json
├── tsconfig.json
├── vercel.json                    # Clean headers/caching for static assets & PDF
└── SPEC.md
```

---

## Code Style

- Strict TypeScript across `src/lib/` and `scripts/`; Astro components stay declarative with typed props and zero unnecessary client-side JavaScript.
- Schema-first data loading: every archive query goes through `src/lib/archive.ts` so visibility flags (`showOnSite`, `showInCv`) and sorting are enforced in one place.

Example (`src/lib/archive.ts`):

```ts
import { z } from "zod";

export const LocalizedTextSchema = z.object({
  en: z.string().min(1),
  es: z.string().min(1).optional(),
});

export const PublicationSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: LocalizedTextSchema,
  kind: z.enum(["manuscript", "preprint", "poster", "talk", "workshop", "school"]),
  authors: z.array(z.string()).min(1),
  venue: LocalizedTextSchema,
  year: z.number().int().min(2015).max(2100),
  dateSort: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),
  arxivId: z.string().optional(),
  doi: z.string().optional(),
  url: z.string().url().optional(),
  summary: LocalizedTextSchema.optional(),
  figure: z
    .object({
      src: z.string().min(1),
      kind: z.enum(["paper-figure", "schematic"]),
      alt: LocalizedTextSchema,
      caption: LocalizedTextSchema.optional(),
    })
    .optional(),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  showOnSite: z.boolean().default(true),
  showInCv: z.boolean().default(true),
});

export function filterForSite<T extends { showOnSite: boolean }>(items: T[]): T[] {
  return items.filter((item) => item.showOnSite);
}
```

---

## Testing Strategy

1. **Archive, i18n & Curation Tests (`tests/archive.test.ts` — Vitest):**
   - Validates all `archive/data/*.yaml` files against Zod schemas (unique IDs, valid URLs, valid dates).
   - Verifies every `showOnSite: true` record provides complete `es` translations so `/es/` routes never fall back to broken or mixed-language copy.
   - Verifies `showOnSite: false` items are excluded from site helpers while still stored in the archive.
   - Verifies `showInCv: false` items are excluded from default public CV helpers, while preset selection can include any archive record independently.
2. **CV Generator & Privacy Tests (`tests/cv-generator.test.ts` — Vitest):**
   - Verifies LaTeX special-character escaping (`&`, `%`, `_`, `$`, `#`, accents/math spans).
   - Verifies the generated **public** `.tex` does **not** contain `[private phone value]` and stays synchronized with `archive/data/*.yaml` + `cv/presets/public.yaml` (staleness check against `cv/generated/Nicolas_Mantilla_Molina_CV.tex`).
   - Verifies tailored preset mode (`includePhone: true`, custom `includeIds` / `includeTags`) can include hidden archive items and phone number without affecting the public CV.
3. **Production Build & SEO Verification (`tests/build-seo.test.ts` — Vitest + `npm run build`):**
   - Inspects built `dist/` HTML files (both English `/` and Spanish `/es/`) to confirm:
     - `Person` JSON-LD includes `"Nicolas Mantilla Molina"` and `sameAs` links (ORCID, Google Scholar, GitHub, LinkedIn).
     - Unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, `hreflang` alternates (`en`, `es`), and OpenGraph tags on every route.
     - `dist/sitemap-index.xml`, `dist/robots.txt`, and `dist/files/Nicolas_Mantilla_Molina_CV.pdf` exist.
     - Zero occurrences of `[private phone value]` anywhere in `dist/`.
4. **Visual & Browser Verification:**
   - Preview locally (`npm run preview` / `npm run dev`) and inspect rendered desktop + mobile viewports, dark/light modes, portrait rendering, and EN/ES routes using the integrated browser tools (`openBrowserPage`, `readPage`, `screenshotPage`) before shipping.

---

## Boundaries

- **Always:**
  - Keep `archive/data/*.yaml` as the single source of truth for the live site (EN & ES), public CV, and tailored CVs.
  - Run `npm run check`, `npm test`, and `npm run build` before committing.
  - Strip/omit personal phone number from every public website page, JSON-LD, and public CV PDF (`public/files/`), allowing it only in local/tailored CVs when explicitly enabled via preset.
  - Re-run `npm run cv:build` whenever `showInCv` items change so `public/files/Nicolas_Mantilla_Molina_CV.pdf` stays in sync.
- **Ask first:**
  - Adding major new top-level routes or third-party scripts beyond Vercel Analytics & Speed Insights.
  - Changing which contact emails are displayed publicly or publishing a previously hidden (`showOnSite: false`) item.
  - Buying/configuring a custom domain or changing GitHub profile settings beyond the approved profile README capability.
- **Never:**
  - Commit secrets, API keys, or `.env` files.
  - Publish the McGill SOP verbatim as an admissions letter on the public site.
  - Copy private/tailored CVs containing your phone number into `public/`.
  - Bypass schema validation or hardcode career entries in `.astro` templates outside `archive/data/`.

---

## Success Criteria

- [ ] `npm run check`, `npm run lint`, `npm test`, and `npm run build` all pass with zero errors.
- [ ] `npm run cv:build` compiles `public/files/Nicolas_Mantilla_Molina_CV.pdf` cleanly via `pdflatex` with zero LaTeX errors, matching the entries marked `showInCv: true` in `archive/data/` (and omitting phone number).
- [ ] Tailored CV preset generation produces a compiled `.pdf` in `cv/tailored/` from arbitrary `archive/data/` items (including phone number when configured) without modifying public site output.
- [ ] Every item from `McGill_MSc_cv.tex` (with curated relevant coursework) and the adapted background from `McGill_MSc_statement.tex` is recorded in `archive/data/*.yaml` in both English and Spanish.
- [ ] Toggling `showOnSite: false` on any archive entry removes it from both EN and ES built sites while keeping it in `archive/data/`.
- [ ] Built EN (`/`) and ES (`/es/`) pages render cleanly on desktop and mobile in both light and dark modes (verified in integrated browser) with portrait image, working KaTeX math (`$^{48}\text{Ca}$`, `$^{76}\text{Ge}$`, $\beta\beta$-decay), and Vercel Analytics + Speed Insights wired in.
- [ ] Built `dist/` includes valid `Person` JSON-LD for `"Nicolas Mantilla Molina"` with ORCID, Google Scholar, GitHub, and LinkedIn in `sameAs`, canonical URLs, `hreflang` alternates, `sitemap-index.xml`, `robots.txt`, and zero occurrences of `[private phone value]`.
- [ ] Deployed live on Vercel from `vendetta0462/vendetta0462` (targeting `nicolasmantillamolina.vercel.app`) and ready for Google Search Console indexing.

---

## Open Questions

None — all architectural, privacy, bilingual, tailored-CV, portrait, and hosting decisions are resolved. Ready for approval to proceed to Phase 2 (implementation plan & task breakdown).
