/**
 * Camada de envio de e-mail. Ainda não há provedor configurado (Resend, SMTP, SES...).
 * Nesta V1, o link é registrado no console do servidor para permitir testar o fluxo
 * de recuperação de senha ponta a ponta. Quando houver um provedor, troque apenas o
 * corpo desta função — o restante do fluxo (token, expiração, tela) não muda.
 */
export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  console.log(`[email:dev] Redefinição de senha para ${to} → ${resetUrl}`);
}
