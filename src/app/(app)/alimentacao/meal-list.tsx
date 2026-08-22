"use client";

import { useState, useTransition } from "react";
import type { FoodItem } from "@prisma/client";
import { Button, Card, Pill } from "@/components/ui";
import { IconCheck } from "@/components/icons";
import { MEAL_TYPE_LABELS } from "@/lib/labels";
import { toggleMealAction } from "./actions";

type MealEntry = {
  id: string;
  type: string;
  time: string;
  notes: string | null;
  foodItems: FoodItem[];
  completed: boolean;
};

export function MealList({ meals }: { meals: MealEntry[] }) {
  return (
    <div className="space-y-3">
      {meals.map((meal) => (
        <MealCard key={meal.id} meal={meal} />
      ))}
    </div>
  );
}

function MealCard({ meal }: { meal: MealEntry }) {
  const [completed, setCompleted] = useState(meal.completed);
  const [isPending, startTransition] = useTransition();

  const mainItems = meal.foodItems.filter((f) => !f.isAlternative);
  const altItems = meal.foodItems.filter((f) => f.isAlternative);

  function toggle() {
    const next = !completed;
    setCompleted(next);
    startTransition(async () => {
      await toggleMealAction(meal.id, next);
    });
  }

  return (
    <Card className={completed ? "border-sage/30" : undefined}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-display text-xl text-bone">{MEAL_TYPE_LABELS[meal.type] ?? meal.type}</p>
            {completed && <Pill tone="sage">Concluída</Pill>}
          </div>
          <p className="text-xs text-bone-muted mt-1">Às {meal.time}</p>
        </div>
      </div>

      <ul className="mt-4 space-y-1.5">
        {mainItems.map((item) => (
          <li key={item.id} className="flex items-baseline justify-between text-sm">
            <span className="text-bone">{item.name}</span>
            {item.quantity && <span className="text-bone-faint">{item.quantity}</span>}
          </li>
        ))}
      </ul>

      {altItems.length > 0 && (
        <div className="mt-3 pt-3 border-t border-hairline-soft">
          <p className="text-xs text-bone-faint mb-1.5">Alternativas</p>
          <ul className="space-y-1">
            {altItems.map((item) => (
              <li key={item.id} className="flex items-baseline justify-between text-sm">
                <span className="text-bone-muted">{item.name}</span>
                {item.quantity && <span className="text-bone-faint">{item.quantity}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {meal.notes && <p className="text-xs text-bone-faint mt-3">{meal.notes}</p>}

      <div className="mt-4">
        <Button size="sm" variant={completed ? "secondary" : "primary"} onClick={toggle} disabled={isPending}>
          {completed ? (
            "Desfazer"
          ) : (
            <>
              <IconCheck className="h-3.5 w-3.5" /> Concluída
            </>
          )}
        </Button>
      </div>
    </Card>
  );
}
