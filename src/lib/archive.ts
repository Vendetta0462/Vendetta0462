import fs from "node:fs";
import path from "node:path";
import { load as loadYaml } from "js-yaml";
import { z } from "zod";
import type { Locale, LocalizedText } from "./text";

export const LocalizedTextSchema = z.object({
  en: z.string().min(1),
  es: z.string().min(1).optional(),
});

const EmailEntrySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  address: z.string().email(),
  label: LocalizedTextSchema,
  showOnSite: z.boolean().default(true),
  showInCv: z.boolean().default(true),
});

export const ProfileSchema = z.object({
  fullName: z.string().min(1),
  citationName: z.string().min(1),
  initials: z.string().min(1).max(4),
  headline: LocalizedTextSchema,
  cvSubtitle: LocalizedTextSchema,
  location: LocalizedTextSchema,
  statusBadge: LocalizedTextSchema,
  shortBio: LocalizedTextSchema,
  narrativeTitle: LocalizedTextSchema,
  narrative: z.array(LocalizedTextSchema).min(1),
  emails: z.array(EmailEntrySchema).min(1),
  private: z
    .object({
      phone: z.string().min(5).optional(),
    })
    .default({}),
  links: z.object({
    github: z.string().url(),
    githubHandle: z.string().min(1),
    linkedin: z.string().url(),
    linkedinHandle: z.string().min(1),
    orcid: z.string().url(),
    orcidId: z.string().min(1),
    scholar: z.string().url(),
  }),
  seo: z.object({
    alternateNames: z.array(z.string()).default([]),
    keywords: z.object({
      en: z.array(z.string()),
      es: z.array(z.string()),
    }),
  }),
});

const CourseItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: LocalizedTextSchema,
  showOnSite: z.boolean().default(true),
  showInCv: z.boolean().default(true),
  tags: z.array(z.string()).default([]),
});

export const EducationSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  institution: z.string().min(1),
  shortInstitution: z.string().min(1),
  location: LocalizedTextSchema,
  degree: LocalizedTextSchema,
  period: z.string().min(1),
  graduated: LocalizedTextSchema,
  gpa: z.string().min(1),
  rank: LocalizedTextSchema,
  honors: LocalizedTextSchema,
  thesis: LocalizedTextSchema,
  coursework: z.array(CourseItemSchema).default([]),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(true),
  showOnSite: z.boolean().default(true),
  showInCv: z.boolean().default(true),
});

export const ResearchSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  institution: z.string().min(1),
  department: LocalizedTextSchema.optional(),
  location: LocalizedTextSchema,
  role: LocalizedTextSchema,
  period: LocalizedTextSchema,
  dateSort: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),
  summary: LocalizedTextSchema,
  bullets: z.array(LocalizedTextSchema).min(1),
  methods: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  showOnSite: z.boolean().default(true),
  showInCv: z.boolean().default(true),
});

export const PUBLICATION_KINDS = ["manuscript", "preprint"] as const;
export const CONTRIBUTION_KINDS = ["poster", "talk", "workshop", "school"] as const;

export const PublicationOnlyKindSchema = z.enum(PUBLICATION_KINDS);
export const ContributionKindSchema = z.enum(CONTRIBUTION_KINDS);

export const PublicationKindSchema = z.enum([...PUBLICATION_KINDS, ...CONTRIBUTION_KINDS]);

export type PublicationKind = z.infer<typeof PublicationKindSchema>;
export type ContributionKind = z.infer<typeof ContributionKindSchema>;

export const PublicationFigureSchema = z.object({
  src: z.string().min(1),
  kind: z.enum(["paper-figure", "schematic"]),
  alt: LocalizedTextSchema,
  caption: LocalizedTextSchema.optional(),
});

export const PublicationSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: LocalizedTextSchema,
  kind: PublicationKindSchema,
  authors: z.array(z.string()).min(1),
  venue: LocalizedTextSchema,
  location: LocalizedTextSchema.optional(),
  year: z.number().int().min(2015).max(2100),
  dateSort: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),
  status: LocalizedTextSchema.optional(),
  arxivId: z.string().optional(),
  doi: z.string().optional(),
  url: z.string().url().optional(),
  summary: LocalizedTextSchema.optional(),
  bibtex: z.string().optional(),
  figure: PublicationFigureSchema.optional(),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  showOnSite: z.boolean().default(true),
  showInCv: z.boolean().default(true),
});

export const PublicationRecordSchema = PublicationSchema.extend({
  kind: PublicationOnlyKindSchema,
});

