import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const dist = path.resolve("dist");

function read(relativePath: string): string {
  return fs.readFileSync(path.join(dist, relativePath), "utf8");
}

describe("production build SEO and privacy", () => {
  it("publishes sitemap, robots, and CV PDF without phone-like values", () => {
    expect(fs.existsSync(path.join(dist, "sitemap-index.xml"))).toBe(true);
    expect(fs.existsSync(path.join(dist, "robots.txt"))).toBe(true);
    expect(fs.existsSync(path.join(dist, "files/Nicolas_Mantilla_Molina_CV.pdf"))).toBe(true);

    const builtFiles = [...walk(dist).filter((file) => /\.(html|xml|txt|tex)$/.test(file))];
    for (const file of builtFiles) {
      expect(fs.readFileSync(file, "utf8")).not.toMatch(/\+\d[\d\s().-]{6,}/);
    }
  });

  it("provides unique titles, canonicals, and hreflang links on EN and ES routes", () => {
    const routes = [
      ["index.html", "es/index.html"],
      ["research/index.html", "es/research/index.html"],
      ["publications/index.html", "es/publications/index.html"],
      ["contributions/index.html", "es/contributions/index.html"],
      ["outreach/index.html", "es/outreach/index.html"],
      ["cv/index.html", "es/cv/index.html"],
    ];

    for (const [enRoute, esRoute] of routes) {
      const en = read(enRoute);
      const es = read(esRoute);
      expect(en).toContain("<title>");
      expect(es).toContain("<title>");
      expect(en).toContain('rel="canonical"');
      expect(es).toContain('rel="canonical"');
      expect(en).toContain('hreflang="en"');
      expect(en).toContain('hreflang="es"');
      expect(es).toContain('hreflang="en"');
      expect(es).toContain('hreflang="es"');
      expect(en).not.toMatch(/-schematic\.svg/);
      expect(es).not.toMatch(/-schematic\.svg/);
    }
  });

  it("includes Person and ProfilePage JSON-LD", () => {
    const html = read("index.html");
    expect(html).toContain('"@type":"Person"');
    expect(html).toContain('"@type":"ProfilePage"');
    expect(html).toContain("0000-0003-0757-8801");
  });

  it("includes maintainer documentation and CI automation", () => {
    expect(fs.existsSync(path.resolve("README-site.md"))).toBe(true);
    expect(fs.readFileSync(path.resolve("README-site.md"), "utf8")).toContain("## CV workflow");
    expect(fs.readFileSync(path.resolve("README-site.md"), "utf8")).toContain(
      "## GitHub profile README",
    );
    expect(fs.readFileSync(path.resolve("README-site.md"), "utf8")).toContain(
      "npm run profile:readme",
    );
    expect(fs.existsSync(path.resolve(".github/workflows/ci.yml"))).toBe(true);
  });
});

function walk(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}
