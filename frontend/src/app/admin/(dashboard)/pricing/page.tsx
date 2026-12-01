"use client";

import ResourceManager from "@/components/admin/ResourceManager";
import { pricingService } from "@/services/resources";
import type { PricingPlan } from "@/types";

export default function PricingAdminPage() {
  return (
    <ResourceManager<PricingPlan>
      title="Tarifs"
      description="Les formules et prix affichés dans la section « Tarifs » du site."
      singular="formule"
      service={pricingService}
      defaults={{ name: "", target: "", price: "", icon: "globe", featured: false, features: [] }}
      fields={[
        { name: "name", label: "Nom de la formule", type: "text", required: true, placeholder: "Site vitrine" },
        {
          name: "price",
          label: "Prix affiché",
          type: "text",
          required: true,
          placeholder: "À partir de 800 TND",
          hint: "Texte libre : « Sur devis » est possible.",
        },
        { name: "target", label: "Pour qui ?", type: "text", placeholder: "Petite entreprise, gîte, restaurant", wide: true },
        {
          name: "icon",
          label: "Icône",
          type: "select",
          options: [
            { value: "globe", label: "Globe (site vitrine)" },
            { value: "dashboard", label: "Tableau de bord (site + admin)" },
            { value: "code", label: "Code (application)" },
          ],
        },
        { name: "featured", label: "Mettre en avant (badge « Populaire »)", type: "checkbox" },
        { name: "features", label: "Contenu de la formule", type: "tags", hint: "Une ligne par point : tapez puis Entrée." },
      ]}
      renderItem={(plan) => (
        <>
          <p className="font-bold text-slate-900 dark:text-white">
            {plan.name}
            {plan.featured && (
              <span className="ml-2 rounded-full bg-cyan-500 px-2 py-0.5 text-xs font-semibold text-white">Populaire</span>
            )}
          </p>
          <p className="text-sm text-cyan-600 dark:text-cyan-400">{plan.price}</p>
          <p className="text-sm text-slate-500">{plan.features.length} point(s)</p>
        </>
      )}
    />
  );
}
