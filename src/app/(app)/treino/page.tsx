import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTodaysWorkoutInfo } from "@/lib/plan";
import { Card, LinkButton, Pill, ProfessionalNotice, SectionHeading } from "@/components/ui";
import { IconChevronRight } from "@/components/icons";
import { LOCATION_LABELS, LEVEL_LABELS } from "@/lib/labels";
import { formatDateBR } from "@/lib/date";

export default async function TreinoPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const [profile, todaysWorkoutInfo, recentLogs] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    getTodaysWorkoutInfo(userId),
    prisma.workoutLog.findMany({
      where: { userId, completedAt: { not: null } },
      orderBy: { completedAt: "desc" },
      take: 5,
      include: { workout: true },
    }),
  ]);

  const plan = todaysWorkoutInfo?.plan ?? null;
  const trainingDaysPerWeek = profile?.trainingDaysPerWeek ?? plan?.workouts.length ?? 0;
  const isMismatched = !!plan && trainingDaysPerWeek > 0 && plan.workouts.length !== trainingDaysPerWeek;

  const totalCompleted = plan ? plan.workouts.reduce((acc, w) => acc + w.logs.length, 0) : 0;
  const weekSchedule =
    plan && plan.workouts.length > 0
      ? Array.from({ length: trainingDaysPerWeek }).map((_, i) => plan.workouts[(totalCompleted + i) % plan.workouts.length])
      : [];

  return (
    <div className="px-6 sm:px-10 py-8 lg:py-10 max-w-4xl mx-auto space-y-8 animate-fade-up">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass mb-1.5">Meu treino</p>
          <h1 className="font-display text-3xl text-bone">Seu plano de treino</h1>
        </div>
        <Link href="/exercicios" className="text-sm text-brass hover:underline flex items-center gap-1 shrink-0 mt-1">
          Biblioteca <IconChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {!plan ? (
        <Card>
          <p className="text-bone-muted text-sm">
            {trainingDaysPerWeek > 0
              ? `Ainda não existe uma divisão de treino configurada para ${trainingDaysPerWeek}x por semana. Assim que houver uma disponível, seu plano será montado automaticamente.`
              : "Nenhum plano de treino ativo no momento."}
          </p>
        </Card>
      ) : (
        <>
          <div className="flex items-center gap-2 flex-wrap">
            <Pill tone="brass">{plan.name}</Pill>
            <Pill>{LOCATION_LABELS[plan.location]}</Pill>
            <Pill>{LEVEL_LABELS[plan.level]}</Pill>
            {trainingDaysPerWeek > 0 && <Pill>{trainingDaysPerWeek}x por semana</Pill>}
          </div>

          {isMismatched && (
            <Card className="border-brass/30 bg-brass-tint">
              <p className="text-sm text-brass">
                Você configurou {trainingDaysPerWeek}x por semana, mas ainda não existe uma divisão de{" "}
                {trainingDaysPerWeek} sessões disponível. Por enquanto seguimos exibindo seu plano de{" "}
                {plan.workouts.length}x — assim que houver uma divisão compatível, ele será atualizado
                automaticamente.
              </p>
            </Card>
          )}

          {weekSchedule.length > 0 && (
            <Card>
              <SectionHeading
                title="Sua semana"
                action={<span className="text-xs text-bone-faint">{plan.workouts.length} sessões</span>}
              />
              <p className="text-xs text-bone-faint mt-1.5">
                {isMismatched
                  ? `Seu plano tem ${plan.workouts.length} sessões distintas, repetidas em ciclo até termos uma divisão específica para ${trainingDaysPerWeek}x por semana.`
                  : `Seu plano tem ${plan.workouts.length} sessões organizadas para sua semana de treino.`}
              </p>
              <div className="flex flex-wrap gap-2.5 mt-4">
                {weekSchedule.map((w, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border px-3.5 py-2.5 min-w-[92px] text-center ${
                      i === 0 ? "border-brass bg-brass-tint" : "border-hairline bg-surface"
                    }`}
                  >
                    <p className="text-[10px] text-bone-faint mb-1">{i === 0 ? "Hoje" : `Sessão ${i + 1}`}</p>
                    <p className={`text-sm font-medium ${i === 0 ? "text-brass" : "text-bone"}`}>{w.name}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <div className="space-y-3">
            {plan.workouts.map((w) => {
              const isToday = todaysWorkoutInfo?.workout.id === w.id;
              return (
                <Card key={w.id} className="flex items-center justify-between gap-4 p-5">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-display text-lg text-bone">{w.name}</p>
                      {isToday && <Pill tone="brass">Hoje</Pill>}
                      {isToday && todaysWorkoutInfo?.completedToday && <Pill tone="sage">Concluído</Pill>}
                    </div>
                    <p className="text-sm text-bone-muted">
                      {w.focus} · {w.exercises.length} exercícios · {w.estimatedDurationMin} min
                    </p>
                  </div>
                  <LinkButton href={`/treino/${w.id}`} variant={isToday ? "primary" : "secondary"} size="sm">
                    {isToday ? "Começar" : "Ver"}
                  </LinkButton>
                </Card>
              );
            })}
          </div>

          <Card>
            <SectionHeading title="Histórico recente" />
            {recentLogs.length === 0 ? (
              <p className="text-sm text-bone-muted mt-4">Você ainda não concluiu nenhum treino.</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {recentLogs.map((log) => (
                  <li key={log.id} className="flex items-center justify-between text-sm">
                    <span className="text-bone">
                      Sessão {log.workout.order} — {log.workout.name}
                    </span>
                    <span className="text-bone-faint">{formatDateBR(log.completedAt!)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <ProfessionalNotice />
        </>
      )}
    </div>
  );
}
