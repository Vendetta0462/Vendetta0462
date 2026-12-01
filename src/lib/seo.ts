import type { MasterArchive } from "./archive";
import { stripMathMarkup } from "./text";
import type { Locale } from "./text";

export function siteUrl(pathname = ""): string {
  const base = "https://nicolasmantillamolina.vercel.app";
  return `${base}${pathname === "/" ? "" : pathname}`;
}

export function buildPersonJsonLd(archive: MasterArchive, locale: Locale) {
  const { profile } = archive;
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName,
    alternateName: profile.seo.alternateNames,
    jobTitle: stripMathMarkup(profile.headline[locale] ?? profile.headline.en),
    description: stripMathMarkup(profile.shortBio[locale] ?? profile.shortBio.en),
    url: siteUrl(locale === "es" ? "/es/" : "/"),
    image: siteUrl("/images/portrait.jpg"),
    sameAs: [
      profile.links.orcid,
      profile.links.scholar,
      profile.links.github,
      profile.links.linkedin,
    ],
    email: profile.emails
      .filter((email) => email.showOnSite)
      .map((email) => `mailto:${email.address}`),
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location[locale] ?? profile.location.en,
    },
  };
}

export function buildPageJsonLd(
  archive: MasterArchive,
  locale: Locale,
  pathname: string,
  title: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: title,
    url: siteUrl(pathname),
    inLanguage: locale,
    mainEntity: buildPersonJsonLd(archive, locale),
  };
}
