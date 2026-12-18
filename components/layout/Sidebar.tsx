import { User } from "lucide-react";
import Link from "next/link";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Nav } from "@/components/layout/Nav";
import { requireUser } from "@/lib/auth";

const roleNames = { admin: "Admin", pramukh: "Pramukh", member: "Member" };

export async function Sidebar() {
  const user = await requireUser();

  return (
    <>
      <div className="flex items-center justify-between gap-3 px-4 py-3 lg:block lg:px-6 lg:py-6">
        <div className="min-w-0">
          <p className="truncate font-semibold">
            {user.role === "admin" ? "Admin panel" : user.societyName}
          </p>
          <p className="truncate text-sm text-muted">
            {user.name}, {roleNames[user.role]}
            {user.hasFlat && ` (${user.flat})`}
          </p>
          {user.role === "admin" && user.societyName && (
            <p className="mt-1 truncate rounded-md bg-brand-soft px-2 py-0.5 text-sm text-brand-dark">
              Viewing {user.societyName}
            </p>
          )}
        </div>
        <Link
          href="/profile"
          aria-label="My profile"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-dark lg:hidden"
        >
          <User size={20} aria-hidden />
        </Link>
      </div>
      <Nav
        isManager={user.isManager}
        isAdmin={user.role === "admin"}
        hasSociety={Boolean(user.societyId)}
      />
      <div className="mt-auto hidden p-3 lg:block">
        <LogoutButton />
      </div>
    </>
  );
}
