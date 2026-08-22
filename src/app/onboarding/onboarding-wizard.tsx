"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui";
import { completeOnboardingAction } from "./actions";
import { Chip, Field, inputClass, OptionCard, StepDots, StepHeader } from "./components";

type FormState = {
  age: string;
  sex: "" | "MASCULINO" | "FEMININO" | "OUTRO";
  heightCm: string;
  weightKg: string;
  goalType: "" | "EMAGRECER" | "GANHAR_MASSA" | "MANTER" | "MELHORAR_CONDICIONAMENTO";
  targetWeightKg: string;
  activityLevel: "" | "SEDENTARIO" | "LEVE" | "MODERADO" | "ATIVO" | "MUITO_ATIVO";
  trainingDaysPerWeek: number;
  trainingLocation: "" | "CASA" | "ACADEMIA" | "AMBOS";
  sessionDurationMin: number;
  trainingTimesNote: string;
  mealTimesNote: string;
  dietaryPreferencesChips: string[];
  dietaryPreferencesOther: string;
  dietaryRestrictions: string;
  difficultiesChips: string[];
  difficultiesOther: string;
};

const initialState: FormState = {
  age: "",
  sex: "",
  heightCm: "",
  weightKg: "",
  goalType: "",
  targetWeightKg: "",
  activityLevel: "",
  trainingDaysPerWeek: 3,
  trainingLocation: "",
  sessionDurationMin: 30,
  trainingTimesNote: "",
  mealTimesNote: "",
  dietaryPreferencesChips: [],
  dietaryPreferencesOther: "",
  dietaryRestrictions: "",
  difficultiesChips: [],
  difficultiesOther: "",
};

const GOALS = [
  { value: "EMAGRECER", label: "Emagrecer", description: "Reduzir peso e gordura corporal" },
  { value: "GANHAR_MASSA", label: "Ganhar massa", description: "Aumentar massa muscular" },
  { value: "MANTER", label: "Manter o peso", description: "Estabilizar composição corporal" },
  { value: "MELHORAR_CONDICIONAMENTO", label: "Melhorar condicionamento", description: "Mais disposição e resistência" },
] as const;

const ACTIVITY_LEVELS = [
  { value: "SEDENTARIO", label: "Sedentário", description: "Pouco ou nenhum movimento no dia a dia" },
  { value: "LEVE", label: "Leve", description: "Caminhadas e movimento ocasional" },
  { value: "MODERADO", label: "Moderado", description: "Atividade física algumas vezes por semana" },
  { value: "ATIVO", label: "Ativo", description: "Rotina fisicamente ativa" },
  { value: "MUITO_ATIVO", label: "Muito ativo", description: "Treinos frequentes e intensos" },
] as const;

const LOCATIONS = [
  { value: "CASA", label: "Em casa", description: "Sem equipamentos ou com o básico" },
  { value: "ACADEMIA", label: "Na academia", description: "Com acesso a aparelhos e pesos" },
  { value: "AMBOS", label: "Ambos", description: "Alternando casa e academia" },
] as const;

const DIET_CHIPS = ["Sem restrições", "Vegetariano", "Vegano", "Low carb", "Flexível"];
const DIFFICULTY_CHIPS = [
  "Falta de tempo",
  "Motivação",
  "Ansiedade ao comer",
  "Não sei cozinhar",
  "Rotina instável",
  "Dores ou lesões",
];

const STEPS = ["Sobre você", "Objetivo", "Treino", "Alimentação", "Dificuldades", "Revisão"];