export const ContributionSchema = PublicationSchema.extend({
  kind: ContributionKindSchema,
});

export const HonorSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: LocalizedTextSchema,
  issuer: LocalizedTextSchema.optional(),
  year: z.string().min(1),
  dateSort: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),
  description: LocalizedTextSchema,
  subitems: z.array(LocalizedTextSchema).default([]),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  showOnSite: z.boolean().default(true),
  showInCv: z.boolean().default(true),
});

export const OutreachSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: LocalizedTextSchema,
  category: z.enum(["outreach", "teaching", "leadership", "media"]),
  organization: z.string().min(1),
  period: LocalizedTextSchema,
  dateSort: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),
  description: LocalizedTextSchema,
  url: z.string().url().optional(),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  showOnSite: z.boolean().default(true),
  showInCv: z.boolean().default(true),
});

const SkillEntrySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: LocalizedTextSchema,
  detail: LocalizedTextSchema.optional(),
  url: z.string().url().optional(),
  showOnSite: z.boolean().default(true),
  showInCv: z.boolean().default(true),
  tags: z.array(z.string()).default([]),
});

export const SkillGroupSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  category: z.enum(["programming", "tools", "ai", "spoken"]),
  title: LocalizedTextSchema,
  items: z.array(SkillEntrySchema).min(1),
  showOnSite: z.boolean().default(true),
  showInCv: z.boolean().default(true),
});

const CvLocaleOutputSchema = z.object({
  outputTexPath: z.string().min(1),
  outputPdfPath: z.string().min(1),
});

export const CvPresetSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  lang: z.enum(["en", "es"]).default("en"),
  includePhone: z.boolean().default(false),
  subtitle: LocalizedTextSchema.optional(),
  selectedEmails: z.array(z.string()).optional(),
  includeIds: z.array(z.string()).optional(),
  excludeIds: z.array(z.string()).default([]),
  includeTags: z.array(z.string()).optional(),
  outputTexPath: z.string().min(1),
  outputPdfPath: z.string().min(1),
  outputs: z
    .object({
      en: CvLocaleOutputSchema.optional(),
      es: CvLocaleOutputSchema.optional(),
    })
    .optional(),
});

export type Profile = z.infer<typeof ProfileSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Research = z.infer<typeof ResearchSchema>;
export type Publication = z.infer<typeof PublicationSchema>;
export type PublicationRecord = z.infer<typeof PublicationRecordSchema>;
export type Contribution = z.infer<typeof ContributionSchema>;
export type Honor = z.infer<typeof HonorSchema>;
export type Outreach = z.infer<typeof OutreachSchema>;
export type SkillGroup = z.infer<typeof SkillGroupSchema>;
export type CvPreset = z.infer<typeof CvPresetSchema>;

export interface MasterArchive {
  profile: Profile;
  education: Education[];
  research: Research[];
  publications: PublicationRecord[];
  contributions: Contribution[];
  honors: Honor[];
  outreach: Outreach[];
  skills: SkillGroup[];
}

const DEFAULT_ARCHIVE_DIR = path.resolve(process.cwd(), "archive", "data");

function loadYamlFile<T>(filePath: string, schema: z.ZodType<T>): T {
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = loadYaml(raw);
  const result = schema.safeParse(parsed);
  if (!result.success) {
    throw new Error(
      `Invalid archive schema in ${path.basename(filePath)}:\n${result.error.message}`,
    );
  }
  return result.data;
}

function assertUniqueIds(items: Array<{ id: string }>, label: string): void {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) {
      throw new Error(`Duplicate id "${item.id}" in ${label}`);
    }
    seen.add(item.id);
  }
}

