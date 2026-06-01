/**
 * Configuration centrale du site Glow Rock.
 * ⚠️ Toutes les valeurs marquées [À REMPLACER] doivent être renseignées avec
 * des données RÉELLES et rester STRICTEMENT cohérentes partout (NAP) — y compris
 * sur la future fiche Google Business Profile.
 */

export const SITE = {
  name: "Glow Rock",
  legalName: "[À REMPLACER : raison sociale légale]",
  // Domaine de production réel
  url: "https://www.glow-rock.example",
  // Slogan / promesse de valeur courte
  tagline: {
    fr: "L'agence qui fait briller votre marque, durablement.",
    en: "The agency that makes your brand glow, for good.",
  },
  description: {
    fr: "Glow Rock est une agence de marketing qui combine éclat créatif et résultats solides : stratégie, acquisition et contenu pour faire croître votre marque.",
    en: "Glow Rock is a marketing agency blending creative shine with solid results: strategy, acquisition and content to grow your brand.",
  },
} as const;

/** Coordonnées NAP — Name / Address / Phone (cohérence SEO local impérative) */
export const NAP = {
  name: "Glow Rock",
  street: "[À REMPLACER : numéro et rue]",
  postalCode: "[À REMPLACER]",
  city: "[À REMPLACER : ville]",
  region: "[À REMPLACER : région]",
  country: "France",
  countryCode: "FR",
  phone: "[À REMPLACER : +33 ...]",
  email: "[À REMPLACER : contact@...]",
  // Coordonnées GPS du siège (pour LocalBusiness)
  latitude: "[À REMPLACER]",
  longitude: "[À REMPLACER]",
  // Zone géographique desservie (SEO local)
  areaServed: "[À REMPLACER : ex. Toulouse + Occitanie]",
  openingHours: [
    // Format schema.org OpeningHoursSpecification
    { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "18:00" },
  ],
} as const;

/** Réseaux sociaux (sameAs pour le JSON-LD Organization) */
export const SOCIAL = {
  linkedin: "[À REMPLACER : https://www.linkedin.com/company/...]",
  instagram: "[À REMPLACER]",
  youtube: "[À REMPLACER]",
  x: "[À REMPLACER]",
} as const;

/**
 * Services vendus — pilotent le silo /services/ et les sous-pages.
 * [À REMPLACER] : ajustez la liste exacte de vos offres réelles.
 */
export interface Service {
  slug: string;
  icon: string; // emoji/placeholder — remplacer par une icône SVG du DA
  title: { fr: string; en: string };
  tagline: { fr: string; en: string };
  /** Bénéfice principal (orienté résultat, pas fonctionnalité) */
  benefit: { fr: string; en: string };
  keywords: string[]; // champ lexical / mot-clé cible
}

export const SERVICES: Service[] = [
  {
    slug: "seo",
    icon: "🔍",
    title: { fr: "SEO & référencement naturel", en: "SEO & organic search" },
    tagline: {
      fr: "Soyez trouvé par les bons clients, durablement.",
      en: "Get found by the right customers, sustainably.",
    },
    benefit: {
      fr: "Un trafic qualifié et récurrent sans dépendre 100 % de la publicité.",
      en: "Qualified, recurring traffic without depending 100% on ads.",
    },
    keywords: ["référencement naturel", "audit SEO", "contenu", "netlinking", "SEO local"],
  },
  {
    slug: "social-media",
    icon: "📱",
    title: { fr: "Social media", en: "Social media" },
    tagline: {
      fr: "Une présence sociale qui crée du lien et de la demande.",
      en: "A social presence that builds relationships and demand.",
    },
    benefit: {
      fr: "Une communauté engagée qui nourrit votre notoriété et vos ventes.",
      en: "An engaged community fuelling awareness and sales.",
    },
    keywords: ["community management", "ligne éditoriale", "calendrier éditorial", "engagement"],
  },
  {
    slug: "production-video",
    icon: "🎬",
    title: { fr: "Production vidéo & YouTube", en: "Video & YouTube production" },
    tagline: {
      fr: "Des vidéos qui captent l'attention et convertissent.",
      en: "Videos that capture attention and convert.",
    },
    benefit: {
      fr: "Un format vidéo durable qui travaille pour vous dans le temps.",
      en: "A durable video asset that keeps working for you over time.",
    },
    keywords: ["production vidéo", "YouTube", "montage", "scénarisation", "format court"],
  },
  {
    slug: "publicite-ads",
    icon: "🎯",
    title: { fr: "Publicité en ligne (Ads)", en: "Online advertising (Ads)" },
    tagline: {
      fr: "Des campagnes rentables, pilotées par la donnée.",
      en: "Profitable, data-driven campaigns.",
    },
    benefit: {
      fr: "Un coût d'acquisition maîtrisé et un ROAS suivi de près.",
      en: "Controlled acquisition cost and closely tracked ROAS.",
    },
    keywords: ["Google Ads", "Meta Ads", "SEA", "ROAS", "acquisition payante"],
  },
];

/** Navigation principale (les libellés sont traduits via i18n/ui.ts) */
export const NAV = [
  { key: "services", href: "/services/" },
  { key: "realisations", href: "/realisations/" },
  { key: "about", href: "/a-propos/" },
  { key: "blog", href: "/blog/" },
  { key: "contact", href: "/contact/" },
] as const;
