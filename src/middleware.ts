import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

// Usa só a config leve (sem Prisma/bcrypt) para o bundle do middleware
// caber no limite de tamanho de Edge Function da Vercel.
const { auth } = NextAuth(authConfig);

// Redireciona para /dashboard se o usuário já estiver autenticado.
const AUTH_ONLY_ROUTES = ["/login", "/register"];

// Sempre acessíveis, autenticado ou não (ex.: um link de redefinição de senha
// pode ser aberto com uma sessão antiga ainda válida no navegador).
const ALWAYS_PUBLIC_ROUTES = ["/forgot-password", "/reset-password"];

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const { pathname } = req.nextUrl;

  if (pathname === "/") {
    return NextResponse.redirect(new URL(isLoggedIn ? "/dashboard" : "/login", req.url));
  }

  if (ALWAYS_PUBLIC_ROUTES.includes(pathname)) {
    return;
  }

  const isAuthOnlyRoute = AUTH_ONLY_ROUTES.includes(pathname);

  if (!isLoggedIn && !isAuthOnlyRoute) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (isLoggedIn && isAuthOnlyRoute) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.svg$).*)"],
};
