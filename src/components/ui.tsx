import Link from "next/link";
import { ButtonHTMLAttributes, ReactNode } from "react";
import clsx from "clsx";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "md" | "sm" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary:
    "bg-brass text-ink hover:bg-[#dab662] active:scale-[0.98] shadow-[0_1px_0_rgba(255,255,255,0.15)_inset]",
  secondary:
    "bg-transparent text-bone border border-hairline hover:border-brass/60 hover:text-brass active:scale-[0.98]",
  ghost: "bg-transparent text-bone-muted hover:text-bone hover:bg-surface-raised",
  danger: "bg-terracotta-tint text-terracotta border border-terracotta/30 hover:bg-terracotta/10",
};

const sizes: Record<Size, string> = {
  sm: "text-sm px-4 py-2",
  md: "text-sm px-5 py-3",
  lg: "text-base px-7 py-4",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return clsx(base, variants[variant], sizes[size], className);
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return <button className={buttonClasses(variant, size, className)} {...props} />;
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={buttonClasses(variant, size, className)}>
      {children}
    </Link>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx("card p-6", className)}>{children}</div>;
}

export function Pill({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "brass" | "sage" | "terracotta";
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "bg-surface-raised text-bone-muted border-hairline",
    brass: "bg-brass-tint text-brass border-brass/25",
    sage: "bg-sage-tint text-sage border-sage/25",
    terracotta: "bg-terracotta-tint text-terracotta border-terracotta/25",
  };
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function ProgressBar({
  value,
  max,
  tone = "brass",
  className,
}: {
  value: number;
  max: number;
  tone?: "brass" | "sage";
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className={clsx("h-1.5 w-full rounded-full bg-surface-raised overflow-hidden", className)}>
      <div
        className={clsx("h-full rounded-full transition-all duration-700 ease-out", tone === "brass" ? "bg-brass" : "bg-sage")}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function ProfessionalNotice({ className }: { className?: string }) {
  return (
    <p className={clsx("text-xs leading-relaxed text-bone-faint", className)}>
      As informações de treino e alimentação são organizacionais e não substituem orientação de um
      profissional de saúde habilitado. Ajuste seu plano com acompanhamento profissional sempre que
      necessário.
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass mb-1.5">{eyebrow}</p>
        )}
        <h2 className="font-display text-2xl md:text-3xl text-bone">{title}</h2>
      </div>
      {action}
    </div>
  );
}
