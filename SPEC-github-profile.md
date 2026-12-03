# Spec: GitHub Profile README

**Capability ID:** `github-profile`  
**Capability map:** [CAPABILITY-MAP.md](./CAPABILITY-MAP.md)

## Objective

Replace the site-setup instructions currently displayed as the GitHub profile
README with a profile-specific introduction for Nicolas Mantilla Molina. Retain
the current website and archive maintenance documentation in `README-site.md`.
The profile README should communicate research focus at a glance using very
little text, an animated headline, and clickable technology/contact badges. Do
not include a life-history bio, selected-project list, or GitHub profile link.

## User and Success

The audience is prospective collaborators and technical peers. Success means
they can recognize the author's nuclear-physics/computing focus, scan technology
badges quickly, and open the personal site or academic/professional profiles.

## Requirements

1. Rename the current `README.md` content to `README-site.md` without losing its
   commands, archive guidance, CV instructions, or privacy notes.
2. Create a new root `README.md` suitable for GitHub profile rendering, with:
   - a single-line research/technical focus instead of a career narrative;
   - an animated headline with meaningful alternative text;
   - generated, clickable badges for primary languages found in eligible public
     repositories, with safe fallback badges for new languages;
   - clickable badges for the personal site, LinkedIn, Google Scholar, and
     ORCID, without a GitHub link;
   - no selected-project list or activity-stats card.
3. Use only public, original, non-archived repositories when deriving technology
   badges. Omit private repositories, forks, archived repositories, and the
   profile repository itself.
4. Keep generated badges inside explicit README markers so authored profile
   sections are preserved. Updating unchanged badges must not create a commit.
5. Automate badge refreshes with a scheduled and manually triggerable GitHub Actions
   workflow using the repository's built-in `GITHUB_TOKEN` with minimum required
   permissions. Do not add a personal access token or other secret.
6. External badge/animation images are decorative; the text, links, and
   alternative text must remain useful if a third-party image service is
   unavailable.

## Tech Stack

- GitHub profile README: Markdown rendered by GitHub.
- Technology badges: Shields.io static badges generated from public GitHub
  repository metadata.
- Animated headline: readme-typing-svg with descriptive alternative text.
- Repository metadata: GitHub's public REST API, queried by a small Node.js
  script using built-in `fetch`.
- Automation: GitHub Actions, scheduled and `workflow_dispatch`.
- Tests: existing Vitest suite; no new runtime dependency is expected.

## Commands

- `npm test -- tests/profile-readme.test.ts` — focused generator tests.
- `npm run lint` — lint and formatting checks.
- `npm run check` — Astro and TypeScript checks.
- `npm test` — complete test suite.

## Project Structure

- `README.md` — concise profile, animation, technology badges, and contact links.
- `README-site.md` — existing site and archive maintainer documentation.
- `scripts/update-profile-readme.ts` — fetch public repository metadata and
  update only the marked technology-badge section.
- `.github/workflows/update-profile-readme.yml` — scheduled/manual refresh.
- `tests/profile-readme.test.ts` — eligibility, badge rendering, marker
  preservation, and unchanged-output tests.

The exact script extension may follow existing project conventions if a
TypeScript implementation provides a simpler testable integration with Vitest.

## Code Style

Follow the repository's Prettier, ESLint, TypeScript, and Vitest conventions.
Badge selection must be deterministic for a fixed API response. Encode all
metadata-derived badge labels, and keep the README readable when images fail.

```markdown
<!-- technology-badges:start -->
<!-- Generated from public GitHub repository metadata. Do not edit this block. -->

...
<!-- technology-badges:end -->
```

## Testing Strategy

- Unit tests use fixture metadata to verify eligibility, deterministic language
  badges, safe fallback labels, and marker behavior.
- README update tests verify that content outside the marker block is preserved,
  malformed/missing markers fail explicitly, and identical generated content is
  reported as unchanged.
- Workflow review verifies least-privilege permissions, scheduled/manual
  triggers, and no committed credentials.
- Build and existing site tests confirm renaming the README does not affect the
  static website.

No live GitHub API calls are required for tests.

## Boundaries

- **Always:** Preserve the original site documentation; use public repository
  data only; keep selection criteria visible and deterministic; test API-derived
  behavior with local fixtures; keep external widgets optional.
- **Ask first:** Add dependencies; publish repository details not present in
  public metadata; use credentials other than the built-in workflow token.
- **Never:** Include private repositories, secrets, or private contact
  information; claim unverified technologies or metrics; replace hand-written
  README content outside the generated section.

## Success Criteria

- The root `README.md` reads as a GitHub profile, not as website setup
  documentation.
- All original setup guidance remains available in `README-site.md`.
- The generated technology badges represent only eligible public original
  repositories and are stable for the same input data.
- The scheduled and manual workflow updates the block only when its content
  changes and uses no long-lived credential.
- The concise profile has an animated headline, linked technology/contact
  badges, no selected projects or GitHub self-link, and meaningful fallbacks
  when images are unavailable.
- Focused tests, lint, type-check, full tests, and the static site build pass.

## External Widget Decision

No third-party activity-stats widget is included. The upstream
[GitHub Readme Stats project](https://github.com/anuraghazra/github-readme-stats)
states that it is no longer maintained and that its public Vercel instance is
best-effort and can be unreliable. In response to the user's request for more
motion and button-style links, the profile does use Shields.io technology/contact
badges and a readme-typing-svg animated headline. All important content remains
available as alt text or Markdown links.

## Open Questions

- Review the compact design on GitHub after publication and adjust badge order
  or animation width if needed.
