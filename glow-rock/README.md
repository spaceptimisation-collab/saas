# Glow Rock — site vitrine (modèle)

Modèle de site vitrine pour l'agence de marketing **Glow Rock**, construit avec
**Astro 5 + TypeScript + Tailwind CSS v4**. Rendu statique, optimisé **SEO**, **GEO**
(citation par les IA génératives), **performance** (Core Web Vitals), **accessibilité
(WCAG 2.1 AA)** et **conformité RGPD**.

> ⚠️ **C'est un modèle.** Tous les contenus réels (NAP, témoignages, logos, chiffres)
> sont des placeholders `[À REMPLACER]`. **N'inventez rien** : remplacez-les par des
> données réelles et vérifiables. Voir la section *Placeholders* plus bas.

## Démarrer

```bash
npm install
npm run dev      # serveur de dev (http://localhost:4321)
npm run build    # build de production -> dist/
npm run preview  # prévisualiser le build
npm run check    # vérification TypeScript/Astro (0 erreur attendu)
```

## Stack & choix

- **Astro 5** — output 100 % statique, zéro JS par défaut ; îlots **React** uniquement
  pour l'interactif (menu mobile en `details`, bannière cookies, formulaire).
- **Tailwind CSS v4** via `@tailwindcss/vite` ; design tokens dans `src/styles/global.css`.
- **Content Collections** (`src/content/`) en MDX — prêtes pour un CMS headless (Decap/Sanity).
- Polices **self-hostées** (Fontsource, `font-display: swap`) : Sora (display) + Inter (texte).
- Génère : `sitemap-index.xml`, `robots.txt` (avec autorisations crawlers IA), `llms.txt`, `rss.xml`.

## Arborescence

```
src/
├── components/      # SEO, Header, Footer, Breadcrumbs, Faq, CTA, Logo,
│                    # CookieBanner.tsx, ContactForm.tsx (îlots React)
├── content/         # blog/ (MDX) + casestudies/ (MDX)
├── content.config.ts# schémas des collections (typés Zod)
├── data/            # authors.ts (E-E-A-T)
├── i18n/            # ui.ts (dictionnaires FR/EN + helpers)
├── layouts/         # BaseLayout.astro
├── lib/             # site.ts (config NAP/services), schema.ts (JSON-LD)
├── pages/           # routes (FR à la racine, EN sous /en/)
└── styles/          # global.css (design system Glow Rock)
public/              # robots.txt, llms.txt, favicon.svg, og/
```

## Identité de marque

« **Glow** » (éclat, croissance) + « **Rock** » (solidité, énergie durable) :
- Base *rock* obsidienne, signature *glow* ambre/or, accent cyan électrique (CTA/focus).
- Display **Sora**, texte **Inter**. Tokens centralisés (`@theme` dans `global.css`).
- Micro-interactions sobres (`reveal` au scroll), respect de `prefers-reduced-motion`.

## SEO & GEO

- 1 `<h1>` unique + meta title (≤60c) / description (≤155c) uniques par page.
- Canonical + Open Graph + Twitter Cards + `hreflang` (émis seulement si la page EN existe).
- **JSON-LD** : Organization, ProfessionalService (LocalBusiness), Service, BreadcrumbList,
  Article, FAQPage, Person — validables via le test des résultats enrichis de Google.
- Articles structurés **GEO** : H1 en question, résumé autonome « En bref », listes,
  tableaux comparatifs, FAQ, bloc auteur E-E-A-T. Gabarits : `standard`, `top-list`, `comparatif`.
- Maillage interne systématique (pilier ↔ sous-pages ↔ articles) ; fil d'Ariane balisé.

## i18n (FR + EN)

FR à la racine, EN sous `/en/`. L'infrastructure est en place ; seule la **home EN** est
fournie en démonstration. Pour activer le bilingue complet : dupliquez chaque page sous
`src/pages/en/…`, traduisez via `src/i18n/ui.ts` et passez `hasEn={true}` à `BaseLayout`.

## RGPD

- Bannière de consentement (`CookieBanner.tsx`) : **refus aussi simple que l'acceptation**.
- **Plausible** (analytics sans cookie) chargé **uniquement après consentement**.
- Pages : mentions légales, politique de confidentialité, politique cookies (en `noindex`).

## ✅ Definition of Done — état

| Critère | État |
| --- | --- |
| Build statique sans erreur (`npm run build`) | ✅ 17 pages |
| `astro check` | ✅ 0 erreur |
| 1 H1 + title/description uniques par page | ✅ |
| JSON-LD (Org, LocalBusiness, Service, Article, FAQPage, BreadcrumbList, Person) | ✅ générés |
| sitemap.xml + robots.txt + llms.txt + rss.xml | ✅ |
| Maillage interne + alt images | ✅ (icônes décoratives en `aria-hidden`) |
| Formulaire (validation + honeypot + confirmation) | ✅ (endpoint à brancher) |
| Consentement cookies conforme | ✅ |
| Lighthouse ≥ 95 (perf/SEO/A11y/BP) | ⏳ **à exécuter** sur l'URL déployée (voir ci-dessous) |

### Lighthouse — à faire après déploiement

L'audit Lighthouse doit être lancé sur le **site déployé** (ou `npm run preview`).
La base est optimisée pour viser ≥ 95 : HTML statique, JS minimal et différé, polices
`swap`, images à dimensionner. ➜ Pensez à générer une **vraie image OG (1200×630 PNG/JPG)**
par page et à dimensionner les éventuelles images de contenu pour garantir CLS < 0,1.

## 🔧 Placeholders à remplacer (`[À REMPLACER]`)

Recherchez `À REMPLACER` dans le code (74 occurrences). Principaux points :

1. **`src/lib/site.ts`** — NAP réel (raison sociale, adresse, téléphone, email, GPS,
   horaires, zone desservie), réseaux sociaux, et **liste exacte des services**.
2. **`astro.config.mjs`** + `public/robots.txt` + `public/llms.txt` — **domaine de production**.
3. **`src/data/authors.ts`** — équipe réelle (E-E-A-T : nom, rôle, expertise, années).
4. **`src/components/ContactForm.tsx`** — `ENDPOINT` du backend de formulaire (ex. Formspree).
5. **`src/components/CookieBanner.tsx`** — `PLAUSIBLE_DOMAIN`.
6. **`src/pages/index.astro`** — chiffres clés, **logos clients**, **témoignages** (réels uniquement).
7. **`src/content/casestudies/*`** — études de cas réelles (problème → action → **résultats vérifiables**).
8. **`src/pages/mentions-legales.astro` / `politique-confidentialite.astro`** — infos légales réelles.
9. **`public/og/default.svg`** — remplacer par de vraies images OG PNG/JPG par page.

## TODO côté client

- Créer / réclamer la fiche **Google Business Profile** et garantir la **cohérence stricte
  du NAP** avec ce site.
- Déployer (Netlify, Vercel, Cloudflare Pages…) puis lancer l'audit **Lighthouse mobile + desktop**
  et la validation **Rich Results**.
