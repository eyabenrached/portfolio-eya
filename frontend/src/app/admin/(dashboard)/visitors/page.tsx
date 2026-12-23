"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

import { ErrorBanner } from "@/components/admin/fields";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SectionTitle from "@/components/ui/SectionTitle";
import { handleAdminError } from "@/lib/admin";
import { formatDateTime } from "@/lib/utils";
import { visitorsService } from "@/services/resources";
import { visitorProfiles, type Visitor } from "@/types";

export default function VisitorsAdminPage() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    visitorsService
      .list()
      .then(setVisitors)
      .catch((e) => setError(handleAdminError(e)))
      .finally(() => setLoading(false));
  }, []);

  async function remove(visitor: Visitor) {
    if (!window.confirm(`Supprimer la fiche de ${visitor.name} ?`)) return;
    try {
      await visitorsService.remove(visitor.id);
      setVisitors((list) => list.filter((v) => v.id !== visitor.id));
    } catch (e) {
      setError(handleAdminError(e));
    }
  }

  return (
    <>
      <SectionTitle title="Visiteurs" description={`${visitors.length} fiche(s) enregistrée(s).`} />
      <ErrorBanner message={error} />

      <div className="mt-4 space-y-3">
        {loading && <p className="text-slate-500">Chargement…</p>}
        {!loading && !error && visitors.length === 0 && (
          <Card className="text-center text-slate-500">Aucune fiche visiteur.</Card>
        )}
        {visitors.map((v) => (
          <Card key={v.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold text-slate-900 dark:text-white">
                  {v.name} <span className="ml-2 text-sm font-medium text-cyan-600 dark:text-cyan-400">{visitorProfiles[v.profile]}</span>
                </p>
                <p className="break-all text-sm text-slate-500">
                  <a href={`mailto:${v.email}`} className="hover:underline">{v.email}</a>
                  {v.phone && `, ${v.phone}`}
                  {v.company && `, ${v.company}`}
                </p>
                <p className="text-sm text-slate-500">{formatDateTime(v.created_at)}</p>
              </div>
              <Button variant="danger" size="sm" onClick={() => remove(v)}>
                <Trash2 size={14} /> Supprimer
              </Button>
            </div>
            {v.note && <p className="mt-3 whitespace-pre-wrap text-slate-700 dark:text-slate-300">{v.note}</p>}
          </Card>
        ))}
      </div>
    </>
  );
}
