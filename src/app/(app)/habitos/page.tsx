import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addDays, startOfDay } from "@/lib/date";
import { HabitList } from "./habit-list";

export default async function HabitosPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const habits = await prisma.habit.findMany({ where: { userId, active: true }, orderBy: { createdAt: "asc" } });

  const today = startOfDay();
  const weekAgo = addDays(today, -6);
  const logs = await prisma.habitLog.findMany({
    where: { habitId: { in: habits.map((h) => h.id) }, date: { gte: weekAgo } },
  });

  const habitsWithHistory = habits.map((habit) => {
    const days = Array.from({ length: 7 }).map((_, i) => {
      const day = addDays(weekAgo, i);
      const log = logs.find((l) => l.habitId === habit.id && startOfDay(l.date).getTime() === day.getTime());
      return { date: day, value: log?.value ?? 0 };
    });
    return { ...habit, days, todayValue: days[days.length - 1].value };
  });

  return (
    <div className="px-6 sm:px-10 py-8 lg:py-10 max-w-2xl mx-auto space-y-6 animate-fade-up">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass mb-1.5">Hábitos</p>
        <h1 className="font-display text-3xl text-bone">Consistência de hoje</h1>
        <p className="text-bone-muted mt-1 text-sm">Pequenas ações repetidas todos os dias.</p>
      </div>

      <HabitList habits={habitsWithHistory} />
    </div>
  );
}
