import { useEffect, useState } from "react";

/**
 * Bannière de consentement RGPD.
 * - Le refus est AUSSI simple que l'acceptation (deux boutons équivalents).
 * - L'analytics (Plausible) n'est chargé QU'APRÈS consentement explicite.
 * - Choix mémorisé dans localStorage ; modifiable via la page Politique cookies.
 *
 * [À REMPLACER] : domaine Plausible (data-domain) ci-dessous.
 */
const STORAGE_KEY = "glowrock-consent";
const PLAUSIBLE_DOMAIN = "glow-rock.example"; // [À REMPLACER]

type Consent = "granted" | "denied";

function loadPlausible() {
  if (document.getElementById("plausible-script")) return;
  const s = document.createElement("script");
  s.id = "plausible-script";
  s.defer = true;
  s.setAttribute("data-domain", PLAUSIBLE_DOMAIN);
  s.src = "https://plausible.io/js/script.js";
  document.head.appendChild(s);
}

const labels = {
  fr: {
    text: "Nous utilisons des cookies de mesure d'audience pour améliorer le site. Vous pouvez accepter ou refuser : votre choix n'affecte pas votre navigation.",
    accept: "Accepter",
    deny: "Refuser",
    policy: "Politique cookies",
  },
  en: {
    text: "We use analytics cookies to improve the site. You can accept or decline: your choice does not affect your browsing.",
    accept: "Accept",
    deny: "Decline",
    policy: "Cookie policy",
  },
};

export default function CookieBanner({ lang = "fr" }: { lang?: "fr" | "en" }) {
  const [visible, setVisible] = useState(false);
  const l = labels[lang] ?? labels.fr;

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Consent | null;
    if (stored === "granted") loadPlausible();
    if (!stored) setVisible(true);
  }, []);

  function decide(consent: Consent) {
    localStorage.setItem(STORAGE_KEY, consent);
    if (consent === "granted") loadPlausible();
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={lang === "fr" ? "Consentement aux cookies" : "Cookie consent"}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-lg border border-rock-700 bg-rock-900/95 p-5 shadow-card backdrop-blur md:inset-x-auto md:left-1/2 md:-translate-x-1/2"
    >
      <p className="text-sm text-rock-200">{l.text}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button onClick={() => decide("granted")} className="btn btn-primary text-sm">
          {l.accept}
        </button>
        <button onClick={() => decide("denied")} className="btn btn-secondary text-sm">
          {l.deny}
        </button>
        <a
          href={lang === "fr" ? "/politique-cookies/" : "/en/politique-cookies/"}
          className="ml-auto text-sm text-rock-400 underline hover:text-glow-400"
        >
          {l.policy}
        </a>
      </div>
    </div>
  );
}
