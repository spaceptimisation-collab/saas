/** Dictionnaires d'interface FR/EN + utilitaires de routing i18n. */

export const languages = {
  fr: "Français",
  en: "English",
} as const;

export type Lang = keyof typeof languages;
export const defaultLang: Lang = "fr";

export const ui = {
  fr: {
    "nav.services": "Services",
    "nav.realisations": "Réalisations",
    "nav.about": "À propos",
    "nav.blog": "Blog",
    "nav.contact": "Contact",
    "nav.cta": "Demander un devis",
    "skip.content": "Aller au contenu principal",
    "footer.rights": "Tous droits réservés.",
    "footer.legal": "Mentions légales",
    "footer.privacy": "Politique de confidentialité",
    "footer.cookies": "Politique cookies",
    "footer.nav": "Navigation",
    "footer.contact": "Contact",
    "breadcrumb.home": "Accueil",
    "cta.title": "Prêt à faire briller votre marque ?",
    "cta.subtitle": "Parlons de vos objectifs. Réponse sous 24 h ouvrées.",
    "cta.button": "Démarrer un projet",
    "blog.readmore": "Lire l'article",
    "blog.published": "Publié le",
    "blog.updated": "Mis à jour le",
    "blog.by": "Par",
    "blog.toc": "Sommaire",
    "blog.all": "Tous les articles",
    "form.name": "Nom complet",
    "form.email": "Email professionnel",
    "form.company": "Entreprise",
    "form.message": "Votre projet",
    "form.submit": "Envoyer ma demande",
    "form.success": "Merci ! Votre demande a bien été envoyée. Nous revenons vers vous sous 24 h ouvrées.",
    "form.error": "Une erreur est survenue. Réessayez ou écrivez-nous directement.",
    "form.required": "Champ requis",
  },
  en: {
    "nav.services": "Services",
    "nav.realisations": "Case studies",
    "nav.about": "About",
    "nav.blog": "Blog",
    "nav.contact": "Contact",
    "nav.cta": "Get a quote",
    "skip.content": "Skip to main content",
    "footer.rights": "All rights reserved.",
    "footer.legal": "Legal notice",
    "footer.privacy": "Privacy policy",
    "footer.cookies": "Cookie policy",
    "footer.nav": "Navigation",
    "footer.contact": "Contact",
    "breadcrumb.home": "Home",
    "cta.title": "Ready to make your brand glow?",
    "cta.subtitle": "Let's talk about your goals. Reply within 1 business day.",
    "cta.button": "Start a project",
    "blog.readmore": "Read the article",
    "blog.published": "Published on",
    "blog.updated": "Updated on",
    "blog.by": "By",
    "blog.toc": "Table of contents",
    "blog.all": "All articles",
    "form.name": "Full name",
    "form.email": "Work email",
    "form.company": "Company",
    "form.message": "Your project",
    "form.submit": "Send my request",
    "form.success": "Thanks! Your request has been sent. We'll get back to you within 1 business day.",
    "form.error": "Something went wrong. Try again or email us directly.",
    "form.required": "Required field",
  },
} as const;

export type UIKey = keyof (typeof ui)["fr"];

export function useTranslations(lang: Lang) {
  return function t(key: UIKey): string {
    return ui[lang][key] ?? ui[defaultLang][key];
  };
}

/** Déduit la langue depuis l'URL ( /en/... => en ). */
export function getLangFromUrl(url: URL): Lang {
  const [, seg] = url.pathname.split("/");
  if (seg in languages) return seg as Lang;
  return defaultLang;
}

/** Préfixe un chemin avec la locale (FR à la racine, EN sous /en/). */
export function localizePath(path: string, lang: Lang): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return lang === defaultLang ? clean : `/${lang}${clean}`;
}
