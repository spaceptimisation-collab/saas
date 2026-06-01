import { useState, type FormEvent } from "react";

/**
 * Formulaire de lead.
 * - Validation côté client + champ honeypot anti-spam (caché aux humains).
 * - Message de confirmation accessible (aria-live).
 *
 * [À REMPLACER] : ENDPOINT du backend de formulaire (ex. Formspree, un webhook,
 * ou une route serverless). Tant qu'il n'est pas défini, l'envoi est simulé.
 */
const ENDPOINT = ""; // [À REMPLACER] ex. "https://formspree.io/f/xxxx"

const labels = {
  fr: {
    name: "Nom complet",
    email: "Email professionnel",
    company: "Entreprise",
    message: "Votre projet",
    submit: "Envoyer ma demande",
    sending: "Envoi…",
    success: "Merci ! Votre demande a bien été envoyée. Nous revenons vers vous sous 24 h ouvrées.",
    error: "Une erreur est survenue. Réessayez ou écrivez-nous directement.",
    required: "Ce champ est requis.",
    invalidEmail: "Adresse email invalide.",
  },
  en: {
    name: "Full name",
    email: "Work email",
    company: "Company",
    message: "Your project",
    submit: "Send my request",
    sending: "Sending…",
    success: "Thanks! Your request has been sent. We'll reply within 1 business day.",
    error: "Something went wrong. Try again or email us directly.",
    required: "This field is required.",
    invalidEmail: "Invalid email address.",
  },
};

type Status = "idle" | "sending" | "success" | "error";

export default function ContactForm({ lang = "fr" }: { lang?: "fr" | "en" }) {
  const l = labels[lang] ?? labels.fr;
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    // Honeypot : si rempli, on ignore silencieusement (bot)
    if (data.get("website")) return;

    const next: Record<string, string> = {};
    if (!String(data.get("name") || "").trim()) next.name = l.required;
    const email = String(data.get("email") || "").trim();
    if (!email) next.email = l.required;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = l.invalidEmail;
    if (!String(data.get("message") || "").trim()) next.message = l.required;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus("sending");
    try {
      if (ENDPOINT) {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: data,
        });
        if (!res.ok) throw new Error("Request failed");
      } else {
        // Aucun endpoint configuré : on simule un succès (template).
        await new Promise((r) => setTimeout(r, 600));
      }
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div role="status" aria-live="polite" className="card p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-glow-500/15 text-glow-400">
          ✓
        </div>
        <p className="text-rock-100">{l.success}</p>
      </div>
    );
  }

  const field = "mt-1.5 w-full rounded-md border border-rock-700 bg-rock-950 px-3.5 py-2.5 text-rock-50 placeholder:text-rock-500 focus:border-accent-500";
  const labelCls = "block text-sm font-medium text-rock-200";
  const errCls = "mt-1 text-sm text-glow-400";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="name" className={labelCls}>
          {l.name} *
        </label>
        <input id="name" name="name" type="text" autoComplete="name" className={field} aria-invalid={!!errors.name} aria-describedby={errors.name ? "err-name" : undefined} />
        {errors.name && <p id="err-name" className={errCls}>{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="email" className={labelCls}>
          {l.email} *
        </label>
        <input id="email" name="email" type="email" autoComplete="email" className={field} aria-invalid={!!errors.email} aria-describedby={errors.email ? "err-email" : undefined} />
        {errors.email && <p id="err-email" className={errCls}>{errors.email}</p>}
      </div>

      <div>
        <label htmlFor="company" className={labelCls}>
          {l.company}
        </label>
        <input id="company" name="company" type="text" autoComplete="organization" className={field} />
      </div>

      <div>
        <label htmlFor="message" className={labelCls}>
          {l.message} *
        </label>
        <textarea id="message" name="message" rows={5} className={field} aria-invalid={!!errors.message} aria-describedby={errors.message ? "err-message" : undefined}></textarea>
        {errors.message && <p id="err-message" className={errCls}>{errors.message}</p>}
      </div>

      {/* Honeypot anti-spam : caché aux humains, ignoré des lecteurs d'écran */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Ne pas remplir</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={status === "sending"}>
        {status === "sending" ? l.sending : l.submit}
      </button>

      {status === "error" && (
        <p role="alert" className={errCls}>
          {l.error}
        </p>
      )}
    </form>
  );
}
