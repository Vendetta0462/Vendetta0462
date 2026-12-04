import type { Locale } from "../lib/text";

export const ui = {
  en: {
    nav: {
      home: "Home",
      research: "Research",
      publications: "Publications",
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
    publicationsIntro: "Manuscripts, preprints, posters, talks, and schools from the archive.",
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
    copyBibtex: "Copy BibTeX",
    copied: "Copied",
    present: "Present",
  },
  es: {
    nav: {
      home: "Inicio",
      research: "Investigación",
      publications: "Publicaciones",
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
    publicationsIntro: "Manuscritos, preprints, pósteres, charlas y escuelas del archivo.",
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
    copyBibtex: "Copiar BibTeX",
    copied: "Copiado",
    present: "Presente",
  },
} as const;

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
