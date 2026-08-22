import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/date";

export async function getTodaysWorkoutInfo(userId: string) {
  const plan = await prisma.workoutPlan.findFirst({
    where: { userId, active: true, isTemplate: false },
    include: {
      workouts: {
        orderBy: { order: "asc" },
        include: {
          exercises: { include: { exercise: true }, orderBy: { order: "asc" } },
          logs: { where: { completedAt: { not: null } } },
        },
      },
    },
  });

  if (!plan || plan.workouts.length === 0) return null;

  const totalCompleted = plan.workouts.reduce((acc, w) => acc + w.logs.length, 0);
  const index = totalCompleted % plan.workouts.length;
  const workout = plan.workouts[index];

  const today = startOfDay();
  const todayLog = await prisma.workoutLog.findFirst({
    where: { userId, workoutId: workout.id, date: { gte: today }, completedAt: { not: null } },
  });

  return { plan, workout, completedToday: !!todayLog };
}

export async function getTodaysMealInfo(userId: string) {
  const plan = await prisma.mealPlan.findFirst({
    where: { userId, active: true, isTemplate: false },
    include: { meals: { orderBy: { time: "asc" }, include: { foodItems: { orderBy: { alternativeGroup: "asc" } } } } },
  });

  if (!plan) return null;

  const today = startOfDay();
  const logs = await prisma.mealLog.findMany({
    where: { userId, date: today, mealId: { in: plan.meals.map((m) => m.id) } },
  });
  const logMap = new Map(logs.map((l) => [l.mealId, l]));

  const meals = plan.meals.map((m) => ({ ...m, completed: !!logMap.get(m.id)?.completedAt }));
  const completedCount = meals.filter((m) => m.completed).length;

  const now = new Date();
  const nowHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const next = meals.find((m) => !m.completed && m.time >= nowHHMM) ?? meals.find((m) => !m.completed) ?? null;

  return { plan, meals, completedCount, total: meals.length, next };
}
