"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <AuthShell
      title="Bem-vindo de volta"
      subtitle="Entre para continuar sua rotina de hoje."
      footer={
        <>
          Ainda não tem uma conta?{" "}
          <Link href="/register" className="text-brass hover:underline">
            Criar conta
          </Link>
        </>
      }
    >
      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-xs font-medium text-bone-muted mb-2">
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-xl border border-hairline bg-surface px-4 py-3 text-bone placeholder:text-bone-faint focus:outline-none focus:border-brass/60 transition-colors"
            placeholder="voce@email.com"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="password" className="block text-xs font-medium text-bone-muted">
              Senha
            </label>
            <Link href="/forgot-password" className="text-xs text-brass hover:underline">
              Esqueci minha senha
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="w-full rounded-xl border border-hairline bg-surface px-4 py-3 text-bone placeholder:text-bone-faint focus:outline-none focus:border-brass/60 transition-colors"
            placeholder="••••••••"
          />
        </div>

        {state.error && (
          <p className="text-sm text-terracotta bg-terracotta-tint border border-terracotta/25 rounded-lg px-3 py-2">
            {state.error}
          </p>
        )}

        <Button type="submit" disabled={pending} className="w-full mt-2">
          {pending ? "Entrando…" : "Entrar"}
        </Button>
      </form>
    </AuthShell>
  );
}
