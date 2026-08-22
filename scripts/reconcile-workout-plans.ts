/**
 * Script único de reconciliação: corrige usuários que já tinham um plano de
 * treino atribuído pela lógica antiga (template de 3 sessões esticado sobre
 * qualquer frequência) para que passem a usar a divisão correta da nova
 * engine. Rodar uma vez após o deploy desta mudança; não precisa rodar de
 * novo depois, já que onboarding e edição de perfil já chamam a engine.
 */
import { PrismaClient } from "@prisma/client";
import { ensureWorkoutPlanMatchesProfile } from "../src/lib/workout-split-engine";

const prisma = new PrismaClient();

async function main() {
  const profiles = await prisma.profile.findMany({
    where: { onboardingCompletedAt: { not: null }, trainingDaysPerWeek: { not: null }, trainingLocation: { not: null } },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  console.log(`Verificando ${profiles.length} usuário(s) com onboarding concluído...`);

  for (const profile of profiles) {
    const before = await prisma.workoutPlan.findFirst({ where: { userId: profile.userId, active: true } });

    const result = await ensureWorkoutPlanMatchesProfile(profile.userId, {
      location: profile.trainingLocation!,
      frequency: profile.trainingDaysPerWeek!,
    });

    const changed = before?.id !== result.plan?.id;
    const status = result.mismatch
      ? "SEM TEMPLATE COMPATÍVEL (mantido plano anterior)"
      : changed
        ? "REATRIBUÍDO"
        : "já correto";

    console.log(
      `- ${profile.user.name} (${profile.user.email}): ${profile.trainingDaysPerWeek}x/${profile.trainingLocation} → ${status}` +
        (result.plan ? ` [${result.plan.name}, ${result.plan.frequency}x]` : ""),
    );
  }

  console.log("Reconciliação concluída.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
