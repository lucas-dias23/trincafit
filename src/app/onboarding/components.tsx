"use client";

import { ReactNode } from "react";
import clsx from "clsx";

export function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={clsx(
            "h-1 rounded-full transition-all duration-300",
            i === current ? "w-8 bg-brass" : i < current ? "w-4 bg-brass/40" : "w-4 bg-surface-raised",
          )}
        />
      ))}
    </div>
  );
}

export function StepHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <div className="mb-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass mb-2">{eyebrow}</p>
      <h1 className="font-display text-3xl text-bone mb-2">{title}</h1>
      {description && <p className="text-bone-muted text-sm">{description}</p>}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-bone-muted mb-2">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-hairline bg-surface px-4 py-3 text-bone placeholder:text-bone-faint focus:outline-none focus:border-brass/60 transition-colors";

export function OptionCard({
  label,
  description,
  selected,
  onClick,
}: {
  label: string;
  description?: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "text-left rounded-2xl border px-4 py-3.5 transition-all duration-200",
        selected
          ? "border-brass bg-brass-tint text-bone"
          : "border-hairline bg-surface text-bone-muted hover:border-bone-faint hover:text-bone",
      )}
    >
      <span className="block text-sm font-semibold">{label}</span>
      {description && <span className="block text-xs mt-0.5 opacity-80">{description}</span>}
    </button>
  );
}

export function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "rounded-full border px-4 py-2 text-sm transition-all duration-200",
        selected
          ? "border-brass bg-brass-tint text-brass"
          : "border-hairline bg-surface text-bone-muted hover:border-bone-faint hover:text-bone",
      )}
    >
      {label}
    </button>
  );
}
