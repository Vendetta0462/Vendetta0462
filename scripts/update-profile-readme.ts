import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const README_PATH = path.resolve("README.md");
const API_URL = "https://api.github.com/users/Vendetta0462/repos";
const PAGE_SIZE = 100;
const MAX_PAGES = 20;
const START_MARKER = "<!-- featured-repositories:start -->";
const END_MARKER = "<!-- featured-repositories:end -->";

interface GitHubRepository {
  name: string;
  owner: { login: string };
  private: boolean;
  fork: boolean;
  archived: boolean;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseRepository(value: unknown, index: number): GitHubRepository {
  if (!isRecord(value) || !isRecord(value.owner)) {
    throw new Error(`Invalid repository metadata at index ${index}.`);
  }

  const { name, private: isPrivate, fork, archived, description, language, pushed_at } = value;
  const owner = value.owner.login;
  const stars = value.stargazers_count;
  const forks = value.forks_count;
  const validName = typeof name === "string" && /^[A-Za-z0-9._-]+$/.test(name);
  const validOwner = typeof owner === "string" && /^[A-Za-z0-9._-]+$/.test(owner);
  const validDescription = description === null || typeof description === "string";
  const validLanguage = language === null || typeof language === "string";

  if (
    !validName ||
    !validOwner ||
    typeof isPrivate !== "boolean" ||
    typeof fork !== "boolean" ||
    typeof archived !== "boolean" ||
    !validDescription ||
    !validLanguage ||
    !Number.isSafeInteger(stars) ||
    Number(stars) < 0 ||
    !Number.isSafeInteger(forks) ||
    Number(forks) < 0 ||
    typeof pushed_at !== "string" ||
    !Number.isFinite(Date.parse(pushed_at))
  ) {
    throw new Error(`Invalid repository metadata at index ${index}.`);
  }

  return {
    name,
    owner: { login: owner },
    private: isPrivate,
    fork,
    archived,
    description,
    language,
    stargazers_count: Number(stars),
    forks_count: Number(forks),
    pushed_at,
  };
}

export function selectFeaturedRepositories(
  value: unknown,
  owner: string,
  limit = 4,
): GitHubRepository[] {
  if (!Array.isArray(value)) {
    throw new Error("GitHub repository response must be an array.");
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw new Error("Featured repository limit must be between 1 and 50.");
  }

  return value
    .map(parseRepository)
    .filter((repository) => isEligibleRepository(repository, owner))
    .sort(
      (left, right) =>
        right.stargazers_count - left.stargazers_count ||
        right.forks_count - left.forks_count ||
        Date.parse(right.pushed_at) - Date.parse(left.pushed_at) ||
        (left.name < right.name ? -1 : left.name > right.name ? 1 : 0),
    )
    .slice(0, limit);
}

function isEligibleRepository(repository: GitHubRepository, owner: string): boolean {
  return (
    !repository.private &&
    !repository.fork &&
    !repository.archived &&
    repository.owner.login.toLowerCase() === owner.toLowerCase() &&
    repository.name.toLowerCase() !== owner.toLowerCase()
  );
}

function escapeMarkdownText(value: string): string {
  return value
    .replace(/\p{Cc}+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .split("")
    .map((character) => ("\\`*_{}[]()#+.!|~-".includes(character) ? `\\${character}` : character))
    .join("");
}

export function renderFeaturedRepositories(repositories: GitHubRepository[]): string {
  if (repositories.length === 0) return "_No eligible public repositories found._";

  return repositories
    .map((repository) => {
      const description = repository.description
        ? escapeMarkdownText(repository.description)
        : "Description not provided.";
      const language = repository.language ? ` · ${escapeMarkdownText(repository.language)}` : "";
      const url = `https://github.com/${encodeURIComponent(repository.owner.login)}/${encodeURIComponent(repository.name)}`;
      const pushed = new Date(repository.pushed_at).toISOString().slice(0, 10);
      const stars = `${repository.stargazers_count} ${repository.stargazers_count === 1 ? "star" : "stars"}`;
      const forks = `${repository.forks_count} ${repository.forks_count === 1 ? "fork" : "forks"}`;

      return [
        `- [${escapeMarkdownText(repository.name)}](${url}) — ${description}`,
        `  ${stars} · ${forks}${language} · Updated ${pushed}`,
      ].join("\n");
    })
    .join("\n");
}

export function renderRepositoryLanguages(value: unknown, owner: string): string {
  if (!Array.isArray(value)) {
    throw new Error("GitHub repository response must be an array.");
  }

  const counts = new Map<string, number>();
  for (const repository of value
    .map(parseRepository)
    .filter((entry) => isEligibleRepository(entry, owner))) {
    if (repository.language) {
      counts.set(repository.language, (counts.get(repository.language) ?? 0) + 1);
    }
  }

  const languages = [...counts.entries()].sort(
    ([leftLanguage, leftCount], [rightLanguage, rightCount]) =>
      rightCount - leftCount ||
      (leftLanguage < rightLanguage ? -1 : leftLanguage > rightLanguage ? 1 : 0),
  );

  if (languages.length === 0) return "_No language metadata available._";

  return languages
    .map(
      ([language, count]) =>
        `- ${escapeMarkdownText(language)} — ${count} ${count === 1 ? "repository" : "repositories"}`,
    )
    .join("\n");
}

export function replaceFeaturedRepositories(
  readme: string,
  generated: string,
): { content: string; changed: boolean } {
  const startCount = readme.split(START_MARKER).length - 1;
  const endCount = readme.split(END_MARKER).length - 1;
  const startIndex = readme.indexOf(START_MARKER);
  const endIndex = readme.indexOf(END_MARKER);

  if (startCount !== 1 || endCount !== 1 || startIndex >= endIndex) {
    throw new Error("README must contain exactly one featured repository marker pair.");
  }

  const lineEnding = readme.includes("\r\n") ? "\r\n" : "\n";
  const content =
    readme.slice(0, startIndex + START_MARKER.length) +
    lineEnding +
    lineEnding +
    generated.trim() +
    lineEnding +
    lineEnding +
    readme.slice(endIndex);

  return { content, changed: content !== readme };
}

async function fetchRepositories(): Promise<unknown[]> {
  const repositories: unknown[] = [];

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const url = new URL(API_URL);
    url.search = new URLSearchParams({
      type: "owner",
      sort: "pushed",
      per_page: String(PAGE_SIZE),
      page: String(page),
    }).toString();
    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2026-03-10",
      },
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      throw new Error(`GitHub repository request failed with HTTP ${response.status}.`);
    }

    const pageData: unknown = await response.json();
    if (!Array.isArray(pageData)) {
      throw new Error("GitHub repository response must be an array.");
    }
    repositories.push(...pageData);
    if (pageData.length < PAGE_SIZE) return repositories;
  }

  throw new Error(`GitHub repository listing exceeded the ${MAX_PAGES}-page safety limit.`);
}

export async function updateProfileReadme(): Promise<boolean> {
  const repositories = await fetchRepositories();
  const selected = selectFeaturedRepositories(repositories, "Vendetta0462");
  const readme = await fs.readFile(README_PATH, "utf8");
  const generated = [
    "### Languages represented in my public repositories",
    "",
    renderRepositoryLanguages(repositories, "Vendetta0462"),
    "",
    "### Selected projects",
    "",
    renderFeaturedRepositories(selected),
  ].join("\n");
  const updated = replaceFeaturedRepositories(readme, generated);

  if (updated.changed) await fs.writeFile(README_PATH, updated.content, "utf8");
  return updated.changed;
}

async function main(): Promise<void> {
  try {
    const changed = await updateProfileReadme();
    console.log(
      changed ? "Updated featured repositories in README.md." : "README.md is up to date.",
    );
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  await main();
}
