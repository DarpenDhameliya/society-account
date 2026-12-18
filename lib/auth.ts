import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { flatLabel } from "@/lib/format";
import { httpError } from "@/lib/http-error";
import { readSelectedSociety, readSession } from "@/lib/session";
import { getSociety } from "@/services/settings";
import { User, type Role } from "@/models/User";

export interface CurrentUser {
  id: string;
  name: string;
  role: Role;
  flat: string;
  hasFlat: boolean;
  /** Admin and pramukh can change data. Members can only view. */
  isManager: boolean;
  /** Members and pramukh: their own society. Admin: the one being viewed. */
  societyId: string | null;
  societyName: string;
}

/** A user who is working inside a society, so every query can be scoped to it. */
export type Scoped = CurrentUser & { societyId: string };

const isObjectId = (value: string) => /^[a-f\d]{24}$/i.test(value);

/** Reads the account on every request, so removed members lose access at once. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await readSession();
  if (!session) return null;

  await connectDB();
  // The admin's chosen society is in a cookie, so it is read at the same time.
  const chosen = await readSelectedSociety();
  const [user, chosenSociety] = await Promise.all([
    User.findOne({
      _id: session.userId,
      active: true,
      sessionVersion: session.version,
    }).lean(),
    chosen && isObjectId(chosen) ? getSociety(chosen) : null,
  ]);
  if (!user) return null;

  // The admin chooses a society to look at. Everyone else has a fixed one.
  const society =
    user.role === "admin"
      ? chosenSociety
      : user.society
        ? await getSociety(String(user.society))
        : null;
  if (user.role !== "admin" && !society) return null;

  return {
    id: String(user._id),
    name: user.name,
    role: user.role,
    flat: flatLabel(user),
    hasFlat: Boolean(user.flatNumber),
    isManager: user.role !== "member",
    societyId: society ? String(society._id) : null,
    societyName: society?.name ?? "",
  };
});

function inSociety(user: CurrentUser): Scoped | null {
  return user.societyId ? { ...user, societyId: user.societyId } : null;
}

/** For pages: any signed-in user. */
export async function requireUser(): Promise<CurrentUser> {
  return (await getCurrentUser()) ?? redirect("/login");
}

/** For pages: any signed-in user inside a society. */
export async function requireSociety(): Promise<Scoped> {
  return inSociety(await requireUser()) ?? redirect("/societies");
}

/** For pages: admin and pramukh only, inside a society. */
export async function requireManager(): Promise<Scoped> {
  const user = await requireSociety();
  if (!user.isManager) redirect("/dashboard");
  return user;
}

/** For pages: the admin only. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}

/** For API routes: any signed-in user. */
export async function authorizeUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw httpError(401, "Your session has ended. Please sign in again.");
  }
  return user;
}

/** For API routes: any signed-in user inside a society. */
export async function authorizeSociety() {
  const user = inSociety(await authorizeUser());
  if (!user) throw httpError(400, "Open a society first.");
  return user;
}

/** For API routes: admin and pramukh only, inside a society. */
export async function authorizeManager() {
  const user = await authorizeSociety();
  if (!user.isManager) throw httpError(403, "You only have view access.");
  return user;
}

/** For API routes: the admin only. */
export async function authorizeAdmin() {
  const user = await authorizeUser();
  if (user.role !== "admin") {
    throw httpError(403, "Only the admin can do this.");
  }
  return user;
}
