import { describe, expect, it } from "vitest";
import {
  filterFeatured,
  filterForPublicCv,
  filterForSite,
  loadArchive,
  selectItemsForPreset,
  type CvPreset,
} from "../src/lib/archive";

describe("master career archive", () => {
  it("loads and validates all YAML collections", () => {
    const archive = loadArchive();

    expect(archive.profile.fullName).toBe("Nicolas Mantilla Molina");
    expect(archive.education.length).toBeGreaterThan(0);
    expect(archive.research.length).toBeGreaterThan(0);
    expect(archive.publications.length).toBeGreaterThan(0);
    expect(archive.contributions.length).toBeGreaterThan(0);
    expect(archive.honors.length).toBeGreaterThan(0);
    expect(archive.outreach.length).toBeGreaterThan(0);
    expect(archive.skills.length).toBeGreaterThan(0);
  });

  it("requires unique IDs within every public record collection", () => {
    const archive = loadArchive();
    const collections = [
      ["education", archive.education],
      ["research", archive.research],
      ["publications", archive.publications],
      ["contributions", archive.contributions],
      ["honors", archive.honors],
      ["outreach", archive.outreach],
      ["skills", archive.skills],
    ] as const;

    for (const [label, items] of collections) {
      const ids = items.map((item) => item.id);
      expect(new Set(ids).size, `duplicate ids in ${label}`).toBe(ids.length);
    }

    for (const group of archive.skills) {
      const ids = group.items.map((item) => item.id);
      expect(new Set(ids).size, `duplicate skill ids in ${group.id}`).toBe(ids.length);
    }
  });

  it("provides complete Spanish text for every showOnSite record", () => {
    const archive = loadArchive();
    const visibleCollections = [
      ...archive.education,
      ...archive.research,
      ...archive.publications,
      ...archive.contributions,
      ...archive.honors,
      ...archive.outreach,
      ...archive.skills,
    ].filter((item) => item.showOnSite);

    function assertLocalized(value: unknown, context: string): void {
      if (Array.isArray(value)) {
        value.forEach((item, index) => assertLocalized(item, `${context}[${index}]`));
        return;
      }
      if (value && typeof value === "object") {
        const record = value as Record<string, unknown>;
        if ("en" in record) {
          expect(record.en, `${context}.en`).toBeTruthy();
          expect(record.es, `${context}.es`).toBeTruthy();
        } else {
          Object.entries(record).forEach(([key, nested]) =>
            assertLocalized(nested, `${context}.${key}`),
          );
        }
      }
    }

    for (const item of visibleCollections) {
      assertLocalized(item, item.id);
    }

    for (const email of archive.profile.emails.filter((item) => item.showOnSite)) {
      assertLocalized(email.label, `profile.email.${email.id}`);
    }
  });

  it("isolates site visibility and public-CV visibility", () => {
    const archive = loadArchive();
    const research = archive.research;

    expect(filterForSite(research)).toEqual(research.filter((item) => item.showOnSite));
    expect(filterForPublicCv(research)).toEqual(research.filter((item) => item.showInCv));
    expect(filterFeatured(research)).toEqual(
      research.filter((item) => item.showOnSite && item.featured),
    );
  });

  it("can explicitly select a hidden preset record", () => {
    const hidden = {
      id: "hidden-record",
      showInCv: false,
      tags: ["nuclear"],
    };
    const publicRecord = {
      id: "public-record",
      showInCv: true,
      tags: ["general"],
    };

    const preset = {
      includeIds: ["hidden-record"],
      excludeIds: [],
      includeTags: undefined,
    } satisfies Pick<CvPreset, "includeIds" | "excludeIds" | "includeTags">;

    expect(selectItemsForPreset([hidden, publicRecord], preset)).toEqual([hidden]);
  });
});
