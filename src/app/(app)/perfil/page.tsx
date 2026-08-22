import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, SectionHeading } from "@/components/ui";
import { ProfileForm } from "./profile-form";
import { LogoutButton } from "./logout-button";

export default async function PerfilPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const [user, profile, goal] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.profile.findUnique({ where: { userId } }),
    prisma.goal.findFirst({ where: { userId, active: true } }),
  ]);

  if (!user || !profile) redirect("/onboarding");

  return (
    <div className="px-6 sm:px-10 py-8 lg:py-10 max-w-2xl mx-auto space-y-6 animate-fade-up">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass mb-1.5">Perfil</p>
        <h1 className="font-display text-3xl text-bone">{user.name}</h1>
        <p className="text-bone-muted mt-1 text-sm">{user.email}</p>
      </div>

      <Card>
        <SectionHeading title="Dados pessoais e objetivo" />
        <div className="mt-5">
          <ProfileForm user={user} profile={profile} goal={goal} />
        </div>
      </Card>

      <Card>
        <SectionHeading title="Privacidade e segurança" />
        <p className="text-sm text-bone-muted mt-3 leading-relaxed">
          Seus dados pessoais e de saúde são privados e visíveis apenas para você. O TrincaFit é uma
          ferramenta de organização e acompanhamento — não substitui diagnóstico, prescrição ou
          orientação de profissionais de saúde habilitados.
        </p>
      </Card>

      <LogoutButton />
    </div>
  );
}
