"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Button } from "@/components/ui";
import { IconCheck, IconChevronRight } from "@/components/icons";
import { completeWorkoutAction, logExerciseAction } from "./actions";

type WorkoutWithExercises = Prisma.WorkoutGetPayload<{
  include: { workoutPlan: true; exercises: { include: { exercise: true } } };
}>;
type WorkoutLogWithLogs = Prisma.WorkoutLogGetPayload<{ include: { exerciseLogs: true } }>;
type WorkoutExerciseEntry = WorkoutWithExercises["exercises"][number];
type WorkoutExerciseLogEntry = WorkoutLogWithLogs["exerciseLogs"][number];

export function WorkoutRunner({ workout, log }: { workout: WorkoutWithExercises; log: WorkoutLogWithLogs }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [completedIds, setCompletedIds] = useState<Set<string>>(
    new Set(log.exerciseLogs.filter((l) => l.completedAt).map((l) => l.workoutExerciseId)),
  );
  const [finished, setFinished] = useState(!!log.completedAt);
  const firstOpen = workout.exercises.find((e) => !completedIds.has(e.id))?.id ?? workout.exercises[0]?.id ?? null;
  const [openId, setOpenId] = useState<string | null>(firstOpen);

  function handleComplete(workoutExerciseId: string, data: { load?: string; repsCompleted?: string; notes?: string }) {
    startTransition(async () => {
      await logExerciseAction(log.id, workoutExerciseId, data);
      setCompletedIds((prev) => new Set(prev).add(workoutExerciseId));
      const idx = workout.exercises.findIndex((e) => e.id === workoutExerciseId);
      const next = workout.exercises.slice(idx + 1).find((e) => e.id !== workoutExerciseId && !completedIds.has(e.id));
      setOpenId(next?.id ?? null);
    });
  }

  function handleFinish() {
    startTransition(async () => {
      await completeWorkoutAction(log.id);
      setFinished(true);
    });
  }

  if (finished) {
    return (
      <div className="px-6 sm:px-10 py-20 max-w-lg mx-auto text-center animate-fade-up">
        <div className="h-14 w-14 rounded-full bg-sage-tint border border-sage/30 flex items-center justify-center mx-auto mb-6">
          <IconCheck className="h-6 w-6 text-sage" />
        </div>
        <h1 className="font-display text-3xl text-bone mb-2">Treino concluído.</h1>
        <p className="text-bone-muted mb-8">Mais um dia consistente.</p>
        <div className="flex gap-3 justify-center">
          <Button variant="secondary" onClick={() => router.push("/dashboard")}>
            Início
          </Button>
          <Button onClick={() => router.push("/treino")}>Ver meu treino</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 sm:px-10 py-8 lg:py-10 max-w-2xl mx-auto space-y-6 pb-32 animate-fade-up">
      <div>
        <Link href="/treino" className="text-sm text-bone-muted hover:text-brass">
          ← Meu treino
        </Link>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass mt-3 mb-1">
          Sessão {workout.order}
        </p>
        <h1 className="font-display text-3xl text-bone">{workout.name}</h1>
        <p className="text-bone-muted mt-1">
          {workout.focus} · {workout.exercises.length} exercícios · {workout.estimatedDurationMin} min
        </p>
      </div>

      <div className="space-y-3">
        {workout.exercises.map((we, idx) => (
          <ExerciseCard
            key={we.id}
            index={idx + 1}
            workoutExercise={we}
            completed={completedIds.has(we.id)}
            open={openId === we.id}
            onToggleOpen={() => setOpenId(openId === we.id ? null : we.id)}
            onComplete={(data) => handleComplete(we.id, data)}
            pending={isPending}
            existingLog={log.exerciseLogs.find((l) => l.workoutExerciseId === we.id)}
          />
        ))}
      </div>

      <div className="fixed bottom-20 lg:bottom-8 inset-x-0 flex justify-center px-6 z-20 pointer-events-none">
        <div className="w-full max-w-2xl pointer-events-auto">
          <Button onClick={handleFinish} disabled={isPending} className="w-full shadow-[0_8px_30px_rgba(0,0,0,0.4)]">
            Concluir treino
          </Button>
        </div>
      </div>
    </div>
  );
}

function ExerciseCard({
  index,
  workoutExercise,
  completed,
  open,
  onToggleOpen,
  onComplete,
  pending,
  existingLog,
}: {
  index: number;
  workoutExercise: WorkoutExerciseEntry;
  completed: boolean;
  open: boolean;
  onToggleOpen: () => void;
  onComplete: (data: { load?: string; repsCompleted?: string; notes?: string }) => void;
  pending: boolean;
  existingLog?: WorkoutExerciseLogEntry;
}) {
  const [load, setLoad] = useState(existingLog?.load ?? "");
  const [repsCompleted, setRepsCompleted] = useState(existingLog?.repsCompleted ?? workoutExercise.reps ?? "");
  const [notes, setNotes] = useState(existingLog?.notes ?? "");

  return (
    <div className="card overflow-hidden">
      <button
        type="button"
        onClick={onToggleOpen}
        className="w-full flex items-center gap-4 px-5 py-4 text-left"
      >
        <div
          className={`h-8 w-8 shrink-0 rounded-full border flex items-center justify-center text-xs font-semibold ${
            completed ? "border-sage bg-sage-tint text-sage" : "border-hairline text-bone-muted"
          }`}
        >
          {completed ? <IconCheck className="h-4 w-4" /> : index}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-bone font-medium truncate">{workoutExercise.exercise.name}</p>
          <p className="text-xs text-bone-muted mt-0.5">
            {workoutExercise.sets} séries · {workoutExercise.reps} · {workoutExercise.restSeconds}s de descanso
          </p>
        </div>
        <IconChevronRight className={`h-4 w-4 text-bone-faint transition-transform shrink-0 ${open ? "rotate-90" : ""}`} />
      </button>

      {open && (
        <div className="px-5 pb-5 border-t border-hairline pt-4 space-y-4">
          <div>
            <p className="text-sm text-bone-muted leading-relaxed">{workoutExercise.exercise.instructions}</p>
            {workoutExercise.exercise.cautions && (
              <p className="text-xs text-terracotta/90 mt-2">{workoutExercise.exercise.cautions}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-bone-muted mb-1.5">Carga</label>
              <input
                type="text"
                value={load}
                onChange={(e) => setLoad(e.target.value)}
                placeholder="Ex.: 10 kg"
                className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-bone placeholder:text-bone-faint focus:outline-none focus:border-brass/60"
              />
            </div>
            <div>
              <label className="block text-xs text-bone-muted mb-1.5">Repetições</label>
              <input
                type="text"
                value={repsCompleted}
                onChange={(e) => setRepsCompleted(e.target.value)}
                className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-bone placeholder:text-bone-faint focus:outline-none focus:border-brass/60"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-bone-muted mb-1.5">Observação — opcional</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Como se sentiu neste exercício"
              className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-bone placeholder:text-bone-faint focus:outline-none focus:border-brass/60"
            />
          </div>

          <Button
            size="sm"
            variant={completed ? "secondary" : "primary"}
            disabled={pending}
            onClick={() => onComplete({ load, repsCompleted, notes })}
          >
            {completed ? "Atualizar registro" : "Concluir exercício"}
          </Button>
        </div>
      )}
    </div>
  );
}
