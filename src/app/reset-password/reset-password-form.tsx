"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { Button, LinkButton } from "@/components/ui";
import { resetPasswordAction, type ResetPasswordState } from "./actions";

const initialState: ResetPasswordState = {};

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, initialState);

  if (!token) {
    return (
      <AuthShell
        title="Link inválido"
        subtitle="Este link de redefinição está incompleto ou expirou."
        footer={
          <Link href="/forgot-password" className="text-brass hover:underline">
            Solicitar novo link
          </Link>
        }
      >
        <p className="text-sm text-terracotta bg-terracotta-tint border border-terracotta/25 rounded-lg px-3 py-2.5">
          Não encontramos um token válido nesta URL.
        </p>
      </AuthShell>
    );
  }

  if (state.success) {
    return (
      <AuthShell
        title="Senha redefinida"
        subtitle="Sua senha foi atualizada com sucesso."
        footer={null}
      >
        <LinkButton href="/login" className="w-full">
          Ir para o login
        </LinkButton>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Criar nova senha"
      subtitle="Escolha uma nova senha para sua conta."
      footer={
        <Link href="/login" className="text-brass hover:underline">
          ← Voltar para o login
        </Link>
      }
    >
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="token" value={token} />
        <div>
          <label htmlFor="password" className="block text-xs font-medium text-bone-muted mb-2">
            Nova senha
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
        <div>
          <label htmlFor="confirmPassword" className="block text-xs font-medium text-bone-muted mb-2">
            Confirmar nova senha
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="w-full rounded-xl border border-hairline bg-surface px-4 py-3 text-bone placeholder:text-bone-faint focus:outline-none focus:border-brass/60 transition-colors"
            placeholder="Repita a senha"
          />
        </div>

        {state.error && (
          <p className="text-sm text-terracotta bg-terracotta-tint border border-terracotta/25 rounded-lg px-3 py-2">
            {state.error}
          </p>
        )}

        <Button type="submit" disabled={pending} className="w-full mt-2">
          {pending ? "Salvando…" : "Redefinir senha"}
        </Button>
      </form>
    </AuthShell>
  );
}
