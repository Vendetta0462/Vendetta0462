import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  isSelfAuthor,
  loadArchive,
  loadCvPreset,
  localize,
  selectItemsForPreset,
  type CvPreset,
  type MasterArchive,
} from "../src/lib/archive";
import type { Locale, LocalizedText } from "../src/lib/text";

export function escapeLatex(input: string): string {
  const parts = input.split(/(\$[^$]+\$)/g);
  return parts
    .map((part) => {
      if (part.startsWith("$") && part.endsWith("$") && part.length > 2) return part;
      return part
        .replace(/\\/g, "\\textbackslash ")
        .replace(/&/g, "\\&")
        .replace(/%/g, "\\%")
        .replace(/_/g, "\\_")
        .replace(/#/g, "\\#")
        .replace(/\{/g, "\\{")
        .replace(/\}/g, "\\}")
        .replace(/~/g, "\\textasciitilde ")
        .replace(/\^/g, "\\textasciicircum ");
    })
    .join("");
}

function text(value: LocalizedText, locale: Locale): string {
  return escapeLatex(localize(value, locale));
}

function itemize(lines: string[], nested = false): string {
  if (lines.length === 0) return "";
  const indent = nested ? "\t" : "";
  return `\\begin{itemize}\n${lines.map((line) => `${indent}\\item ${line}`).join("\n")}\n\\end{itemize}\n`;
}

export function publicPreset(): CvPreset {
  return loadCvPreset("cv/presets/public.yaml");
}

export function resolvePresetTargets(preset: CvPreset, langOverride?: Locale): CvPreset[] {
  if (langOverride) {
    const localizedOutput = preset.outputs?.[langOverride];
    return [
      {
        ...preset,
        lang: langOverride,
        outputTexPath: localizedOutput?.outputTexPath ?? preset.outputTexPath,
        outputPdfPath: localizedOutput?.outputPdfPath ?? preset.outputPdfPath,
      },
    ];
  }

  if (preset.outputs) {
    const locales: Locale[] = ["en", "es"];
    const targets: CvPreset[] = [];
    for (const locale of locales) {
      const output = preset.outputs[locale];
      if (output) {
        targets.push({
          ...preset,
          lang: locale,
          outputTexPath: output.outputTexPath,
          outputPdfPath: output.outputPdfPath,
        });
      }
    }
    if (targets.length > 0) return targets;
  }

  return [preset];
}

export function generateLatex(archive: MasterArchive, preset: CvPreset): string {
  const locale = preset.lang;
  const profile = archive.profile;
  const selectedEmailIds = preset.selectedEmails
    ? new Set(preset.selectedEmails)
    : new Set(profile.emails.filter((email) => email.showOnSite).map((email) => email.id));
  const emails = profile.emails.filter((email) => selectedEmailIds.has(email.id));

  const headerParts = [
    `\\href{mailto:${escapeLatex(emails[0]?.address ?? "")}}{${escapeLatex(emails[0]?.address ?? "")}}`,
  ];
  if (preset.includePhone) {
    const phone = process.env.CV_PHONE?.trim();
    if (!phone) {
      throw new Error("CV_PHONE must be set locally to include a phone number.");
    }
    headerParts.push(escapeLatex(phone));
  }
  if (emails.length > 1) {
    for (const email of emails.slice(1)) {
      headerParts.push(
        `\\href{mailto:${escapeLatex(email.address)}}{${escapeLatex(email.address)}}`,
      );
    }
  }

  const education = archive.education.filter((item) => item.showOnSite);
  const research = selectItemsForPreset(archive.research, preset);
  const allAcademicWorks = [...archive.publications, ...archive.contributions].sort((a, b) =>
    b.dateSort.localeCompare(a.dateSort),
  );
  const publications = selectItemsForPreset(allAcademicWorks, preset);
  const honors = selectItemsForPreset(archive.honors, preset);
  const outreach = selectItemsForPreset(archive.outreach, preset);
  const skills = archive.skills.filter(
    (group) => group.showOnSite && !preset.excludeIds.includes(group.id),
  );

  const educationLines = education.map((item) => {
    const honorsText = locale === "es" ? (item.honors.es ?? item.honors.en) : item.honors.en;
    const degree = text(item.degree, locale);
    const rank = text(item.rank, locale);
    const thesis = text(item.thesis, locale);
    const location = text(item.location, locale);
    const coursework = item.coursework
      .filter((course) => course.showInCv)
      .map((course) => text(course.name, locale))
      .join(", ");
    return [
      `\\textbf{${escapeLatex(item.institution)} (${escapeLatex(item.period)})} \\hfill ${location}\\\\`,
      `\\textit{${degree}} \\hfill ${text(item.graduated, locale)}`,
      itemize([
        `\\textbf{${locale === "es" ? "Distinción académica" : "Academic distinction"}:} ${escapeLatex(honorsText)}; ${locale === "es" ? "Promedio" : "GPA"}: \\textbf{${escapeLatex(item.gpa)}} (${rank}).`,
        `\\textbf{${locale === "es" ? "Tesis de pregrado" : "Undergraduate thesis"}:} ${thesis}.`,
        ...(coursework
          ? [
              `\\textbf{${locale === "es" ? "Cursos relevantes" : "Selected coursework"}:} ${coursework}.`,
            ]
          : []),
      ]),
    ].join("\n");
  });

  const researchLines = research.map((item) =>
    [
      `\\textbf{${escapeLatex(item.institution)}} \\hfill ${text(item.location, locale)}\\\\`,
      `\\textit{${text(item.role, locale)}} \\hfill ${text(item.period, locale)}`,
      itemize(item.bullets.map((bullet) => text(bullet, locale))),
    ].join("\n"),
  );

  const honorLines = honors.map((item) => {
    const subitems = item.subitems
      .map((subitem) => text(subitem, locale))
      .map((subitem) => `\\item ${subitem}`)
      .join("\n");
    return `\\textbf{${text(item.title, locale)} (${escapeLatex(item.year)}):} ${text(item.description, locale)}${subitems ? `\n\\begin{itemize}[label={$\\circ$}]\n${subitems}\n\\end{itemize}` : ""}`;
  });

  const publicationLines = publications.map((item) => {
    const authors = item.authors
      .map((author) =>
        isSelfAuthor(author, profile) ? `\\textbf{${escapeLatex(author)}}` : escapeLatex(author),
      )
      .join(", ");
    const details = [
      authors,
      `\\textit{${text(item.title, locale)}}`,
      text(item.venue, locale),
      String(item.year),
    ].join(", ");
    const url = item.url
      ? ` \\href{${escapeLatex(item.url)}}{${escapeLatex(item.doi ?? item.arxivId ?? (locale === "es" ? "Enlace" : "Link"))}}`
      : "";
    return `${details}${url}.`;
  });

  const outreachLines = outreach.map(
    (item) =>
      `\\textbf{${escapeLatex(item.organization)}} (${text(item.period, locale)}): \\textit{${text(item.title, locale)}} --- ${text(item.description, locale)}.`,
  );

  const skillLines = skills.map((group) => {
    const names = group.items
      .filter((item) => item.showInCv)
      .map((item) => text(item.name, locale))
      .join(", ");
    return `\\textbf{${text(group.title, locale)}:} ${names}.`;
  });

  return `\\documentclass[10pt,letterpaper]{article}
\\usepackage[utf8]{inputenc}
\\usepackage[T1]{fontenc}
\\usepackage{amsmath}
\\usepackage{helvet}
\\renewcommand{\\familydefault}{\\sfdefault}
\\usepackage[top=0.5in,bottom=0.5in,left=0.6in,right=0.6in]{geometry}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage{hyperref}
\\usepackage{xcolor}
\\definecolor{primary}{RGB}{15,32,67}
\\definecolor{darkgray}{RGB}{50,50,50}
\\hypersetup{colorlinks=true,linkcolor=primary,urlcolor=primary,pdftitle={${escapeLatex(profile.fullName)} - CV},pdfauthor={${escapeLatex(profile.fullName)}}}
\\titleformat{\\section}{\\large\\bfseries\\color{primary}}{}{0em}{}[\\color{primary}\\titlerule]
\\titlespacing*{\\section}{0pt}{8pt}{4pt}
\\setlist[itemize]{leftmargin=1.1em,labelsep=0.3em,itemsep=2pt,parsep=0pt,topsep=2pt}
\\pagestyle{empty}
\\begin{document}
\\begin{center}
{\\Huge\\bfseries\\color{primary} ${escapeLatex(profile.fullName)}}\\\\[3pt]
{\\large\\bfseries ${text(profile.cvSubtitle, locale)}}\\\\[5pt]
\\color{darkgray}
${headerParts.join(" \\(\\cdot\\) ")}\\\\[2pt]
\\href{${escapeLatex(profile.links.orcid)}}{ORCID: ${escapeLatex(profile.links.orcidId)}} \\(\\cdot\\)
\\href{${escapeLatex(profile.links.scholar)}}{Google Scholar} \\(\\cdot\\)
\\href{${escapeLatex(profile.links.github)}}{GitHub: ${escapeLatex(profile.links.githubHandle)}} \\(\\cdot\\)
\\href{${escapeLatex(profile.links.linkedin)}}{LinkedIn: ${escapeLatex(profile.links.linkedinHandle)}}
\\end{center}

\\section*{${locale === "es" ? "Perfil Académico" : "Academic Profile"}}
${text(profile.shortBio, locale)}

\\section*{${locale === "es" ? "Educación" : "Education"}}
${educationLines.join("\n\n")}

\\section*{${escapeLatex(locale === "es" ? "Honores, Premios y Becas" : "Honors, Awards & Grants")}}
${itemize(honorLines)}

\\section*{${locale === "es" ? "Experiencia de Investigación" : "Research Experience"}}
${researchLines.join("\n\n")}

\\section*{${locale === "es" ? "Publicaciones y Presentaciones" : "Publications and Presentations"}}
${itemize(publicationLines)}

\\section*{${escapeLatex(locale === "es" ? "Divulgación, Docencia y Liderazgo" : "Outreach, Teaching & Leadership")}}
${itemize(outreachLines)}

\\section*{${escapeLatex(locale === "es" ? "Habilidades Técnicas e Idiomas" : "Technical & Language Skills")}}
${itemize(skillLines)}
\\end{document}
`;
}

export function generatePublicPdf(texPath: string, pdfPath: string): void {
  fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
  const absoluteTexPath = path.resolve(texPath);
  const absolutePdfDir = path.resolve(path.dirname(pdfPath));
  const result = spawnSync(
    "pdflatex",
    [
      "-interaction=nonstopmode",
      "-halt-on-error",
      `-output-directory=${absolutePdfDir}`,
      absoluteTexPath,
    ],
    { cwd: process.cwd(), encoding: "utf8" },
  );
  if (result.status !== 0) {
    throw new Error(`pdflatex failed:\n${result.stdout}\n${result.stderr}`);
  }
  const baseName = path.basename(texPath, ".tex");
  const compiledName = `${baseName}.pdf`;
  const compiledPdf = path.join(absolutePdfDir, compiledName);
  const requestedPdf = path.resolve(pdfPath);
  if (compiledPdf !== requestedPdf && fs.existsSync(compiledPdf)) {
    fs.renameSync(compiledPdf, requestedPdf);
  }
  for (const ext of [".aux", ".log", ".out", ".fls", ".fdb_latexmk"]) {
    const auxFile = path.join(absolutePdfDir, `${baseName}${ext}`);
    if (fs.existsSync(auxFile)) fs.unlinkSync(auxFile);
  }
}

function main(): void {
  const presetArgIndex = process.argv.indexOf("--preset");
  const presetPath =
    presetArgIndex >= 0 && process.argv[presetArgIndex + 1]
      ? process.argv[presetArgIndex + 1]
      : "cv/presets/public.yaml";
  const langArgIndex = process.argv.indexOf("--lang");
  const rawLangArg = langArgIndex >= 0 ? process.argv[langArgIndex + 1] : undefined;
  const langArg: Locale | undefined =
    rawLangArg === "en" || rawLangArg === "es" ? rawLangArg : undefined;
  const texOnly = process.argv.includes("--tex-only");

  const basePreset = loadCvPreset(presetPath);
  if (basePreset.includePhone && basePreset.id === "public") {
    throw new Error("Public preset must never include a phone number.");
  }

  const archive = loadArchive();
  const targets = resolvePresetTargets(basePreset, langArg);

  for (const target of targets) {
    const tex = generateLatex(archive, target);
    const texPath = path.resolve(target.outputTexPath);
    fs.mkdirSync(path.dirname(texPath), { recursive: true });
    fs.writeFileSync(texPath, tex, "utf8");
    console.log(`Generated ${target.outputTexPath}`);

    if (!texOnly) {
      generatePublicPdf(texPath, path.resolve(target.outputPdfPath));
      console.log(`Generated ${target.outputPdfPath}`);
    }
  }
}

const entry = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (entry.endsWith("generate-cv.ts")) main();
