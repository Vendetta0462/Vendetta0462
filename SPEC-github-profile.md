# Spec: GitHub Profile README

**Capability ID:** `github-profile`  
**Capability map:** [CAPABILITY-MAP.md](./CAPABILITY-MAP.md)

## Objective

Replace the site-setup instructions currently displayed as the GitHub profile
README with a profile-specific introduction for Nicolas Mantilla Molina. Retain
the current website and archive maintenance documentation in `README-site.md`.
The profile README should quickly communicate research and technical interests,
show verified technologies and GitHub activity, and automatically highlight
relevant public projects without claiming unsupported accomplishments.

## User and Success

The audience is prospective research collaborators, graduate admissions
committees, and technical peers visiting the GitHub profile. Success means they
can identify the author's research/technical focus, find selected repositories,
and navigate to the personal site and academic/professional profiles without
mistaking the repository's site-maintenance documentation for a personal
profile.

## Requirements

1. Rename the current `README.md` content to `README-site.md` without losing its
   commands, archive guidance, CV instructions, or privacy notes.
2. Create a new root `README.md` suitable for GitHub profile rendering, with:
   - a concise identity and research/technical introduction;
   - verified technologies, grouped by domain and grounded in the archive and
     public repositories;
   - native GitHub links and repository metadata wherever those meet the need;
   - a generated summary of primary languages represented in eligible public
     repositories;
   - supplementary external widgets only when a reliable provider adds
     information GitHub cannot render natively;
   - useful links to the personal site and academic/professional profiles.
3. Automatically select a small, bounded set of featured repositories using
   public GitHub repository metadata. Exclude private repositories, forks,
   archived repositories, and the profile repository itself. Prefer repositories
   with stronger community signals (stars/forks), then more recent activity as a
   tie-breaker. Do not invent or hardcode private project details.
4. Keep generated content inside explicit README markers so hand-written profile
   sections are preserved during updates. Updating unchanged content must not
   create a commit.
5. Automate refreshes with a scheduled and manually triggerable GitHub Actions
   workflow using the repository's built-in `GITHUB_TOKEN` with minimum required
   permissions. Do not add a personal access token or other secret.
6. External widgets are supplementary: the profile must remain useful if any
   third-party image service is unavailable. Their use must not disclose
   non-public information.

## Tech Stack

- GitHub profile README: Markdown rendered by GitHub.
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

- `README.md` — GitHub profile presentation and generated repository section.
- `README-site.md` — existing site and archive maintainer documentation.
- `scripts/update-profile-readme.mjs` — fetch eligible public repositories,
  rank them, and update only the marked README section.
- `.github/workflows/update-profile-readme.yml` — scheduled/manual refresh.
- `tests/profile-readme.test.ts` — selection, marker preservation, and
  unchanged-output tests.

The exact script extension may follow existing project conventions if a
TypeScript implementation provides a simpler testable integration with Vitest.

## Code Style

Follow the repository's Prettier, ESLint, TypeScript, and Vitest conventions.
Repository selection must be deterministic for a fixed API response, and the
generated Markdown should remain readable in a plain text editor.

```markdown
<!-- featured-repositories:start -->
<!-- Generated from public GitHub repository metadata. Do not edit this block. -->

...
<!-- featured-repositories:end -->
```

## Testing Strategy

- Unit tests use fixture repository metadata to verify eligibility, ranking,
  deterministic ordering, the language summary, and the maximum number of
  featured projects.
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
- The generated featured-project block contains only eligible public original
  repositories, follows the documented ranking, summarizes only eligible
  repository languages, and is stable for the same input data.
- The scheduled and manual workflow updates the block only when its content
  changes and uses no long-lived credential.
- Profile content remains useful when external widgets are unavailable.
- Focused tests, lint, type-check, full tests, and the static site build pass.

## External Widget Decision

No third-party stats widget is included. The upstream
[GitHub Readme Stats project](https://github.com/anuraghazra/github-readme-stats)
states that it is no longer maintained and that its public Vercel instance is
best-effort and can be unreliable. The profile instead uses GitHub's native
activity view and generated summaries from public repository metadata.

## Open Questions

- The initial featured-project count defaults to four; adjust after the user
  reviews the profile on GitHub if it feels too long or too sparse.
