import { ReactNode } from "react";
import Link from "next/link";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="min-h-dvh grid lg:grid-cols-[1.1fr_1fr]">
      <div className="hidden lg:flex relative flex-col justify-between overflow-hidden bg-ink-soft px-16 py-14 border-r border-hairline">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 20% 15%, rgba(201,164,78,0.16), transparent), radial-gradient(ellipse 50% 40% at 85% 90%, rgba(126,160,131,0.10), transparent)",
          }}
        />
        <Link href="/login" className="relative font-display text-2xl tracking-wide text-bone">
          Trinca<span className="text-brass italic">Fit</span>
        </Link>
        <div className="relative max-w-md">
          <p className="font-display italic text-4xl leading-[1.15] text-bone">
            "Você não precisa descobrir todos os dias o que fazer."
          </p>
          <p className="mt-6 text-bone-muted leading-relaxed">
            Seu sistema organiza treino, alimentação, hábitos e evolução em um único ambiente —
            claro, particular e feito para ser executado, dia após dia.
          </p>
        </div>
        <p className="relative text-xs text-bone-faint">
          Ferramenta de organização e acompanhamento. Não substitui orientação médica ou nutricional
          profissional.
        </p>
      </div>

      <div className="flex items-center justify-center px-6 py-14 sm:px-10">
        <div className="w-full max-w-sm animate-fade-up">
          <Link href="/login" className="lg:hidden font-display text-xl tracking-wide text-bone mb-10 inline-block">
            Trinca<span className="text-brass italic">Fit</span>
          </Link>
          <h1 className="font-display text-3xl text-bone mb-2">{title}</h1>
          <p className="text-bone-muted text-sm mb-8">{subtitle}</p>
          {children}
          <div className="mt-8 text-sm text-bone-muted">{footer}</div>
        </div>
      </div>
    </div>
  );
}
