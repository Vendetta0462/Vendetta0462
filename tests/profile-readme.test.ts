import { describe, expect, it } from "vitest";
import {
  replaceFeaturedRepositories,
  renderRepositoryLanguages,
  renderFeaturedRepositories,
  selectFeaturedRepositories,
} from "../scripts/update-profile-readme";

function repository(
  name: string,
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    name,
    owner: { login: "Vendetta0462" },
    private: false,
    fork: false,
    archived: false,
    description: `${name} project`,
    language: "TypeScript",
    stargazers_count: 0,
    forks_count: 0,
    pushed_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("GitHub profile README repository section", () => {
  it("filters ineligible repositories and ranks eligible repositories deterministically", () => {
    const repositories = [
      repository("top-stars", { stargazers_count: 3, pushed_at: "2024-01-01T00:00:00Z" }),
      repository("older-tie", { stargazers_count: 2, forks_count: 1 }),
      repository("newer-tie", {
        stargazers_count: 2,
        forks_count: 1,
        pushed_at: "2026-02-01T00:00:00Z",
      }),
      repository("lower-stars", { stargazers_count: 1, forks_count: 4 }),
      repository("private", { private: true, stargazers_count: 99 }),
      repository("fork", { fork: true, stargazers_count: 99 }),
      repository("archived", { archived: true, stargazers_count: 99 }),
      repository("Vendetta0462", { stargazers_count: 99 }),
      repository("not-owned", { owner: { login: "another-user" }, stargazers_count: 99 }),
    ];

    expect(
      selectFeaturedRepositories(repositories, "Vendetta0462", 4).map(({ name }) => name),
    ).toEqual(["top-stars", "newer-tie", "older-tie", "lower-stars"]);
  });

  it("summarizes primary languages from eligible public original repositories", () => {
    const repositories = [
      repository("python-a", { language: "Python" }),
      repository("python-b", { language: "Python" }),
      repository("cpp", { language: "C++" }),
      repository("private", { language: "Rust", private: true }),
      repository("fork", { language: "Go", fork: true }),
      repository("archived", { language: "Java", archived: true }),
      repository("profile", { name: "Vendetta0462", language: "Ruby" }),
    ];

    expect(renderRepositoryLanguages(repositories, "Vendetta0462")).toBe(
      "- Python — 2 repositories\n- C\\+\\+ — 1 repository",
    );
  });

  it("escapes API-provided descriptions before rendering Markdown", () => {
    const selected = selectFeaturedRepositories(
      [
        repository("safe-project", {
          description: "A [great] project | <script>\nsecond line",
        }),
      ],
      "Vendetta0462",
    );

    const markdown = renderFeaturedRepositories(selected);

    expect(markdown).toContain("A \\[great\\] project \\| &lt;script&gt; second line");
    expect(markdown).not.toContain("<script>");
    expect(markdown).not.toContain("\nsecond line");
  });

  it("uses singular forms for one star and one fork", () => {
    const selected = selectFeaturedRepositories(
      [repository("singular-counts", { stargazers_count: 1, forks_count: 1 })],
      "Vendetta0462",
    );

    expect(renderFeaturedRepositories(selected)).toContain("1 star · 1 fork");
  });

  it("replaces only the marked repository block and reports unchanged content", () => {
    const original = [
      "# Profile",
      "<!-- featured-repositories:start -->",
      "old generated content",
      "<!-- featured-repositories:end -->",
      "Keep this authored section.",
    ].join("\n");
    const updated = replaceFeaturedRepositories(original, "new generated content");

    expect(updated.content).toContain("# Profile");
    expect(updated.content).toContain(
      "<!-- featured-repositories:start -->\n\nnew generated content\n\n<!-- featured-repositories:end -->",
    );
    expect(updated.content).toContain("new generated content");
    expect(updated.content).toContain("Keep this authored section.");
    expect(updated.changed).toBe(true);
    expect(replaceFeaturedRepositories(updated.content, "new generated content").changed).toBe(
      false,
    );
  });

  it("rejects malformed repository data and missing or duplicate markers", () => {
    expect(() => selectFeaturedRepositories([{ name: "untrusted" }], "Vendetta0462")).toThrow(
      "Invalid repository metadata",
    );
    expect(() => replaceFeaturedRepositories("# No markers", "generated")).toThrow(
      "exactly one featured repository marker pair",
    );
    expect(() =>
      replaceFeaturedRepositories(
        "<!-- featured-repositories:start -->\n<!-- featured-repositories:end -->\n<!-- featured-repositories:start -->\n<!-- featured-repositories:end -->",
        "generated",
      ),
    ).toThrow("exactly one featured repository marker pair");
  });
});
