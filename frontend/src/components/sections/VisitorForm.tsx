"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { ApiError } from "@/lib/api";
import { visitorsService } from "@/services/resources";
import { visitorProfiles } from "@/types";

const schema = z.object({
  name: z.string().trim().min(1, "Votre nom est requis").max(120),
  email: z.string().trim().email("Adresse email invalide"),
  phone: z.string().trim().max(30, "30 caractères au maximum"),
  company: z.string().trim().max(200),
  profile: z.enum(["recruteur", "client", "etudiant", "autre"], { message: "Choisissez votre profil" }),
  note: z.string().trim().max(1000, "1000 caractères au maximum"),
  website: z.string().max(200).optional(), // champ piège anti-spam
});

type FormValues = z.infer<typeof schema>;

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950 dark:text-white";
const labelClass = "block text-sm font-medium text-slate-700 dark:text-slate-300";

export default function VisitorForm() {
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", company: "", note: "", website: "" },
  });

  async function onSubmit(values: FormValues) {
    setFeedback(null);
    try {
      await visitorsService.send(values);
      reset();
      setFeedback({ ok: true, text: "Merci ! Votre fiche a bien été enregistrée." });
    } catch (error) {
      setFeedback({
        ok: false,
        text:
          error instanceof ApiError && error.status === 429
            ? "Trop d'envois. Merci de réessayer dans quelques minutes."
            : "L'enregistrement a échoué. Veuillez réessayer plus tard.",
      });
    }
  }

  const error = (message?: string) => message && <span className="mt-1 block text-sm text-red-500">{message}</span>;

  return (
    <section id="visitor" className="scroll-mt-20 bg-slate-50 px-6 py-24 transition-colors dark:bg-slate-900">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center text-4xl font-bold text-slate-900 dark:text-white">Fiche visiteur</h2>
        <p className="mt-4 text-center leading-7 text-slate-600 dark:text-slate-400">
          Présentez-vous en quelques lignes. Ces informations ne servent qu&apos;à vous recontacter.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-10 grid gap-5 sm:grid-cols-2">
          <label className={labelClass}>
            Nom et prénom
            <input className={inputClass} autoComplete="name" {...register("name")} />
            {error(errors.name?.message)}
          </label>
          <label className={labelClass}>
            Email
            <input type="email" className={inputClass} autoComplete="email" {...register("email")} />
            {error(errors.email?.message)}
          </label>
          <label className={labelClass}>
            Téléphone (facultatif)
            <input type="tel" className={inputClass} autoComplete="tel" {...register("phone")} />
            {error(errors.phone?.message)}
          </label>
          <label className={labelClass}>
            Entreprise ou établissement (facultatif)
            <input className={inputClass} autoComplete="organization" {...register("company")} />
          </label>
          <label className={`${labelClass} sm:col-span-2`}>
            Vous êtes
            <select className={inputClass} defaultValue="" {...register("profile")}>
              <option value="" disabled>Choisir un profil</option>
              {Object.entries(visitorProfiles).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            {error(errors.profile?.message)}
          </label>
          <label className={`${labelClass} sm:col-span-2`}>
            Objet de votre visite (facultatif)
            <textarea rows={3} className={`${inputClass} resize-none`} {...register("note")} />
            {error(errors.note?.message)}
          </label>

          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...register("website")} />

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-cyan-500 px-6 py-4 font-semibold text-white transition hover:bg-cyan-400 disabled:opacity-60 sm:col-span-2"
          >
            {isSubmitting ? "Enregistrement..." : "Enregistrer ma fiche"}
          </button>

          {feedback && (
            <p role="status" className={`text-sm sm:col-span-2 ${feedback.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
              {feedback.text}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
