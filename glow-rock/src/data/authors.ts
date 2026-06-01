/**
 * Auteurs (E-E-A-T / GEO) — alimentent le schema Person et le bloc auteur.
 * [À REMPLACER] : remplacez par les membres réels de l'équipe, avec leur
 * expertise et leurs années d'expérience vérifiables.
 */
export interface Author {
  key: string;
  name: string;
  role: { fr: string; en: string };
  /** Expertise et légitimité (E-E-A-T) */
  bio: { fr: string; en: string };
  yearsExperience: number;
  expertise: string[];
  sameAs: string[]; // profils publics (LinkedIn, etc.)
  avatar?: string;
}

export const authors: Record<string, Author> = {
  "equipe-glow-rock": {
    key: "equipe-glow-rock",
    name: "[À REMPLACER : Prénom Nom]",
    role: {
      fr: "[À REMPLACER : ex. Consultant SEO senior]",
      en: "[TO REPLACE: e.g. Senior SEO Consultant]",
    },
    bio: {
      fr: "[À REMPLACER : expertise, années d'expérience, réalisations légitimantes — ex. « X accompagne des PME depuis N ans sur l'acquisition organique… »]",
      en: "[TO REPLACE: expertise, years of experience, legitimacy]",
    },
    yearsExperience: 0, // [À REMPLACER]
    expertise: ["[À REMPLACER]"],
    sameAs: ["[À REMPLACER : https://www.linkedin.com/in/...]"],
  },
};

export function getAuthor(key: string): Author {
  return authors[key] ?? authors["equipe-glow-rock"];
}
