"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateResetToken, PASSWORD_RESET_EXPIRY_MS } from "@/lib/tokens";
import { sendPasswordResetEmail } from "@/lib/email";

export type ForgotPasswordState = { message?: string; devResetUrl?: string };

const schema = z.string().trim().toLowerCase().email();

export async function requestPasswordResetAction(
  _prev: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const parsed = schema.safeParse(formData.get("email"));
  const genericMessage = "Se este e-mail estiver cadastrado, você receberá um link para redefinir sua senha.";

  if (!parsed.success) {
    return { message: genericMessage };
  }
  const email = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Resposta genérica proposital: não revelamos se o e-mail existe ou não.
    return { message: genericMessage };
  }

  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });

  const { token, tokenHash } = generateResetToken();
  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + PASSWORD_RESET_EXPIRY_MS),
    },
  });

  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const resetUrl = `${baseUrl}/reset-password?token=${token}`;

  await sendPasswordResetEmail(email, resetUrl);

  const isDev = process.env.NODE_ENV !== "production";
  return { message: genericMessage, devResetUrl: isDev ? resetUrl : undefined };
}
