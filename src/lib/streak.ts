import { addDays, isSameDay, startOfDay } from "@/lib/date";

/**
 * Recebe as datas em que o usuário teve alguma atividade registrada
 * (treino concluído, refeição concluída ou hábito registrado) e retorna
 * o número de dias consecutivos até hoje (tolerando que hoje ainda não
 * tenha atividade, para não zerar a sequência no meio do dia).
 */
export function computeStreak(activeDates: Date[]): number {
  if (activeDates.length === 0) return 0;

  const days = Array.from(new Set(activeDates.map((d) => startOfDay(d).getTime())))
    .sort((a, b) => b - a)
    .map((t) => new Date(t));

  const today = startOfDay(new Date());
  let cursor = today;
  let streak = 0;

  if (!isSameDay(days[0], today)) {
    cursor = addDays(today, -1);
  }

  for (const day of days) {
    if (isSameDay(day, cursor)) {
      streak += 1;
      cursor = addDays(cursor, -1);
    } else if (day.getTime() < cursor.getTime()) {
      break;
    }
  }

  return streak;
}