export function loadArchive(archiveDir = DEFAULT_ARCHIVE_DIR): MasterArchive {
  const profile = loadYamlFile(path.join(archiveDir, "profile.yaml"), ProfileSchema);
  const education = loadYamlFile(path.join(archiveDir, "education.yaml"), z.array(EducationSchema));
  const research = loadYamlFile(path.join(archiveDir, "research.yaml"), z.array(ResearchSchema));
  const publications = loadYamlFile(
    path.join(archiveDir, "publications.yaml"),
    z.array(PublicationRecordSchema),
  );
  const contributions = loadYamlFile(
    path.join(archiveDir, "contributions.yaml"),
    z.array(ContributionSchema),
  );
  const honors = loadYamlFile(path.join(archiveDir, "honors.yaml"), z.array(HonorSchema));
  const outreach = loadYamlFile(path.join(archiveDir, "outreach.yaml"), z.array(OutreachSchema));
  const skills = loadYamlFile(path.join(archiveDir, "skills.yaml"), z.array(SkillGroupSchema));

  assertUniqueIds(education, "education.yaml");
  assertUniqueIds(research, "research.yaml");
  assertUniqueIds(publications, "publications.yaml");
  assertUniqueIds(contributions, "contributions.yaml");
  assertUniqueIds([...publications, ...contributions], "publications.yaml + contributions.yaml");
  assertUniqueIds(honors, "honors.yaml");
  assertUniqueIds(outreach, "outreach.yaml");
  assertUniqueIds(skills, "skills.yaml");

  return {
    profile,
    education,
    research: [...research].sort((a, b) => b.dateSort.localeCompare(a.dateSort)),
    publications: [...publications].sort((a, b) => b.dateSort.localeCompare(a.dateSort)),
    contributions: [...contributions].sort((a, b) => b.dateSort.localeCompare(a.dateSort)),
    honors: [...honors].sort((a, b) => b.dateSort.localeCompare(a.dateSort)),
    outreach: [...outreach].sort((a, b) => b.dateSort.localeCompare(a.dateSort)),
    skills,
  };
}

export function loadCvPreset(presetPath: string): CvPreset {
  return loadYamlFile(path.resolve(presetPath), CvPresetSchema);
}

export function localize(text: LocalizedText, locale: Locale): string {
  if (locale === "es" && text.es && text.es.trim().length > 0) {
    return text.es;
  }
  return text.en;
}

export function filterForSite<T extends { showOnSite: boolean }>(items: T[]): T[] {
  return items.filter((item) => item.showOnSite);
}

export function filterForPublicCv<T extends { showInCv: boolean }>(items: T[]): T[] {
  return items.filter((item) => item.showInCv);
}

export function filterFeatured<T extends { showOnSite: boolean; featured: boolean }>(
  items: T[],
): T[] {
  return items.filter((item) => item.showOnSite && item.featured);
}

/**
 * Selects records for a CV preset independently of showInCv/showOnSite when
 * includeIds or includeTags are specified; otherwise falls back to showInCv.
 */
export function selectItemsForPreset<T extends { id: string; showInCv: boolean; tags: string[] }>(
  items: T[],
  preset?: Pick<CvPreset, "includeIds" | "excludeIds" | "includeTags">,
): T[] {
  if (!preset) {
    return filterForPublicCv(items);
  }
  const excluded = new Set(preset.excludeIds ?? []);
  const hasExplicitFilter =
    (preset.includeIds && preset.includeIds.length > 0) ||
    (preset.includeTags && preset.includeTags.length > 0);

  return items.filter((item) => {
    if (excluded.has(item.id)) return false;
    if (!hasExplicitFilter) return item.showInCv;

    const idMatch = preset.includeIds?.includes(item.id) ?? false;
    const tagMatch = preset.includeTags
      ? item.tags.some((tag) => preset.includeTags?.includes(tag))
      : false;
    return idMatch || tagMatch;
  });
}

const publicationKindSet = new Set<string>(PUBLICATION_KINDS);
const contributionKindSet = new Set<string>(CONTRIBUTION_KINDS);

export function isPublicationRecord(item: Pick<Publication, "kind">): boolean {
  return publicationKindSet.has(item.kind);
}

export function isContributionRecord(item: Pick<Publication, "kind">): boolean {
  return contributionKindSet.has(item.kind);
}

export function filterPublications(items: Publication[]): Publication[] {
  return filterForSite(items).filter(isPublicationRecord);
}

export function filterContributions(items: Publication[]): Publication[] {
  return filterForSite(items).filter(isContributionRecord);
}

export function getPublicationYears(items: Publication[]): number[] {
  return [...new Set(items.map((item) => item.year))].sort((a, b) => b - a);
}

export function getPublicationTopics(items: Publication[]): string[] {
  const seen = new Set<string>();
  const allKinds = new Set<string>([...PUBLICATION_KINDS, ...CONTRIBUTION_KINDS]);
  for (const item of items) {
    for (const tag of item.tags) {
      if (!allKinds.has(tag)) seen.add(tag);
    }
  }
  return [...seen].sort((a, b) => a.localeCompare(b));
}

function normalizeAuthorName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function isSelfAuthor(
  author: string,
  identity: Pick<Profile, "citationName" | "fullName">,
): boolean {
  const normalized = normalizeAuthorName(author);
  return (
    normalized === normalizeAuthorName(identity.citationName) ||
    normalized === normalizeAuthorName(identity.fullName)
  );
}
