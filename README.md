# Nicolas Mantilla Molina Academic Site

This repository contains the Astro 5 bilingual academic site and the master career archive.

## Commands

- `npm run dev` — start the local development server.
- `npm run check` — run Astro and TypeScript checks.
- `npm run lint` — run ESLint and Prettier checks.
- `npm test` — run the Vitest suite.
- `npm run build` — generate the static production site in `dist/`.
- `npm run cv:build` — generate and compile the public English CV.
- `npx tsx scripts/generate-cv.ts --preset cv/presets/example-tailored.yaml --lang en`
- `npx tsx scripts/generate-cv.ts --preset cv/presets/example-tailored.yaml --lang es`

## Archive workflow

Career records live in `archive/data/*.yaml`. Each record may define `showOnSite`, `showInCv`, `featured`, `tags`, and bilingual `en`/`es` text.

- Set `showOnSite: false` to hide a record from the public website.
- Set `showInCv: false` to exclude it from public-CV defaults.
- Keep English and Spanish text complete for every record shown on the site.
- Run `npx vitest run tests/archive.test.ts` after archive changes.

## CV workflow

Public CV presets live in `cv/presets/public.yaml`. Tailored presets live in `cv/presets/example-tailored.yaml`.

A preset may set `includePhone`, `includeIds`, `excludeIds`, `includeTags`, `selectedEmails`, `lang`, and output paths. Tailored presets may include records independently of `showInCv`, but public presets must keep `includePhone: false`.

The phone number is intentionally not stored in tracked files. To include it in a local tailored CV, set `CV_PHONE` in the current shell before running the generator; never add the value to a committed preset or source file.
