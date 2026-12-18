"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { request } from "@/lib/client/request";

export function LogoutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function signOut() {
    startTransition(async () => {
      await request({ method: "POST", url: "/api/auth/logout" });
      router.replace("/login");
      router.refresh();
    });
  }

  return (
    <Button
      variant="dangerGhost"
      size="sm"
      disabled={pending}
      onClick={signOut}
    >
      <LogOut size={18} aria-hidden />
      Sign out
    </Button>
  );
}
