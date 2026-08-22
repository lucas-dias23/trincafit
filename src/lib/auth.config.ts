import type { NextAuthConfig } from "next-auth";

/**
 * Configuração "leve" do NextAuth: sem Prisma nem bcrypt, para poder rodar
 * no Edge Runtime do middleware sem estourar o limite de tamanho da Vercel.
 * O provider Credentials completo (com acesso ao banco) só existe em
 * src/lib/auth.ts, usado nas rotas/actions que rodam em Node.js.
 */
export const authConfig = {
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 }, // 30 dias
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
