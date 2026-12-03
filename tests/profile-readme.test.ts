import fs from "node:fs";
import { describe, expect, it } from "vitest";
import {
  renderTechnologyBadges,
  replaceTechnologyBadges,
} from "../scripts/update-profile-readme";

function repository(
  name: string,
  language: string | null,
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    name,
    owner: { login: "Vendetta0462" },
    private: false,
    fork: false,
    archived: false,
    language,
    ...overrides,
  };
}

describe("GitHub profile README technology badges", () => {
  it("keeps the profile compact and avoids selected projects or a GitHub self-link", () => {
    const readme = fs.readFileSync("README.md", "utf8");

    expect(readme).toContain("readme-typing-svg.demolab.com");
    expect(readme).toContain("shields.io/badge/Personal%20site");
    expect(readme).toContain("shields.io/badge/LinkedIn");
    expect(readme).toContain("shields.io/badge/Google%20Scholar");
    expect(readme).toContain("shields.io/badge/ORCID");
    expect(readme).not.toContain("Selected projects");
    expect(readme).not.toContain("https://github.com/Vendetta0462");
  });

  it("renders one linked badge per eligible public repository language", () => {
    const repositories = [
      repository("python-a", "Python"),
      repository("python-b", "Python"),
      repository("cpp", "C++"),
      repository("jupyter", "Jupyter Notebook"),
      repository("private", "Rust", { private: true }),
      repository("fork", "Go", { fork: true }),
      repository("archived", "Java", { archived: true }),
      repository("profile", "Ruby", { name: "Vendetta0462" }),
      repository("not-owned", "TypeScript", { owner: { login: "another-user" } }),
    ];

    const badges = renderTechnologyBadges(repositories, "Vendetta0462");

    expect(badges).toContain(
      "[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)",
    );
    expect(badges).toContain(
      "[![C++](https://img.shields.io/badge/C%2B%2B-00599C?style=for-the-badge&logo=cplusplus&logoColor=white)](https://isocpp.org/)",
    );
    expect(badges).toContain(
      "[![Jupyter](https://img.shields.io/badge/Jupyter-F37626?style=for-the-badge&logo=jupyter&logoColor=white)](https://jupyter.org/)",
    );
    expect(badges.match(/shields\.io\/badge\/Python/g)).toHaveLength(1);
    expect(badges).not.toContain("Rust");
    expect(badges).not.toContain("Go");
    expect(badges).not.toContain("Java");
    expect(badges).not.toContain("Ruby");
    expect(badges).not.toContain("TypeScript");
  });

  it("encodes unknown language labels safely and keeps them visible", () => {
    const badges = renderTechnologyBadges(
      [repository("unexpected", "Odd [Language]")],
      "Vendetta0462",
    );

    expect(badges).toContain("![Odd \\[Language\\]]");
    expect(badges).toContain("Odd%20%5BLanguage%5D");
    expect(badges).not.toContain("](javascript:");
  });

  it("replaces only the technology marker block and reports unchanged content", () => {
    const original = [
      "# Profile",
      "<!-- technology-badges:start -->",
      "old badges",
      "<!-- technology-badges:end -->",
      "Keep this authored section.",
    ].join("\n");
    const updated = replaceTechnologyBadges(original, "new badges");

    expect(updated.content).toContain("# Profile");
    expect(updated.content).toContain(
      "<!-- technology-badges:start -->\n\nnew badges\n\n<!-- technology-badges:end -->",
    );
    expect(updated.content).toContain("Keep this authored section.");
    expect(updated.changed).toBe(true);
    expect(replaceTechnologyBadges(updated.content, "new badges").changed).toBe(false);
  });

  it("rejects malformed repository data and missing or duplicate markers", () => {
    expect(() => renderTechnologyBadges([{ name: "untrusted" }], "Vendetta0462")).toThrow(
      "Invalid repository metadata",
    );
    expect(() => replaceTechnologyBadges("# No markers", "generated")).toThrow(
      "exactly one technology badge marker pair",
    );
    expect(() =>
      replaceTechnologyBadges(
        "<!-- technology-badges:start -->\n<!-- technology-badges:end -->\n<!-- technology-badges:start -->\n<!-- technology-badges:end -->",
        "generated",
      ),
    ).toThrow("exactly one technology badge marker pair");
  });
});