export function OnboardingWizard() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(initialState);
  const [preparing, setPreparing] = useState(false);
  const [isPending, startTransition] = useTransition();

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleChip(key: "dietaryPreferencesChips" | "difficultiesChips", value: string) {
    setForm((f) => ({
      ...f,
      [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value],
    }));
  }

  const canAdvance = (() => {
    switch (step) {
      case 0:
        return form.age && form.sex && form.heightCm && form.weightKg;
      case 1:
        return !!form.goalType;
      case 2:
        return form.activityLevel && form.trainingLocation;
      default:
        return true;
    }
  })();

  function submit() {
    setPreparing(true);
    const dietaryPreferences = [...form.dietaryPreferencesChips, form.dietaryPreferencesOther]
      .filter(Boolean)
      .join(", ");
    const difficulties = [...form.difficultiesChips, form.difficultiesOther].filter(Boolean).join(", ");

    startTransition(async () => {
      await completeOnboardingAction({
        age: Number(form.age),
        sex: form.sex as "MASCULINO" | "FEMININO" | "OUTRO",
        heightCm: Number(form.heightCm),
        weightKg: Number(form.weightKg),
        goalType: form.goalType as "EMAGRECER" | "GANHAR_MASSA" | "MANTER" | "MELHORAR_CONDICIONAMENTO",
        targetWeightKg: form.targetWeightKg ? Number(form.targetWeightKg) : undefined,
        activityLevel: form.activityLevel as "SEDENTARIO" | "LEVE" | "MODERADO" | "ATIVO" | "MUITO_ATIVO",
        trainingDaysPerWeek: form.trainingDaysPerWeek,
        trainingLocation: form.trainingLocation as "CASA" | "ACADEMIA" | "AMBOS",
        sessionDurationMin: form.sessionDurationMin,
        trainingTimesNote: form.trainingTimesNote || undefined,
        mealTimesNote: form.mealTimesNote || undefined,
        dietaryPreferences: dietaryPreferences || undefined,
        dietaryRestrictions: form.dietaryRestrictions || undefined,
        difficulties: difficulties || undefined,
      });
    });
  }

  if (preparing) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center px-6 text-center">
        <div className="h-10 w-10 rounded-full border-2 border-hairline border-t-brass animate-spin mb-6" />
        <p className="font-display italic text-2xl text-bone">Seu ambiente está sendo preparado.</p>
        <p className="text-bone-muted text-sm mt-2">Organizando treino, alimentação e hábitos para você.</p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="px-6 sm:px-10 py-6 flex items-center justify-between border-b border-hairline">
        <span className="font-display text-lg tracking-wide text-bone">
          Trinca<span className="text-brass italic">Fit</span>
        </span>
        <StepDots total={STEPS.length} current={step} />
      </header>

      <main className="flex-1 flex items-start sm:items-center justify-center px-6 py-10">
        <div className="w-full max-w-lg animate-fade-up" key={step}>
          {step === 0 && (
            <>
              <StepHeader eyebrow="Etapa 1" title="Sobre você" description="Só o essencial para personalizar seu ambiente." />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Idade">
                  <input type="number" min={12} max={100} className={inputClass} value={form.age} onChange={(e) => update("age", e.target.value)} placeholder="Ex.: 32" />
                </Field>
                <Field label="Altura (cm)">
                  <input type="number" min={100} max={250} className={inputClass} value={form.heightCm} onChange={(e) => update("heightCm", e.target.value)} placeholder="Ex.: 170" />
                </Field>
                <Field label="Peso atual (kg)">
                  <input type="number" min={30} max={300} step="0.1" className={inputClass} value={form.weightKg} onChange={(e) => update("weightKg", e.target.value)} placeholder="Ex.: 78.5" />
                </Field>
                <div>
                  <span className="block text-xs font-medium text-bone-muted mb-2">Sexo</span>
                  <div className="flex flex-wrap gap-2">
                    {(["MASCULINO", "FEMININO", "OUTRO"] as const).map((s) => (
                      <Chip key={s} label={s === "MASCULINO" ? "Masculino" : s === "FEMININO" ? "Feminino" : "Outro"} selected={form.sex === s} onClick={() => update("sex", s)} />
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <StepHeader eyebrow="Etapa 2" title="Qual é o seu objetivo?" description="Isso define como organizamos seu plano." />
              <div className="grid grid-cols-2 gap-3">
                {GOALS.map((g) => (
                  <OptionCard key={g.value} label={g.label} description={g.description} selected={form.goalType === g.value} onClick={() => update("goalType", g.value)} />
                ))}
              </div>
              {(form.goalType === "EMAGRECER" || form.goalType === "GANHAR_MASSA") && (
                <div className="mt-5">
                  <Field label="Peso-meta (kg) — opcional">
                    <input type="number" min={30} max={300} step="0.1" className={inputClass} value={form.targetWeightKg} onChange={(e) => update("targetWeightKg", e.target.value)} placeholder="Ex.: 70" />
                  </Field>
                </div>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <StepHeader eyebrow="Etapa 3" title="Sua rotina de treino" />
              <div className="space-y-5">
                <div>
                  <span className="block text-xs font-medium text-bone-muted mb-2">Nível atual de atividade</span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {ACTIVITY_LEVELS.map((a) => (
                      <OptionCard key={a.value} label={a.label} description={a.description} selected={form.activityLevel === a.value} onClick={() => update("activityLevel", a.value)} />
                    ))}
                  </div>
                </div>
                <div>
                  <span className="block text-xs font-medium text-bone-muted mb-2">Onde pretende treinar</span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {LOCATIONS.map((l) => (
                      <OptionCard key={l.value} label={l.label} description={l.description} selected={form.trainingLocation === l.value} onClick={() => update("trainingLocation", l.value)} />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-medium text-bone-muted mb-2">Dias por semana</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => update("trainingDaysPerWeek", d)}
                          className={`h-9 w-9 rounded-full text-sm border transition-all ${form.trainingDaysPerWeek === d ? "border-brass bg-brass-tint text-brass" : "border-hairline text-bone-muted hover:border-bone-faint"}`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-bone-muted mb-2">Tempo por treino</span>
                    <div className="flex flex-wrap gap-2">
                      {[15, 30, 45, 60].map((m) => (
                        <Chip key={m} label={`${m} min`} selected={form.sessionDurationMin === m} onClick={() => update("sessionDurationMin", m)} />
                      ))}
                    </div>
                  </div>
                </div>
                <Field label="Horários disponíveis para treinar — opcional">
                  <input type="text" className={inputClass} value={form.trainingTimesNote} onChange={(e) => update("trainingTimesNote", e.target.value)} placeholder="Ex.: manhãs cedo, ou após às 19h" />
                </Field>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <StepHeader eyebrow="Etapa 4" title="Sua alimentação" description="Ajuda a organizar a estrutura das refeições." />
              <div className="space-y-5">
                <div>
                  <span className="block text-xs font-medium text-bone-muted mb-2">Preferências alimentares</span>
                  <div className="flex flex-wrap gap-2">
                    {DIET_CHIPS.map((c) => (
                      <Chip key={c} label={c} selected={form.dietaryPreferencesChips.includes(c)} onClick={() => toggleChip("dietaryPreferencesChips", c)} />
                    ))}
                  </div>
                </div>
                <Field label="Restrições alimentares — opcional">
                  <input type="text" className={inputClass} value={form.dietaryRestrictions} onChange={(e) => update("dietaryRestrictions", e.target.value)} placeholder="Ex.: intolerância à lactose, alergia a amendoim" />
                </Field>
                <Field label="Horários habituais das refeições — opcional">
                  <input type="text" className={inputClass} value={form.mealTimesNote} onChange={(e) => update("mealTimesNote", e.target.value)} placeholder="Ex.: café às 7h, almoço ao meio-dia" />
                </Field>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <StepHeader eyebrow="Etapa 5" title="Principais dificuldades" description="Selecione o que mais te atrapalha hoje." />
              <div className="flex flex-wrap gap-2">
                {DIFFICULTY_CHIPS.map((c) => (
                  <Chip key={c} label={c} selected={form.difficultiesChips.includes(c)} onClick={() => toggleChip("difficultiesChips", c)} />
                ))}
              </div>
              <div className="mt-5">
                <Field label="Algo mais que queira contar? — opcional">
                  <input type="text" className={inputClass} value={form.difficultiesOther} onChange={(e) => update("difficultiesOther", e.target.value)} placeholder="Escreva livremente" />
                </Field>
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <StepHeader eyebrow="Etapa 6" title="Tudo pronto" description="Revise rapidamente antes de começar." />
              <div className="card p-5 space-y-3 text-sm">
                <SummaryRow label="Objetivo" value={GOALS.find((g) => g.value === form.goalType)?.label ?? "—"} />
                <SummaryRow label="Treino" value={`${LOCATIONS.find((l) => l.value === form.trainingLocation)?.label ?? "—"} · ${form.trainingDaysPerWeek}x/semana · ${form.sessionDurationMin} min`} />
                <SummaryRow label="Nível de atividade" value={ACTIVITY_LEVELS.find((a) => a.value === form.activityLevel)?.label ?? "—"} />
                <SummaryRow label="Peso atual → meta" value={`${form.weightKg || "—"} kg${form.targetWeightKg ? ` → ${form.targetWeightKg} kg` : ""}`} />
              </div>
              <p className="text-xs leading-relaxed text-bone-faint mt-5">
                Vamos montar um plano inicial de treino e alimentação com base nessas respostas. Ele é
                organizacional e pode — e deve — ser revisado por um profissional de saúde habilitado.
              </p>
            </>
          )}
        </div>
      </main>

      <footer className="px-6 sm:px-10 py-6 border-t border-hairline flex items-center justify-between">
        <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          Voltar
        </Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={() => setStep((s) => s + 1)} disabled={!canAdvance}>
            Continuar
          </Button>
        ) : (
          <Button onClick={submit} disabled={isPending}>
            {isPending ? "Preparando…" : "Preparar meu ambiente"}
          </Button>
        )}
      </footer>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-bone-muted">{label}</span>
      <span className="text-bone font-medium">{value}</span>
    </div>
  );
}
