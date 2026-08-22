"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/date";

export async function toggleMealAction(mealId: string, completed: boolean) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Não autenticado.");
  const userId = session.user.id;

  const meal = await prisma.meal.findUnique({ where: { id: mealId }, include: { mealPlan: true } });
  if (!meal || meal.mealPlan.userId !== userId) throw new Error("Refeição inválida.");

  const date = startOfDay();

  if (completed) {
    await prisma.mealLog.upsert({
      where: { userId_mealId_date: { userId, mealId, date } },
      update: { completedAt: new Date() },
      create: { userId, mealId, date, completedAt: new Date() },
    });
  } else {
    await prisma.mealLog.deleteMany({ where: { userId, mealId, date } });
  }

  revalidatePath("/alimentacao");
  revalidatePath("/dashboard");
}
