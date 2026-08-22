import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Sidebar, BottomNav } from "@/components/nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const profile = await prisma.profile.findUnique({ where: { userId: session.user.id } });
  if (!profile?.onboardingCompletedAt) {
    redirect("/onboarding");
  }

  return (
    <div className="min-h-dvh">
      <Sidebar name={session.user.name ?? ""} email={session.user.email ?? ""} />
      <div className="lg:pl-64">
        <main className="min-h-dvh pb-24 lg:pb-10">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
