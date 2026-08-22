"use client";

import { useMemo, useState } from "react";
import type { Exercise } from "@prisma/client";
import { EQUIPMENT_LABELS, LEVEL_LABELS, LOCATION_LABELS, MUSCLE_GROUP_LABELS } from "@/lib/labels";
import { IconChevronRight, IconSearch } from "@/components/icons";
import { Pill, ProfessionalNotice } from "@/components/ui";

const selectClass =
  "rounded-full border border-hairline bg-surface px-3.5 py-2 text-xs text-bone-muted focus:outline-none focus:border-brass/60";

export function ExerciseLibrary({ exercises }: { exercises: Exercise[] }) {
  const [search, setSearch] = useState("");
  const [muscleGroup, setMuscleGroup] = useState("");
  const [level, setLevel] = useState("");
  const [location, setLocation] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return exercises.filter((e) => {
      if (search && !e.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (muscleGroup && e.muscleGroup !== muscleGroup) return false;
      if (level && e.level !== level) return false;
      if (location && e.location !== "AMBOS" && e.location !== location) return false;
      return true;
    });
  }, [exercises, search, muscleGroup, level, location]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-2.5 mb-6">
        <div className="relative flex-1">
          <IconSearch className="h-4 w-4 text-bone-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar exercício"
            className="w-full rounded-full border border-hairline bg-surface pl-10 pr-4 py-2.5 text-sm text-bone placeholder:text-bone-faint focus:outline-none focus:border-brass/60"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          <select value={muscleGroup} onChange={(e) => setMuscleGroup(e.target.value)} className={selectClass}>
            <option value="">Grupo muscular</option>
            {Object.entries(MUSCLE_GROUP_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <select value={level} onChange={(e) => setLevel(e.target.value)} className={selectClass}>
            <option value="">Nível</option>
            {Object.entries(LEVEL_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <select value={location} onChange={(e) => setLocation(e.target.value)} className={selectClass}>
            <option value="">Local</option>
            <option value="CASA">Casa</option>
            <option value="ACADEMIA">Academia</option>
          </select>
        </div>
      </div>

      <div className="space-y-2.5">
        {filtered.map((ex) => {
          const open = openId === ex.id;
          return (
            <div key={ex.id} className="card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : ex.id)}
                className="w-full flex items-center gap-4 px-5 py-4 text-left"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-bone font-medium">{ex.name}</p>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    <Pill tone="brass">{MUSCLE_GROUP_LABELS[ex.muscleGroup]}</Pill>
                    <Pill>{EQUIPMENT_LABELS[ex.equipment]}</Pill>
                    <Pill>{LEVEL_LABELS[ex.level]}</Pill>
                  </div>
                </div>
                <IconChevronRight className={`h-4 w-4 text-bone-faint transition-transform shrink-0 ${open ? "rotate-90" : ""}`} />
              </button>
              {open && (
                <div className="px-5 pb-5 border-t border-hairline pt-4 space-y-3">
                  <p className="text-sm text-bone-muted leading-relaxed">{ex.instructions}</p>
                  {ex.cautions && <p className="text-xs text-terracotta/90">{ex.cautions}</p>}
                  <p className="text-xs text-bone-faint">
                    Músculos trabalhados: <span className="text-bone-muted">{ex.musclesWorked}</span>
                  </p>
                  <p className="text-xs text-bone-faint">Local: {LOCATION_LABELS[ex.location]}</p>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && <p className="text-sm text-bone-muted py-6 text-center">Nenhum exercício encontrado.</p>}
      </div>

      <ProfessionalNotice className="mt-6" />
    </div>
  );
}
