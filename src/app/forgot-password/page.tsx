"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui";
import { requestPasswordResetAction, type ForgotPasswordState } from "./actions";

const initialState: ForgotPasswordState = {};

export default function ForgotPasswordPage() {
  const [state, formAction, pending] = useActionState(requestPasswordResetAction, initialState);

  return (
    <AuthShell
      title="Esqueci minha senha"
      subtitle="Informe seu e-mail e enviaremos um link para você redefinir sua senha."
      footer={
        <Link href="/login" className="text-brass hover:underline">
          ← Voltar para o login
        </Link>
      }
    >
      {state.message ? (
        <div className="space-y-4">
          <p className="text-sm text-sage bg-sage-tint border border-sage/25 rounded-lg px-3 py-2.5">
            {state.message}
          </p>
          {state.devResetUrl && (
            <div className="rounded-lg border border-hairline bg-surface px-3 py-2.5">
              <p className="text-[11px] text-bone-faint mb-1.5">
                Modo desenvolvimento — nenhum provedor de e-mail está configurado ainda. Use o link
                abaixo para testar:
              </p>
              <a href={state.devResetUrl} className="text-xs text-brass break-all hover:underline">
                {state.devResetUrl}
              </a>
            </div>
          )}
        </div>
      ) : (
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
          <Button type="submit" disabled={pending} className="w-full mt-2">
            {pending ? "Enviando…" : "Enviar link de redefinição"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
