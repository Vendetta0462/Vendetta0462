import type { Locale } from "../lib/text";

export const ui = {
  en: {
    nav: {
      home: "Home",
      research: "Research",
      publications: "Publications",
      contributions: "Contributions",
      outreach: "Outreach",
      cv: "CV",
    },
    theme: "Toggle theme",
    language: "Español",
    availability: "Open to research collaborations and graduate study",
    selectedResearch: "Selected research",
    selectedPublications: "Selected publications",
    background: "Research & background",
    education: "Education",
    methods: "Methods",
    viewAll: "View all",
    contact: "Contact",
    contactAndLinks: "Contact & links",
    links: "Links",
    archiveNote: "A living archive of research, teaching, and scientific outreach.",
    researchIntro:
      "Computational and theoretical work across nuclear physics, nuclear astrophysics, and open scientific data.",
    publicationsIntro: "Peer-reviewed manuscripts and preprints from the archive.",
    contributionsIntro:
      "Conference posters, invited talks, workshops, and schools from the archive.",
    seeContributions: "Looking for posters, talks, workshops, and schools? View Contributions",
    seePublications: "Looking for manuscripts and preprints? View Publications",
    outreachIntro:
      "Making technical knowledge useful beyond the research group through teaching and citizen science.",
    cvIntro: "A printable overview of my academic training, research, and technical experience.",
    downloadCv: "Download PDF CV",
    printCv: "Print this page",
    all: "All",
    manuscript: "Manuscripts",
    preprint: "Preprints",
    poster: "Posters",
    talk: "Talks",
    workshop: "Workshops",
    school: "Schools",
    kindSingular: {
      manuscript: "Manuscript",
      preprint: "Preprint",
      poster: "Poster",
      talk: "Talk",
      workshop: "Workshop",
      school: "School",
    },
    filterByYear: "Year",
    filterByTopic: "Topic",
    filterByType: "Type",
    resetFilters: "Reset filters",
    noMatchingPublications: "No publications match the selected filters.",
    noMatchingContributions: "No contributions match the selected filter.",
    viewRecord: "View record",
    copyBibtex: "Copy BibTeX",
    copied: "Copied",
    present: "Present",
    backToTop: "Back to top",
    technicalStack: "Technical stack",
    readFullBackground: "Full background in CV",
    previousItem: "Previous research highlight",
    nextItem: "Next research highlight",
  },
  es: {
    nav: {
      home: "Inicio",
      research: "Investigación",
      publications: "Publicaciones",
      contributions: "Contribuciones",
      outreach: "Divulgación",
      cv: "CV",
    },
    theme: "Cambiar tema",
    language: "English",
    availability: "Disponible para colaboraciones de investigación y estudios de posgrado",
    selectedResearch: "Investigación seleccionada",
    selectedPublications: "Publicaciones seleccionadas",
    background: "Trayectoria e investigación",
    education: "Formación",
    methods: "Métodos",
    viewAll: "Ver todo",
    contact: "Contacto",
    contactAndLinks: "Contacto y enlaces",
    links: "Enlaces",
    archiveNote: "Un archivo vivo de investigación, docencia y divulgación científica.",
    researchIntro:
      "Trabajo computacional y teórico en física nuclear, astrofísica nuclear y datos científicos abiertos.",
    publicationsIntro: "Manuscritos arbitrados y preprints del archivo.",
    contributionsIntro:
      "Pósteres en congresos, charlas invitadas, talleres y escuelas del archivo.",
    seeContributions: "¿Buscas pósteres, charlas, talleres y escuelas? Ver Contribuciones",
    seePublications: "¿Buscas manuscritos y preprints? Ver Publicaciones",
    outreachIntro:
      "Hacer útil el conocimiento técnico fuera del grupo de investigación mediante docencia y ciencia ciudadana.",
    cvIntro:
      "Un resumen imprimible de mi formación académica, investigación y experiencia técnica.",
    downloadCv: "Descargar CV en PDF",
    printCv: "Imprimir esta página",
    all: "Todo",
    manuscript: "Manuscritos",
    preprint: "Preprints",
    poster: "Pósteres",
    talk: "Charlas",
    workshop: "Talleres",
    school: "Escuelas",
    kindSingular: {
      manuscript: "Manuscrito",
      preprint: "Preprint",
      poster: "Póster",
      talk: "Charla",
      workshop: "Taller",
      school: "Escuela",
    },
    filterByYear: "Año",
    filterByTopic: "Tema",
    filterByType: "Tipo",
    resetFilters: "Restablecer filtros",
    noMatchingPublications: "No hay publicaciones que coincidan con los filtros seleccionados.",
    noMatchingContributions: "No hay contribuciones que coincidan con el filtro seleccionado.",
    viewRecord: "Ver registro",
    copyBibtex: "Copiar BibTeX",
    copied: "Copiado",
    present: "Presente",
    backToTop: "Volver arriba",
    technicalStack: "Herramientas técnicas",
    readFullBackground: "Trayectoria completa en el CV",
    previousItem: "Investigación destacada anterior",
    nextItem: "Siguiente investigación destacada",
  },
} as const;

const topicLabels: Record<string, { en: string; es: string }> = {
  astrophysics: { en: "Astrophysics", es: "Astrofísica" },
  "citizen-science": { en: "Citizen science", es: "Ciencia ciudadana" },
  communication: { en: "Science communication", es: "Divulgación" },
  computational: { en: "Computational", es: "Computacional" },
  "data-science": { en: "Data science", es: "Ciencia de datos" },
  leadership: { en: "Leadership", es: "Liderazgo" },
  "nuclear-astrophysics": { en: "Nuclear astrophysics", es: "Astrofísica nuclear" },
  "nuclear-physics": { en: "Nuclear physics", es: "Física nuclear" },
  outreach: { en: "Outreach", es: "Divulgación" },
  racimo: { en: "RACiMo", es: "RACiMo" },
  rmf: { en: "RMF", es: "RMF" },
  sph: { en: "SPH", es: "SPH" },
  tov: { en: "TOV", es: "TOV" },
  triumf: { en: "TRIUMF", es: "TRIUMF" },
  "vs-imsrg": { en: "VS-IMSRG", es: "VS-IMSRG" },
};

export function formatTopicTag(tag: string, locale: Locale): string {
  const mapped = topicLabels[tag];
  if (mapped) return mapped[locale];
  return tag.replace(/-/g, " ");
}

export function getUi(locale: Locale) {
  return ui[locale];
}

export function localizedPath(pathname: string, locale: Locale): string {
  const cleanPath = pathname === "/" ? "" : pathname.replace(/^\/es(?=\/|$)/, "");
  return locale === "es" ? `/es${cleanPath || "/"}` : cleanPath || "/";
}

export function cvPdfPath(locale: Locale): string {
  return locale === "es"
    ? "/files/Nicolas_Mantilla_Molina_CV_ES.pdf"
    : "/files/Nicolas_Mantilla_Molina_CV.pdf";
}
