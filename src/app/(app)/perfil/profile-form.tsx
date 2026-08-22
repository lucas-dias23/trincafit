"use client";

import { useActionState } from "react";
import type { Goal, Profile, User } from "@prisma/client";
import { Button } from "@/components/ui";
import { ACTIVITY_LEVEL_LABELS, GOAL_TYPE_LABELS, LOCATION_LABELS, SEX_LABELS } from "@/lib/labels";
import { updateProfileAction, type ProfileFormState } from "./actions";

const inputClass =
  "w-full rounded-xl border border-hairline bg-surface px-4 py-2.5 text-sm text-bone placeholder:text-bone-faint focus:outline-none focus:border-brass/60 transition-colors";

const initialState: ProfileFormState = {};

export function ProfileForm({ user, profile, goal }: { user: User; profile: Profile; goal: Goal | null }) {
  const [state, formAction, pending] = useActionState(updateProfileAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-xs text-bone-muted mb-1.5">Nome</label>
          <input name="name" defaultValue={user.name} required className={inputClass} />
        </div>
        <div>
          <label className="block text-xs text-bone-muted mb-1.5">Idade</label>
          <input name="age" type="number" defaultValue={profile.age ?? ""} required className={inputClass} />
        </div>
        <div>
          <label className="block text-xs text-bone-muted mb-1.5">Sexo</label>
          <select name="sex" defaultValue={profile.sex ?? ""} required className={inputClass}>
            {Object.entries(SEX_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-bone-muted mb-1.5">Altura (cm)</label>
          <input name="heightCm" type="number" defaultValue={profile.heightCm ?? ""} required className={inputClass} />
        </div>
        <div>
          <label className="block text-xs text-bone-muted mb-1.5">Nível de atividade</label>
          <select name="activityLevel" defaultValue={profile.activityLevel ?? ""} required className={inputClass}>
            {Object.entries(ACTIVITY_LEVEL_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-bone-muted mb-1.5">Onde treina</label>
          <select name="trainingLocation" defaultValue={profile.trainingLocation ?? ""} required className={inputClass}>
            {Object.entries(LOCATION_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-bone-muted mb-1.5">Dias de treino/semana</label>
          <input name="trainingDaysPerWeek" type="number" min={1} max={7} defaultValue={profile.trainingDaysPerWeek ?? 3} required className={inputClass} />
        </div>
        <div>
          <label className="block text-xs text-bone-muted mb-1.5">Objetivo</label>
          <select name="goalType" defaultValue={goal?.type ?? "MANTER"} required className={inputClass}>
            {Object.entries(GOAL_TYPE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-bone-muted mb-1.5">Peso-meta (kg)</label>
          <input name="targetWeightKg" type="number" step="0.1" defaultValue={goal?.targetWeightKg ?? ""} className={inputClass} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs text-bone-muted mb-1.5">Preferências alimentares</label>
          <input name="dietaryPreferences" defaultValue={profile.dietaryPreferences ?? ""} className={inputClass} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs text-bone-muted mb-1.5">Restrições alimentares</label>
          <input name="dietaryRestrictions" defaultValue={profile.dietaryRestrictions ?? ""} className={inputClass} />
        </div>
      </div>

      {state.error && <p className="text-sm text-terracotta">{state.error}</p>}
      {state.success && !state.planMismatch && <p className="text-sm text-sage">Alterações salvas.</p>}
      {state.success && state.planMismatch && (
        <p className="text-sm text-brass bg-brass-tint border border-brass/25 rounded-lg px-3 py-2">
          Alterações salvas. Ainda não temos uma divisão de treino configurada para essa frequência —
          seu plano de treino atual foi mantido por enquanto.
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? "Salvando…" : "Salvar alterações"}
      </Button>
    </form>
  );
}
