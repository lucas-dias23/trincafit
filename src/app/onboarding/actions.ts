"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { assignWorkoutPlanForUser } from "@/lib/workout-split-engine";

const onboardingSchema = z.object({
  age: z.coerce.number().int().min(12).max(100),
  sex: z.enum(["MASCULINO", "FEMININO", "OUTRO"]),
  heightCm: z.coerce.number().min(100).max(250),
  weightKg: z.coerce.number().min(30).max(300),
  goalType: z.enum(["EMAGRECER", "GANHAR_MASSA", "MANTER", "MELHORAR_CONDICIONAMENTO"]),
  targetWeightKg: z.coerce.number().min(30).max(300).optional(),
  activityLevel: z.enum(["SEDENTARIO", "LEVE", "MODERADO", "ATIVO", "MUITO_ATIVO"]),
  trainingDaysPerWeek: z.coerce.number().int().min(1).max(7),
  trainingLocation: z.enum(["CASA", "ACADEMIA", "AMBOS"]),
  sessionDurationMin: z.coerce.number().int().min(10).max(120),
  trainingTimesNote: z.string().max(200).optional(),
  mealTimesNote: z.string().max(200).optional(),
  dietaryPreferences: z.string().max(300).optional(),
  dietaryRestrictions: z.string().max(300).optional(),
  difficulties: z.string().max(300).optional(),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;

export async function completeOnboardingAction(input: OnboardingInput) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  const userId = session.user.id;

  const data = onboardingSchema.parse(input);

  await prisma.profile.upsert({
    where: { userId },
    update: {
      age: data.age,
      sex: data.sex,
      heightCm: data.heightCm,
      startWeightKg: data.weightKg,
      activityLevel: data.activityLevel,
      trainingDaysPerWeek: data.trainingDaysPerWeek,
      trainingLocation: data.trainingLocation,
      sessionDurationMin: data.sessionDurationMin,
      difficulties: data.difficulties || null,
      dietaryPreferences: data.dietaryPreferences || null,
      dietaryRestrictions: data.dietaryRestrictions || null,
      mealTimesNote: data.mealTimesNote || null,
      trainingTimesNote: data.trainingTimesNote || null,
      onboardingCompletedAt: new Date(),
    },
    create: {
      userId,
      age: data.age,
      sex: data.sex,
      heightCm: data.heightCm,
      startWeightKg: data.weightKg,
      activityLevel: data.activityLevel,
      trainingDaysPerWeek: data.trainingDaysPerWeek,
      trainingLocation: data.trainingLocation,
      sessionDurationMin: data.sessionDurationMin,
      difficulties: data.difficulties || null,
      dietaryPreferences: data.dietaryPreferences || null,
      dietaryRestrictions: data.dietaryRestrictions || null,
      mealTimesNote: data.mealTimesNote || null,
      trainingTimesNote: data.trainingTimesNote || null,
      onboardingCompletedAt: new Date(),
    },
  });

  await prisma.goal.updateMany({ where: { userId, active: true }, data: { active: false } });
  await prisma.goal.create({
    data: {
      userId,
      type: data.goalType,
      targetWeightKg: data.targetWeightKg ?? null,
      startWeightKg: data.weightKg,
      active: true,
    },
  });

  await prisma.progressMeasurement.create({
    data: { userId, weightKg: data.weightKg },
  });

  const hasWorkoutPlan = await prisma.workoutPlan.findFirst({ where: { userId, active: true, isTemplate: false } });
  if (!hasWorkoutPlan) {
    await assignWorkoutPlanForUser(userId, {
      location: data.trainingLocation,
      frequency: data.trainingDaysPerWeek,
    });
  }

  const hasMealPlan = await prisma.mealPlan.findFirst({ where: { userId, active: true, isTemplate: false } });
  if (!hasMealPlan) {
    await assignMealPlan(userId);
  }

  const hasHabits = await prisma.habit.findFirst({ where: { userId } });
  if (!hasHabits) {
    await prisma.habit.createMany({
      data: [
        { userId, type: "AGUA", name: "Água", targetValue: 8, unit: "copos" },
        { userId, type: "SONO", name: "Sono", targetValue: 8, unit: "horas" },
        { userId, type: "PASSOS", name: "Passos", targetValue: 8000, unit: "passos" },
      ],
    });
  }

  redirect("/dashboard");
}

async function assignMealPlan(userId: string) {
  const template = await prisma.mealPlan.findFirst({
    where: { isTemplate: true },
    include: { meals: { include: { foodItems: true } } },
  });
  if (!template) return;

  await prisma.mealPlan.create({
    data: {
      userId,
      name: template.name,
      isTemplate: false,
      meals: {
        create: template.meals.map((m) => ({
          type: m.type,
          time: m.time,
          notes: m.notes,
          foodItems: {
            create: m.foodItems.map((f) => ({
              name: f.name,
              quantity: f.quantity,
              isAlternative: f.isAlternative,
              alternativeGroup: f.alternativeGroup,
            })),
          },
        })),
      },
    },
  });
}
