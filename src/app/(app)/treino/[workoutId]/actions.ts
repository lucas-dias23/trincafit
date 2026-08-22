"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Não autenticado.");
  return session.user.id;
}

export async function logExerciseAction(
  workoutLogId: string,
  workoutExerciseId: string,
  data: { load?: string; repsCompleted?: string; notes?: string },
) {
  const userId = await requireUserId();

  const log = await prisma.workoutLog.findUnique({ where: { id: workoutLogId } });
  if (!log || log.userId !== userId) throw new Error("Registro inválido.");

  await prisma.workoutExerciseLog.upsert({
    where: { workoutLogId_workoutExerciseId: { workoutLogId, workoutExerciseId } },
    update: { load: data.load, repsCompleted: data.repsCompleted, notes: data.notes, completedAt: new Date() },
    create: {
      workoutLogId,
      workoutExerciseId,
      load: data.load,
      repsCompleted: data.repsCompleted,
      notes: data.notes,
      completedAt: new Date(),
    },
  });

  revalidatePath(`/treino/${log.workoutId}`);
}

export async function completeWorkoutAction(workoutLogId: string) {
  const userId = await requireUserId();

  const log = await prisma.workoutLog.findUnique({ where: { id: workoutLogId } });
  if (!log || log.userId !== userId) throw new Error("Registro inválido.");

  await prisma.workoutLog.update({ where: { id: workoutLogId }, data: { completedAt: new Date() } });

  revalidatePath("/dashboard");
  revalidatePath("/treino");
  revalidatePath(`/treino/${log.workoutId}`);
}
