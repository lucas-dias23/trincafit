import { prisma } from "@/lib/prisma";
import { ExerciseLibrary } from "./exercise-library";

export default async function ExerciseLibraryPage() {
  const exercises = await prisma.exercise.findMany({ orderBy: [{ muscleGroup: "asc" }, { name: "asc" }] });

  return (
    <div className="px-6 sm:px-10 py-8 lg:py-10 max-w-4xl mx-auto space-y-6 animate-fade-up">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass mb-1.5">Biblioteca</p>
        <h1 className="font-display text-3xl text-bone">Exercícios</h1>
        <p className="text-bone-muted mt-1 text-sm">Consulte a execução correta de cada exercício do seu treino.</p>
      </div>
      <ExerciseLibrary exercises={exercises} />
    </div>
  );
}
