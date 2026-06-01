/**
 * Constructeurs de données structurées JSON-LD (schema.org).
 * Validables via le test des résultats enrichis de Google.
 */
import { SITE, NAP, SOCIAL } from "./site";
import { getAuthor } from "@/data/authors";

const sameAs = Object.values(SOCIAL).filter((u) => !u.startsWith("[À REMPLACER"));

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    legalName: SITE.legalName,
    url: SITE.url,
    logo: `${SITE.url}/og/logo.png`,
    description: SITE.description.fr,
    email: NAP.email,
    telephone: NAP.phone,
    sameAs,
  };
}

export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE.url}/#localbusiness`,
    name: NAP.name,
    image: `${SITE.url}/og/default.png`,
    url: SITE.url,
    telephone: NAP.phone,
    email: NAP.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: NAP.street,
      addressLocality: NAP.city,
      postalCode: NAP.postalCode,
      addressRegion: NAP.region,
      addressCountry: NAP.countryCode,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: NAP.latitude,
      longitude: NAP.longitude,
    },
    areaServed: NAP.areaServed,
    openingHoursSpecification: NAP.openingHours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
    priceRange: "€€",
    sameAs,
  };
}

export function serviceSchema(opts: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    description: opts.description,
    url: opts.url,
    serviceType: opts.name,
    areaServed: NAP.areaServed,
    provider: { "@id": `${SITE.url}/#organization` },
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
}

export function personSchema(authorKey: string, lang: "fr" | "en") {
  const a = getAuthor(authorKey);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: a.name,
    jobTitle: a.role[lang],
    description: a.bio[lang],
    knowsAbout: a.expertise,
    sameAs: a.sameAs.filter((u) => !u.startsWith("[À REMPLACER")),
  };
}

export function articleSchema(opts: {
  headline: string;
  description: string;
  url: string;
  image: string;
  datePublished: string;
  dateModified?: string;
  authorKey: string;
  lang: "fr" | "en";
}) {
  const a = getAuthor(opts.authorKey);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.headline,
    description: opts.description,
    image: opts.image,
    datePublished: opts.datePublished,
    dateModified: opts.dateModified ?? opts.datePublished,
    inLanguage: opts.lang,
    mainEntityOfPage: { "@type": "WebPage", "@id": opts.url },
    author: {
      "@type": "Person",
      name: a.name,
      url: a.sameAs[0]?.startsWith("http") ? a.sameAs[0] : undefined,
    },
    publisher: { "@id": `${SITE.url}/#organization` },
  };
}
