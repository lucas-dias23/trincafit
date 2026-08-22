import { prisma } from "@/lib/prisma";
import { addDays, startOfDay, startOfWeek } from "@/lib/date";
import { computeStreak } from "@/lib/streak";
import { getTodaysMealInfo, getTodaysWorkoutInfo } from "@/lib/plan";

export async function getDashboardData(userId: string) {
  const [profile, goal, measurements, habits, workoutInfo, mealInfo] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.goal.findFirst({ where: { userId, active: true }, orderBy: { createdAt: "desc" } }),
    prisma.progressMeasurement.findMany({ where: { userId }, orderBy: { date: "asc" } }),
    prisma.habit.findMany({ where: { userId, active: true }, orderBy: { createdAt: "asc" } }),
    getTodaysWorkoutInfo(userId),
    getTodaysMealInfo(userId),
  ]);

  const firstMeasurement = measurements[0];
  const lastMeasurement = measurements[measurements.length - 1];
  const currentWeight = lastMeasurement?.weightKg ?? profile?.startWeightKg ?? null;
  const startWeight = firstMeasurement?.weightKg ?? profile?.startWeightKg ?? null;
  const targetWeight = goal?.targetWeightKg ?? null;

  const weekStart = startOfWeek();
  const today = startOfDay();
  const daysElapsedInWeek = Math.floor((today.getTime() - weekStart.getTime()) / 86400000) + 1;

  const [workoutLogsThisWeek, mealLogsThisWeek, habitLogsThisWeek] = await Promise.all([
    prisma.workoutLog.findMany({
      where: { userId, completedAt: { not: null }, date: { gte: weekStart } },
    }),
    prisma.mealLog.findMany({
      where: { userId, completedAt: { not: null }, date: { gte: weekStart } },
    }),
    prisma.habitLog.findMany({
      where: { habit: { userId }, date: { gte: weekStart } },
    }),
  ]);

  const workoutDaysThisWeek = new Set(workoutLogsThisWeek.map((l) => startOfDay(l.date).getTime())).size;
  const trainingTarget = profile?.trainingDaysPerWeek ?? 3;

  const mealsByDay = new Map<number, number>();
  for (const log of mealLogsThisWeek) {
    const key = startOfDay(log.date).getTime();
    mealsByDay.set(key, (mealsByDay.get(key) ?? 0) + 1);
  }
  const mealsPerDayTarget = mealInfo?.total ?? 5;
  let alimentacaoDaysOk = 0;
  for (const [, count] of mealsByDay) {
    if (count / mealsPerDayTarget >= 0.5) alimentacaoDaysOk += 1;
  }

  const habitsByDay = new Map<number, Set<string>>();
  for (const log of habitLogsThisWeek) {
    const key = startOfDay(log.date).getTime();
    if (!habitsByDay.has(key)) habitsByDay.set(key, new Set());
    habitsByDay.get(key)!.add(log.habitId);
  }
  let habitDaysOk = 0;
  for (const [, set] of habitsByDay) {
    if (habits.length > 0 && set.size >= habits.length) habitDaysOk += 1;
  }

  const [recentWorkoutLogs, recentMealLogs, recentHabitLogs] = await Promise.all([
    prisma.workoutLog.findMany({
      where: { userId, completedAt: { not: null }, date: { gte: addDays(today, -30) } },
      select: { date: true },
    }),
    prisma.mealLog.findMany({
      where: { userId, completedAt: { not: null }, date: { gte: addDays(today, -30) } },
      select: { date: true },
    }),
    prisma.habitLog.findMany({
      where: { habit: { userId }, date: { gte: addDays(today, -30) } },
      select: { date: true },
    }),
  ]);

  const activeDates = [...recentWorkoutLogs, ...recentMealLogs, ...recentHabitLogs].map((l) => l.date);
  const streak = computeStreak(activeDates);

  const todayHabitLogs = await prisma.habitLog.findMany({
    where: { habit: { userId }, date: today },
  });
  const habitLogMap = new Map(todayHabitLogs.map((l) => [l.habitId, l.value]));

  return {
    profile,
    goal,
    currentWeight,
    startWeight,
    targetWeight,
    streak,
    workoutInfo,
    mealInfo,
    habits: habits.map((h) => ({ ...h, todayValue: habitLogMap.get(h.id) ?? 0 })),
    weekly: {
      workouts: { value: workoutDaysThisWeek, target: trainingTarget },
      alimentacao: { value: alimentacaoDaysOk, target: Math.max(daysElapsedInWeek, 1) },
      habitos: { value: habitDaysOk, target: Math.max(daysElapsedInWeek, 1) },
    },
  };
}
