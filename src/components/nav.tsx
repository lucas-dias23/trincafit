"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { IconBook, IconChart, IconChecklist, IconDumbbell, IconHome, IconLogout, IconMeal, IconUser } from "@/components/icons";
import { logoutAction } from "@/app/(app)/actions";

const BOTTOM_ITEMS = [
  { href: "/dashboard", label: "Início", icon: IconHome },
  { href: "/treino", label: "Treino", icon: IconDumbbell },
  { href: "/alimentacao", label: "Alimentação", icon: IconMeal },
  { href: "/progresso", label: "Progresso", icon: IconChart },
  { href: "/perfil", label: "Perfil", icon: IconUser },
];

const SIDEBAR_ITEMS = [
  { href: "/dashboard", label: "Início", icon: IconHome },
  { href: "/treino", label: "Meu treino", icon: IconDumbbell },
  { href: "/exercicios", label: "Exercícios", icon: IconBook },
  { href: "/alimentacao", label: "Alimentação", icon: IconMeal },
  { href: "/habitos", label: "Hábitos", icon: IconChecklist },
  { href: "/progresso", label: "Progresso", icon: IconChart },
  { href: "/perfil", label: "Perfil", icon: IconUser },
];

function isActive(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === href : pathname.startsWith(href);
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-hairline bg-ink-soft/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-5">
        {BOTTOM_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex flex-col items-center gap-1 py-3 text-[11px] font-medium transition-colors",
                active ? "text-brass" : "text-bone-faint",
              )}
            >
              <item.icon className="h-5 w-5" strokeWidth={active ? 1.9 : 1.5} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function Sidebar({ name, email }: { name: string; email: string }) {
  const pathname = usePathname();
  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col border-r border-hairline bg-ink-soft px-5 py-7">
      <Link href="/dashboard" className="font-display text-xl tracking-wide text-bone px-2 mb-10 block">
        Trinca<span className="text-brass italic">Fit</span>
      </Link>

      <nav className="flex-1 space-y-1">
        {SIDEBAR_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-brass-tint text-brass" : "text-bone-muted hover:bg-surface-raised hover:text-bone",
              )}
            >
              <item.icon className="h-5 w-5" strokeWidth={active ? 1.9 : 1.5} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-hairline pt-4 mt-4">
        <div className="px-2 mb-3">
          <p className="text-sm text-bone truncate">{name}</p>
          <p className="text-xs text-bone-faint truncate">{email}</p>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-bone-muted hover:bg-surface-raised hover:text-terracotta transition-colors"
          >
            <IconLogout className="h-5 w-5" />
            Sair
          </button>
        </form>
      </div>
    </aside>
  );
}
