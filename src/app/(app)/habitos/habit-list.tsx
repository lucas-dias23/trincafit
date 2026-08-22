"use client";

import { useState, useTransition } from "react";
import type { Habit } from "@prisma/client";
import { Button, Card, ProgressBar } from "@/components/ui";
import { IconChecklist, IconDroplet, IconFootprints, IconMinus, IconMoon, IconPlus } from "@/components/icons";
import { HABIT_ICON_LABELS } from "@/lib/labels";
import { weekdayLabel } from "@/lib/date";
import { setHabitValueAction, updateHabitTargetAction } from "./actions";

type HabitWithHistory = Habit & { days: { date: Date; value: number }[]; todayValue: number };

const ICONS: Record<string, typeof IconDroplet> = {
  AGUA: IconDroplet,
  SONO: IconMoon,
  PASSOS: IconFootprints,
};

const STEP: Record<string, number> = { AGUA: 1, PASSOS: 500, SONO: 0.5 };

export function HabitList({ habits }: { habits: HabitWithHistory[] }) {
  return (
    <div className="space-y-4">
      {habits.map((h) => (
        <HabitCard key={h.id} habit={h} />
      ))}
      {habits.length === 0 && (
        <Card>
          <p className="text-sm text-bone-muted">Nenhum hábito configurado ainda.</p>
        </Card>
      )}
    </div>
  );
}

function HabitCard({ habit }: { habit: HabitWithHistory }) {
  const [value, setValue] = useState(habit.todayValue);
  const [target, setTarget] = useState(habit.targetValue);
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(String(habit.targetValue));
  const [isPending, startTransition] = useTransition();
  const Icon = ICONS[habit.type] ?? IconChecklist;
  const step = STEP[habit.type] ?? 1;

  function commitValue(next: number) {
    const clamped = Math.max(0, Math.round(next * 100) / 100);
    setValue(clamped);
    startTransition(async () => {
      await setHabitValueAction(habit.id, clamped);
    });
  }

  function saveTarget() {
    const parsed = Number(targetInput);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    setTarget(parsed);
    setEditingTarget(false);
    startTransition(async () => {
      await updateHabitTargetAction(habit.id, parsed);
    });
  }

  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-surface-raised flex items-center justify-center text-brass shrink-0">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-bone font-medium">{HABIT_ICON_LABELS[habit.type] ?? habit.name}</p>
            {!editingTarget ? (
              <button
                type="button"
                onClick={() => {
                  setTargetInput(String(target));
                  setEditingTarget(true);
                }}
                className="text-xs text-bone-faint hover:text-brass"
              >
                Meta: {target} {habit.unit}
              </button>
            ) : (
              <div className="flex items-center gap-1.5 mt-1">
                <input
                  type="number"
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  className="w-20 rounded-lg border border-hairline bg-surface px-2 py-1 text-xs text-bone focus:outline-none focus:border-brass/60"
                />
                <button type="button" onClick={saveTarget} className="text-xs text-brass">
                  Salvar
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => commitValue(value - step)}
            disabled={isPending}
            className="h-8 w-8 rounded-full border border-hairline text-bone-muted hover:text-bone hover:border-bone-faint flex items-center justify-center"
          >
            <IconMinus className="h-3.5 w-3.5" />
          </button>
          <span className="text-numeral text-lg text-bone w-16 text-center">
            {value}
            <span className="text-xs text-bone-faint block -mt-0.5">{habit.unit}</span>
          </span>
          <button
            type="button"
            onClick={() => commitValue(value + step)}
            disabled={isPending}
            className="h-8 w-8 rounded-full border border-hairline text-bone-muted hover:text-bone hover:border-bone-faint flex items-center justify-center"
          >
            <IconPlus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <ProgressBar value={value} max={target} className="mt-4" />

      <div className="flex items-end justify-between gap-1.5 mt-4 pt-4 border-t border-hairline-soft">
        {habit.days.map((d, i) => {
          const ratio = target > 0 ? Math.min(1, d.value / target) : 0;
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
              <div className="w-full h-10 rounded-md bg-surface-raised flex items-end overflow-hidden">
                <div
                  className={`w-full transition-all ${ratio >= 1 ? "bg-sage" : "bg-brass/60"}`}
                  style={{ height: `${ratio * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-bone-faint">{weekdayLabel(d.date).slice(0, 1)}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
