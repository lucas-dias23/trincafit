"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureWorkoutPlanMatchesProfile } from "@/lib/workout-split-engine";

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Não autenticado.");
  return session.user.id;
}

const profileSchema = z.object({
  name: z.string().trim().min(2),
  age: z.coerce.number().int().min(12).max(100),
  sex: z.enum(["MASCULINO", "FEMININO", "OUTRO"]),
  heightCm: z.coerce.number().min(100).max(250),
  activityLevel: z.enum(["SEDENTARIO", "LEVE", "MODERADO", "ATIVO", "MUITO_ATIVO"]),
  trainingLocation: z.enum(["CASA", "ACADEMIA", "AMBOS"]),
  trainingDaysPerWeek: z.coerce.number().int().min(1).max(7),
  goalType: z.enum(["EMAGRECER", "GANHAR_MASSA", "MANTER", "MELHORAR_CONDICIONAMENTO"]),
  targetWeightKg: z.coerce.number().min(30).max(300).optional().or(z.literal("").transform(() => undefined)),
  dietaryPreferences: z.string().max(300).optional(),
  dietaryRestrictions: z.string().max(300).optional(),
});

export type ProfileFormState = { error?: string; success?: boolean; planMismatch?: boolean };

export async function updateProfileAction(_prev: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  const userId = await requireUserId();

  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Confira os campos preenchidos." };
  }
  const data = parsed.data;

  await prisma.user.update({ where: { id: userId }, data: { name: data.name } });

  await prisma.profile.update({
    where: { userId },
    data: {
      age: data.age,
      sex: data.sex,
      heightCm: data.heightCm,
      activityLevel: data.activityLevel,
      trainingLocation: data.trainingLocation,
      trainingDaysPerWeek: data.trainingDaysPerWeek,
      dietaryPreferences: data.dietaryPreferences || null,
      dietaryRestrictions: data.dietaryRestrictions || null,
    },
  });

  const activeGoal = await prisma.goal.findFirst({ where: { userId, active: true } });
  if (activeGoal) {
    await prisma.goal.update({
      where: { id: activeGoal.id },
      data: { type: data.goalType, targetWeightKg: data.targetWeightKg ?? null },
    });
  } else {
    await prisma.goal.create({ data: { userId, type: data.goalType, targetWeightKg: data.targetWeightKg ?? null } });
  }

  // Se a frequência ou o local de treino mudaram, reatribui a divisão de
  // treino correspondente (mantendo o histórico intacto).
  const reconciliation = await ensureWorkoutPlanMatchesProfile(userId, {
    location: data.trainingLocation,
    frequency: data.trainingDaysPerWeek,
  });

  revalidatePath("/perfil");
  revalidatePath("/dashboard");
  revalidatePath("/treino");

  return { success: true, planMismatch: reconciliation.mismatch };
}
