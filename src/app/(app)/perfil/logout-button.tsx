import { logoutAction } from "@/app/(app)/actions";
import { Button } from "@/components/ui";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <Button type="submit" variant="secondary" className="w-full">
        Sair
      </Button>
    </form>
  );
}
