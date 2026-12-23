import Link from "next/link";
import { Briefcase, Download, Eye, FolderKanban, GraduationCap, Mail, Tag, Users, Wrench } from "lucide-react";

import Card from "@/components/ui/Card";
import SectionTitle from "@/components/ui/SectionTitle";
import { serverApi } from "@/lib/server-api";
import type { EducationItem, ExperienceItem, PricingPlan, Project, Skill, Visitor } from "@/types";

async function count<T>(path: string): Promise<T[]> {
  try {
    return await serverApi<T[]>(path);
  } catch {
    return [];
  }
}

export default async function DashboardHome() {
  const [projects, skills, education, experiences, pricing, unread, visitors] = await Promise.all([
    count<Project>("/admin/projects"),
    count<Skill>("/skills"),
    count<EducationItem>("/education"),
    count<ExperienceItem>("/experiences"),
    count<PricingPlan>("/pricing"),
    serverApi<{ count: number }>("/messages/unread-count").catch(() => ({ count: 0 })),
    count<Visitor>("/visitors"),
  ]);
  const stats = await serverApi<Record<"visits" | "cv_downloads", { total: number; last_30_days: number }>>(
    "/stats",
  ).catch(() => null);
  const published = projects.filter((p) => p.status === "published").length;

  const cards = [
    { href: "/admin", label: "Visites", value: stats?.visits.total ?? "-", detail: stats ? `${stats.visits.last_30_days} sur 30 jours` : undefined, icon: Eye },
    { href: "/admin", label: "Téléchargements du CV", value: stats?.cv_downloads.total ?? "-", detail: stats ? `${stats.cv_downloads.last_30_days} sur 30 jours` : undefined, icon: Download },
    { href: "/admin/projects", label: "Projets", value: projects.length, detail: `${published} publié(s)`, icon: FolderKanban },
    { href: "/admin/skills", label: "Compétences", value: skills.length, icon: Wrench },
    { href: "/admin/education", label: "Formations", value: education.length, icon: GraduationCap },
    { href: "/admin/experiences", label: "Expériences", value: experiences.length, icon: Briefcase },
    { href: "/admin/pricing", label: "Formules de tarifs", value: pricing.length, icon: Tag },
    { href: "/admin/messages", label: "Messages non lus", value: unread.count, icon: Mail },
    { href: "/admin/visitors", label: "Fiches visiteurs", value: visitors.length, icon: Users },
  ];

  return (
    <>
      <SectionTitle title="Tableau de bord" description="Gérez le contenu affiché sur votre portfolio." />

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ href, label, value, detail, icon: Icon }) => (
          <Link key={label} href={href}>
            <Card className="transition hover:border-cyan-400">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{label}</p>
                  <p className="mt-2 text-4xl font-bold text-slate-900 dark:text-white">{value}</p>
                  {detail && <p className="mt-1 text-sm text-slate-500">{detail}</p>}
                </div>
                <div className="rounded-2xl bg-cyan-500/10 p-4 text-cyan-500">
                  <Icon size={28} />
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <Link href="/admin/projects/new" className="font-semibold text-cyan-600 hover:underline dark:text-cyan-400">
          + Ajouter un projet
        </Link>
      </div>
    </>
  );
}
