import { prisma } from "@/lib/prisma";
import type { TrainingLocation } from "@prisma/client";

/**
 * Engine de divisão de treinos.
 *
 * Regra de ouro: a frequência semanal escolhida pelo usuário determina QUAL
 * divisão (WorkoutSplitTemplate) é usada — nunca o contrário. Um WorkoutPlan
 * com isTemplate=true é um WorkoutSplitTemplate: seu campo `frequency` é o
 * número de sessões da divisão, e cada `Workout` dentro dele é uma sessão
 * (ex.: "Costas", "Peito + Tríceps"). O conteúdo de cada sessão (exercícios,
 * séries, reps) fica em WorkoutExercise, desacoplado da divisão em si.
 *
 * Esta engine nunca "estica" um template de N sessões para uma frequência
 * diferente de N (nada de `sessions[i % sessions.length]` para preencher a
 * semana). Se não existir um template com a frequência exata, ela tenta um
 * fallback compatível e, na ausência de qualquer template, retorna
 * `assigned: false` — a tela é responsável por comunicar isso claramente,
 * em vez de a engine inventar uma divisão.
 */

type TemplateWithSessions = Awaited<ReturnType<typeof findExactTemplate>>;

async function findExactTemplate(location: TrainingLocation, frequency: number) {
  return prisma.workoutPlan.findFirst({
    where: { isTemplate: true, location, frequency },
    orderBy: { order: "asc" },
    include: { workouts: { orderBy: { order: "asc" }, include: { exercises: true } } },
  });
}

async function findFrequencyOnlyTemplate(frequency: number) {
  return prisma.workoutPlan.findFirst({
    where: { isTemplate: true, frequency },
    orderBy: { order: "asc" },
    include: { workouts: { orderBy: { order: "asc" }, include: { exercises: true } } },
  });
}

/** "Ambos" ainda não tem catálogo próprio: usamos a academia como fallback (mais equipamento disponível). */
function normalizeLocation(location: TrainingLocation): TrainingLocation {
  return location === "AMBOS" ? "ACADEMIA" : location;
}

export type SplitTemplateMatch = {
  template: NonNullable<TemplateWithSessions>;
  matchType: "exact" | "frequency-only";
};

/**
 * Procura o template de divisão adequado. Nunca repete sessões para preencher
 * uma frequência que o template não tem — se o template encontrado não tiver
 * `sessions.length === frequency`, ele é descartado.
 */
export async function findSplitTemplate(params: {
  location: TrainingLocation;
  frequency: number;
}): Promise<SplitTemplateMatch | null> {
  const location = normalizeLocation(params.location);

  const exact = await findExactTemplate(location, params.frequency);
  if (exact && exact.workouts.length === params.frequency) {
    return { template: exact, matchType: "exact" };
  }

  const frequencyOnly = await findFrequencyOnlyTemplate(params.frequency);
  if (frequencyOnly && frequencyOnly.workouts.length === params.frequency) {
    return { template: frequencyOnly, matchType: "frequency-only" };
  }

  return null;
}

/**
 * Clona o template encontrado para um WorkoutPlan próprio do usuário e
 * desativa o plano ativo anterior (sem apagar o histórico: WorkoutLog e
 * Workout antigos continuam existindo, só deixam de ser o plano corrente).
 */
export async function assignWorkoutPlanForUser(
  userId: string,
  params: { location: TrainingLocation; frequency: number },
): Promise<{ assigned: true; matchType: "exact" | "frequency-only" } | { assigned: false }> {
  const match = await findSplitTemplate(params);
  if (!match) return { assigned: false };

  const { template } = match;

  await prisma.$transaction([
    prisma.workoutPlan.updateMany({ where: { userId, active: true, isTemplate: false }, data: { active: false } }),
    prisma.workoutPlan.create({
      data: {
        userId,
        name: template.name,
        description: template.description,
        location: template.location,
        level: template.level,
        frequency: template.frequency,
        isTemplate: false,
        workouts: {
          create: template.workouts.map((w) => ({
            name: w.name,
            order: w.order,
            focus: w.focus,
            level: w.level,
            estimatedDurationMin: w.estimatedDurationMin,
            exercises: {
              create: w.exercises.map((e) => ({
                exerciseId: e.exerciseId,
                order: e.order,
                sets: e.sets,
                reps: e.reps,
                restSeconds: e.restSeconds,
                notes: e.notes,
              })),
            },
          })),
        },
      },
    }),
  ]);

  return { assigned: true, matchType: match.matchType };
}

export type PlanReconciliation = {
  plan: Awaited<ReturnType<typeof getActivePlan>>;
  /** true quando o plano ativo não corresponde mais à frequência/local do perfil e não há template compatível para substituí-lo. */
  mismatch: boolean;
  requestedFrequency: number;
};

async function getActivePlan(userId: string) {
  return prisma.workoutPlan.findFirst({ where: { userId, active: true, isTemplate: false } });
}

/**
 * Garante que o plano ativo do usuário corresponde à frequência/local atuais
 * do perfil. Chamar sempre que esses dados mudarem (fim do onboarding, edição
 * de perfil). Se não houver template compatível com a nova frequência, o
 * plano anterior é mantido (para o usuário não ficar sem nada) e a função
 * retorna `mismatch: true` para a tela avisar sobre a divergência.
 */
export async function ensureWorkoutPlanMatchesProfile(
  userId: string,
  params: { location: TrainingLocation; frequency: number },
): Promise<PlanReconciliation> {
  const currentPlan = await getActivePlan(userId);

  const alreadyMatches =
    currentPlan &&
    currentPlan.frequency === params.frequency &&
    normalizeLocation(currentPlan.location) === normalizeLocation(params.location);

  if (alreadyMatches) {
    return { plan: currentPlan, mismatch: false, requestedFrequency: params.frequency };
  }

  const result = await assignWorkoutPlanForUser(userId, params);
  const plan = await getActivePlan(userId);

  if (result.assigned) {
    return { plan, mismatch: false, requestedFrequency: params.frequency };
  }

  // Nenhum template compatível com a nova frequência: mantém o plano anterior
  // (se existir) em vez de deixar o usuário sem nenhum treino.
  return { plan: currentPlan ?? plan, mismatch: true, requestedFrequency: params.frequency };
}
