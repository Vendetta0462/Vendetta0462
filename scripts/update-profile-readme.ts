import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const README_PATH = path.resolve("README.md");
const API_URL = "https://api.github.com/users/Vendetta0462/repos";
const PAGE_SIZE = 100;
const MAX_PAGES = 20;
const START_MARKER = "<!-- technology-badges:start -->";
const END_MARKER = "<!-- technology-badges:end -->";

interface GitHubRepository {
  name: string;
  owner: { login: string };
  private: boolean;
  fork: boolean;
  archived: boolean;
  language: string | null;
}

interface TechnologyBadge {
  label: string;
  color: string;
  logo: string;
  url: string;
}

const TECHNOLOGY_BADGES: Record<string, TechnologyBadge> = {
  "C++": {
    label: "C++",
    color: "00599C",
    logo: "cplusplus",
    url: "https://isocpp.org/",
  },
  Fortran: {
    label: "Fortran",
    color: "734F96",
    logo: "fortran",
    url: "https://fortran-lang.org/",
  },
  HTML: {
    label: "HTML5",
    color: "E34F26",
    logo: "html5",
    url: "https://developer.mozilla.org/en-US/docs/Web/HTML",
  },
  "Jupyter Notebook": {
    label: "Jupyter",
    color: "F37626",
    logo: "jupyter",
    url: "https://jupyter.org/",
  },
  Mathematica: {
    label: "Mathematica",
    color: "DD1100",
    logo: "wolframmathematica",
    url: "https://www.wolfram.com/mathematica/",
  },
  Python: {
    label: "Python",
    color: "3776AB",
    logo: "python",
    url: "https://www.python.org/",
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseRepository(value: unknown, index: number): GitHubRepository {
  if (!isRecord(value) || !isRecord(value.owner)) {
    throw new Error(`Invalid repository metadata at index ${index}.`);
  }

  const { name, private: isPrivate, fork, archived, language } = value;
  const owner = value.owner.login;
  const validName = typeof name === "string" && /^[A-Za-z0-9._-]+$/.test(name);
  const validOwner = typeof owner === "string" && /^[A-Za-z0-9._-]+$/.test(owner);
  const validLanguage =
    language === null || (typeof language === "string" && language.length <= 80);

  if (
    !validName ||
    !validOwner ||
    typeof isPrivate !== "boolean" ||
    typeof fork !== "boolean" ||
    typeof archived !== "boolean" ||
    !validLanguage
  ) {
    throw new Error(`Invalid repository metadata at index ${index}.`);
  }

  return {
    name,
    owner: { login: owner },
    private: isPrivate,
    fork,
    archived,
    language,
  };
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
    .map((character) => ("\\[]".includes(character) ? `\\${character}` : character))
    .join("");
}

function renderTechnologyBadge(language: string): string {
  const technology = TECHNOLOGY_BADGES[language];
  const label = technology?.label ?? language;
  const color = technology?.color ?? "6E7781";
  const logo = technology?.logo
    ? `&logo=${technology.logo}&logoColor=white`
    : "";
  const image = `https://img.shields.io/badge/${encodeURIComponent(label)}-${color}?style=for-the-badge${logo}`;
  const markdownImage = `![${escapeMarkdownText(label)}](${image})`;

  return technology ? `[${markdownImage}](${technology.url})` : markdownImage;
}

export function renderTechnologyBadges(value: unknown, owner: string): string {
  if (!Array.isArray(value)) {
    throw new Error("GitHub repository response must be an array.");
  }

  const counts = new Map<string, number>();
  for (const repository of value.map(parseRepository)) {
    if (!isEligibleRepository(repository, owner) || !repository.language?.trim()) continue;
    counts.set(repository.language, (counts.get(repository.language) ?? 0) + 1);
  }

  const languages = [...counts.entries()].sort(
    ([leftLanguage, leftCount], [rightLanguage, rightCount]) =>
      rightCount - leftCount ||
      (leftLanguage < rightLanguage ? -1 : leftLanguage > rightLanguage ? 1 : 0),
  );

  if (languages.length === 0) return "_No public repository languages found._";
  return languages.map(([language]) => renderTechnologyBadge(language)).join(" ");
}

export function replaceTechnologyBadges(
  readme: string,
  generated: string,
): { content: string; changed: boolean } {
  const startCount = readme.split(START_MARKER).length - 1;
  const endCount = readme.split(END_MARKER).length - 1;
  const startIndex = readme.indexOf(START_MARKER);
  const endIndex = readme.indexOf(END_MARKER);

  if (startCount !== 1 || endCount !== 1 || startIndex >= endIndex) {
    throw new Error("README must contain exactly one technology badge marker pair.");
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
  const readme = await fs.readFile(README_PATH, "utf8");
  const updated = replaceTechnologyBadges(
    readme,
    renderTechnologyBadges(repositories, "Vendetta0462"),
  );

  if (updated.changed) await fs.writeFile(README_PATH, updated.content, "utf8");
  return updated.changed;
}

async function main(): Promise<void> {
  try {
    const changed = await updateProfileReadme();
    console.log(
      changed ? "Updated technology badges in README.md." : "README.md is up to date.",
    );
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  await main();
}
