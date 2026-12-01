"use client";

import { motion } from "framer-motion";
import { Check, Globe, LayoutDashboard, Code2 } from "lucide-react";

import type { PricingPlan } from "@/types";

const icons = {
  globe: Globe,
  dashboard: LayoutDashboard,
  code: Code2,
} as const;

export default function Pricing({ plans }: { plans: PricingPlan[] }) {
  return (
    <section
      id="pricing"
      className="
        py-24
        px-6
        bg-white
        dark:bg-slate-950
        transition-colors
        duration-300
      "
    >
      <div className="max-w-7xl mx-auto">
        {/* TITRE */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <p className="text-cyan-500 dark:text-cyan-400 font-semibold mb-3">
            MES OFFRES
          </p>

          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white">
            Tarifs
          </h2>

          <p className="text-slate-600 dark:text-slate-400 mt-5 max-w-2xl mx-auto leading-7">
            Des formules adaptées à votre projet. Le prix final dépend de vos
            besoins : devis gratuit et sans engagement.
          </p>
        </motion.div>

        {plans.length === 0 && (
          <p className="text-center text-slate-500 dark:text-slate-400 mt-16">
            Les tarifs arrivent bientôt.
          </p>
        )}

        {/* CARTES */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
          {plans.map((plan, index) => {
            const Icon = icons[plan.icon] ?? Globe;

            return (
              <motion.article
                key={plan.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                whileHover={{ y: -10 }}
                className={`
                  flex flex-col
                  bg-slate-50 dark:bg-slate-900
                  border rounded-3xl p-8
                  shadow-sm dark:shadow-none
                  transition-all duration-300
                  ${
                    plan.featured
                      ? "border-cyan-400 dark:border-cyan-400/70"
                      : "border-slate-200 dark:border-slate-800 hover:border-cyan-400/50"
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-500 dark:text-cyan-400">
                    <Icon size={24} />
                  </div>

                  {plan.featured && (
                    <span className="rounded-full bg-cyan-500 px-3 py-1 text-xs font-semibold text-white">
                      Populaire
                    </span>
                  )}
                </div>

                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-6">
                  {plan.name}
                </h3>

                {plan.target && (
                  <p className="text-slate-600 dark:text-slate-400 mt-2 leading-7">
                    {plan.target}
                  </p>
                )}

                <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400 mt-6">
                  {plan.price}
                </p>

                <ul className="mt-6 space-y-3 flex-1">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-slate-700 dark:text-slate-300"
                    >
                      <Check
                        size={18}
                        className="mt-1 shrink-0 text-cyan-500 dark:text-cyan-400"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>

                <a
                  href="#contact"
                  className="
                    mt-8
                    text-center
                    bg-cyan-500
                    hover:bg-cyan-400
                    text-white
                    font-semibold
                    px-4
                    py-3
                    rounded-xl
                    transition
                  "
                >
                  Demander un devis
                </a>
              </motion.article>
            );
          })}
        </div>

        <p className="text-center text-sm text-slate-500 dark:text-slate-500 mt-10">
          Prix indicatifs, hors hébergement et nom de domaine.
        </p>
      </div>
    </section>
  );
}
