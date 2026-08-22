import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getTodaysMealInfo } from "@/lib/plan";
import { Card, ProfessionalNotice, ProgressBar } from "@/components/ui";
import { MealList } from "./meal-list";

export default async function AlimentacaoPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const mealInfo = await getTodaysMealInfo(session.user.id);

  return (
    <div className="px-6 sm:px-10 py-8 lg:py-10 max-w-2xl mx-auto space-y-6 animate-fade-up">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass mb-1.5">Minha alimentação</p>
        <h1 className="font-display text-3xl text-bone">Refeições de hoje</h1>
      </div>

      {!mealInfo ? (
        <Card>
          <p className="text-bone-muted text-sm">Nenhum plano alimentar ativo no momento.</p>
        </Card>
      ) : (
        <>
          <Card>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-bone-muted">Alimentação de hoje</span>
              <span className="text-numeral text-bone">
                {mealInfo.completedCount}/{mealInfo.total}
              </span>
            </div>
            <ProgressBar value={mealInfo.completedCount} max={mealInfo.total} tone="sage" />
          </Card>

          <MealList meals={mealInfo.meals} />

          <ProfessionalNotice />
        </>
      )}
    </div>
  );
}
