"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui";
import { registerAction, type RegisterState } from "./actions";

const initialState: RegisterState = {};

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(registerAction, initialState);

  return (
    <AuthShell
      title="Criar sua conta"
      subtitle="Leva menos de um minuto. Depois vamos montar seu plano."
      footer={
        <>
          Já tem uma conta?{" "}
          <Link href="/login" className="text-brass hover:underline">
            Entrar
          </Link>
        </>
      }
    >
      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-xs font-medium text-bone-muted mb-2">
            Nome
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            className="w-full rounded-xl border border-hairline bg-surface px-4 py-3 text-bone placeholder:text-bone-faint focus:outline-none focus:border-brass/60 transition-colors"
            placeholder="Como podemos te chamar"
          />
        </div>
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
          <label htmlFor="password" className="block text-xs font-medium text-bone-muted mb-2">
            Senha
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="w-full rounded-xl border border-hairline bg-surface px-4 py-3 text-bone placeholder:text-bone-faint focus:outline-none focus:border-brass/60 transition-colors"
            placeholder="Mínimo de 8 caracteres"
          />
        </div>

        {state.error && (
          <p className="text-sm text-terracotta bg-terracotta-tint border border-terracotta/25 rounded-lg px-3 py-2">
            {state.error}
          </p>
        )}

        <Button type="submit" disabled={pending} className="w-full mt-2">
          {pending ? "Criando conta…" : "Criar conta"}
        </Button>

        <p className="text-[11px] leading-relaxed text-bone-faint pt-1">
          Ao continuar, você concorda que o TrincaFit é uma ferramenta de organização e
          acompanhamento, e não substitui diagnóstico, prescrição ou orientação de profissionais de
          saúde habilitados.
        </p>
      </form>
    </AuthShell>
  );
}
