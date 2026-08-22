import { randomBytes, createHash } from "crypto";

export function generateResetToken() {
  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  return { token, tokenHash };
}

export function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export const PASSWORD_RESET_EXPIRY_MS = 60 * 60 * 1000; // 1 hora
