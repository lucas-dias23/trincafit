"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/date";

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Não autenticado.");
  return session.user.id;
}

export async function setHabitValueAction(habitId: string, value: number) {
  const userId = await requireUserId();
  const habit = await prisma.habit.findUnique({ where: { id: habitId } });
  if (!habit || habit.userId !== userId) throw new Error("Hábito inválido.");

  const date = startOfDay();
  const clamped = Math.max(0, value);

  await prisma.habitLog.upsert({
    where: { habitId_date: { habitId, date } },
    update: { value: clamped },
    create: { habitId, date, value: clamped },
  });

  revalidatePath("/habitos");
  revalidatePath("/dashboard");
}

export async function updateHabitTargetAction(habitId: string, targetValue: number) {
  const userId = await requireUserId();
  const habit = await prisma.habit.findUnique({ where: { id: habitId } });
  if (!habit || habit.userId !== userId) throw new Error("Hábito inválido.");

  await prisma.habit.update({ where: { id: habitId }, data: { targetValue: Math.max(1, targetValue) } });

  revalidatePath("/habitos");
  revalidatePath("/dashboard");
}
