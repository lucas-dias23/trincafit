import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, ProfessionalNotice, SectionHeading } from "@/components/ui";
import { formatDateBR } from "@/lib/date";
import { ProgressCharts } from "./progress-charts";
import { MeasurementForm } from "./measurement-form";
import { PhotoGallery } from "./photo-gallery";

export default async function ProgressoPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const [measurements, photos, goal] = await Promise.all([
    prisma.progressMeasurement.findMany({ where: { userId }, orderBy: { date: "asc" } }),
    prisma.progressPhoto.findMany({ where: { userId }, orderBy: { date: "desc" } }),
    prisma.goal.findFirst({ where: { userId, active: true } }),
  ]);

  const first = measurements[0];
  const last = measurements[measurements.length - 1];

  return (
    <div className="px-6 sm:px-10 py-8 lg:py-10 max-w-3xl mx-auto space-y-8 animate-fade-up">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass mb-1.5">Minha evolução</p>
        <h1 className="font-display text-3xl text-bone">Progresso</h1>
        <p className="text-bone-muted mt-1 text-sm">Sua evolução está aqui, registrada dia após dia.</p>
      </div>

      {first && last && (
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <p className="text-xs text-bone-muted mb-2">Primeiro registro</p>
            <p className="text-numeral text-3xl text-bone">{first.weightKg ?? "—"} kg</p>
            <p className="text-xs text-bone-faint mt-1">{formatDateBR(first.date)}</p>
          </Card>
          <Card>
            <p className="text-xs text-bone-muted mb-2">Atual</p>
            <p className="text-numeral text-3xl text-brass">{last.weightKg ?? "—"} kg</p>
            <p className="text-xs text-bone-faint mt-1">{formatDateBR(last.date)}</p>
          </Card>
        </div>
      )}

      <Card>
        <SectionHeading title="Registrar hoje" />
        <div className="mt-5">
          <MeasurementForm />
        </div>
      </Card>

      {measurements.length > 1 && (
        <Card>
          <SectionHeading title="Evolução" />
          <div className="mt-5">
            <ProgressCharts measurements={measurements} targetWeightKg={goal?.targetWeightKg ?? null} />
          </div>
        </Card>
      )}

      <Card>
        <SectionHeading title="Fotos de progresso" />
        <p className="text-xs text-bone-faint mt-1.5 mb-5">
          Visíveis apenas para você. Use-as como referência particular da sua evolução.
        </p>
        <PhotoGallery photos={photos.map((p) => ({ id: p.id, url: p.url, date: p.date.toISOString(), notes: p.notes }))} />
      </Card>

      <ProfessionalNotice />
    </div>
  );
}
