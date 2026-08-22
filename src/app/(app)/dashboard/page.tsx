import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDashboardData } from "./data";
import { Card, LinkButton, Pill, ProgressBar, SectionHeading } from "@/components/ui";
import { IconChevronRight, IconFlame } from "@/components/icons";
import { greetingForNow } from "@/lib/date";
import { HABIT_ICON_LABELS, MEAL_TYPE_LABELS } from "@/lib/labels";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const data = await getDashboardData(session.user.id);
  const firstName = (session.user.name ?? "").split(" ")[0];

  const delta =
    data.currentWeight != null && data.startWeight != null ? data.currentWeight - data.startWeight : null;
  const deltaGood =
    delta != null && data.goal
      ? (data.goal.type === "EMAGRECER" && delta <= 0) || (data.goal.type === "GANHAR_MASSA" && delta >= 0)
      : null;

  return (
    <div className="px-6 sm:px-10 py-8 lg:py-10 max-w-6xl mx-auto space-y-8 animate-fade-up">
      <div>
        <p className="text-sm text-bone-muted mb-1">{greetingForNow()}</p>
        <h1 className="font-display text-3xl md:text-4xl text-bone">Olá, {firstName}.</h1>
        <p className="text-bone-muted mt-1">Vamos executar o plano de hoje.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatTile label="Peso atual" value={data.currentWeight ? `${data.currentWeight} kg` : "—"} />
        <StatTile label="Peso-meta" value={data.targetWeight ? `${data.targetWeight} kg` : "—"} />
        <StatTile
          label="Evolução"
          value={delta != null ? `${delta > 0 ? "+" : ""}${delta.toFixed(1)} kg` : "—"}
          tone={deltaGood === null ? undefined : deltaGood ? "sage" : "terracotta"}
        />
        <StatTile label="Sequência" value={`${data.streak}`} suffix={data.streak === 1 ? "dia" : "dias"} icon={<IconFlame className="h-4 w-4" />} />
      </div>

      <Card>
        <SectionHeading eyebrow="Esta semana" title="Progresso da semana" />
        <div className="grid sm:grid-cols-3 gap-6 mt-6">
          <WeeklyStat label="Treinos" value={data.weekly.workouts.value} target={data.weekly.workouts.target} tone="brass" />
          <WeeklyStat label="Alimentação" value={data.weekly.alimentacao.value} target={data.weekly.alimentacao.target} tone="sage" />
          <WeeklyStat label="Hábitos" value={data.weekly.habitos.value} target={data.weekly.habitos.target} tone="brass" />
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="flex flex-col">
          <SectionHeading eyebrow="Hoje" title="Seu treino" />
          {data.workoutInfo ? (
            <div className="mt-5 flex-1 flex flex-col">
              <p className="font-display text-xl text-bone">{data.workoutInfo.workout.name}</p>
              <p className="text-sm text-bone-muted mt-1">
                {data.workoutInfo.workout.focus} · {data.workoutInfo.workout.exercises.length} exercícios ·{" "}
                {data.workoutInfo.workout.estimatedDurationMin} min
              </p>
              <div className="mt-6">
                {data.workoutInfo.completedToday ? (
                  <Pill tone="sage">Treino concluído hoje</Pill>
                ) : (
                  <LinkButton href={`/treino/${data.workoutInfo.workout.id}`}>Começar treino</LinkButton>
                )}
              </div>
            </div>
          ) : (
            <p className="text-bone-muted text-sm mt-4">Nenhum treino ativo no momento.</p>
          )}
        </Card>

        <Card className="flex flex-col">
          <SectionHeading eyebrow="Hoje" title="Sua alimentação" />
          {data.mealInfo ? (
            <div className="mt-5 flex-1 flex flex-col">
              {data.mealInfo.next ? (
                <>
                  <p className="font-display text-xl text-bone">{MEAL_TYPE_LABELS[data.mealInfo.next.type]}</p>
                  <p className="text-sm text-bone-muted mt-1">Às {data.mealInfo.next.time}</p>
                </>
              ) : (
                <p className="font-display text-xl text-bone">Refeições de hoje concluídas</p>
              )}
              <p className="text-sm text-bone-muted mt-3">
                {data.mealInfo.completedCount}/{data.mealInfo.total} refeições de hoje
              </p>
              <ProgressBar value={data.mealInfo.completedCount} max={data.mealInfo.total} tone="sage" className="mt-2" />
              <div className="mt-6">
                <LinkButton href="/alimentacao" variant="secondary">
                  Ver alimentação
                </LinkButton>
              </div>
            </div>
          ) : (
            <p className="text-bone-muted text-sm mt-4">Nenhum plano alimentar ativo no momento.</p>
          )}
        </Card>
      </div>

      <Card>
        <SectionHeading
          eyebrow="Hoje"
          title="Hábitos"
          action={
            <Link href="/habitos" className="text-sm text-brass hover:underline flex items-center gap-1">
              Ver todos <IconChevronRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        <div className="grid sm:grid-cols-3 gap-4 mt-5">
          {data.habits.map((habit) => (
            <div key={habit.id} className="rounded-xl border border-hairline px-4 py-3">
              <p className="text-xs text-bone-muted mb-1">{HABIT_ICON_LABELS[habit.type] ?? habit.name}</p>
              <p className="text-numeral text-lg text-bone">
                {habit.todayValue}
                <span className="text-bone-faint text-sm"> / {habit.targetValue} {habit.unit}</span>
              </p>
              <ProgressBar value={habit.todayValue} max={habit.targetValue} className="mt-2" />
            </div>
          ))}
          {data.habits.length === 0 && <p className="text-bone-muted text-sm">Nenhum hábito configurado ainda.</p>}
        </div>
      </Card>
    </div>
  );
}

function StatTile({
  label,
  value,
  suffix,
  tone,
  icon,
}: {
  label: string;
  value: string;
  suffix?: string;
  tone?: "sage" | "terracotta";
  icon?: React.ReactNode;
}) {
  const toneClass = tone === "sage" ? "text-sage" : tone === "terracotta" ? "text-terracotta" : "text-bone";
  return (
    <Card className="p-4">
      <p className="text-xs text-bone-muted mb-1.5 flex items-center gap-1">
        {icon}
        {label}
      </p>
      <p className={`text-numeral text-2xl ${toneClass}`}>
        {value}
        {suffix && <span className="text-sm text-bone-faint ml-1">{suffix}</span>}
      </p>
    </Card>
  );
}

function WeeklyStat({ label, value, target, tone }: { label: string; value: number; target: number; tone: "brass" | "sage" }) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-sm text-bone-muted">{label}</span>
        <span className="text-numeral text-sm text-bone">
          {value}/{target}
        </span>
      </div>
      <ProgressBar value={value} max={target} tone={tone} />
    </div>
  );
}
