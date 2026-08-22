import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/date";
import { WorkoutRunner } from "./workout-runner";

export default async function WorkoutDetailPage({ params }: { params: Promise<{ workoutId: string }> }) {
  const { workoutId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const workout = await prisma.workout.findUnique({
    where: { id: workoutId },
    include: {
      workoutPlan: true,
      exercises: { orderBy: { order: "asc" }, include: { exercise: true } },
    },
  });

  if (!workout || workout.workoutPlan.userId !== userId) {
    notFound();
  }

  const today = startOfDay();
  const log = await prisma.workoutLog.upsert({
    where: { userId_workoutId_date: { userId, workoutId, date: today } },
    update: {},
    create: { userId, workoutId, date: today },
    include: { exerciseLogs: true },
  });

  return <WorkoutRunner workout={workout} log={log} />;
}
