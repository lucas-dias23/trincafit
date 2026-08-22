"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui";
import { addMeasurementAction } from "./actions";

const FIELDS: { key: "weightKg" | "waistCm" | "abdomenCm" | "hipCm" | "armCm" | "thighCm"; label: string }[] = [
  { key: "weightKg", label: "Peso (kg)" },
  { key: "waistCm", label: "Cintura (cm)" },
  { key: "abdomenCm", label: "Abdômen (cm)" },
  { key: "hipCm", label: "Quadril (cm)" },
  { key: "armCm", label: "Braço (cm)" },
  { key: "thighCm", label: "Coxa (cm)" },
];

export function MeasurementForm() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  function submit() {
    const payload: Record<string, number> = {};
    for (const f of FIELDS) {
      const raw = values[f.key];
      if (raw) payload[f.key] = Number(raw);
    }
    if (Object.keys(payload).length === 0) return;

    startTransition(async () => {
      await addMeasurementAction(payload);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  }

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label className="block text-xs text-bone-muted mb-1.5">{f.label}</label>
            <input
              type="number"
              step="0.1"
              value={values[f.key] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-bone focus:outline-none focus:border-brass/60"
            />
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3 mt-5">
        <Button size="sm" onClick={submit} disabled={isPending}>
          {isPending ? "Salvando…" : "Salvar registro"}
        </Button>
        {saved && <span className="text-xs text-sage">Registrado.</span>}
      </div>
    </div>
  );
}
