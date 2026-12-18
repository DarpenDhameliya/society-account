import "server-only";
import type { Scoped } from "@/lib/auth";
import { connectDB, isDuplicateKeyError } from "@/lib/db";
import { compareFlats, flatLabel } from "@/lib/format";
import { httpError } from "@/lib/http-error";
import { currentMonth } from "@/lib/month";
import { hashPassword } from "@/lib/password";
import type { MemberInput } from "@/lib/validation";
import { User, type UserDoc } from "@/models/User";
import type { MemberView } from "@/types";

function toView(user: UserDoc): MemberView {
  return {
    id: String(user._id),
    name: user.name,
    mobile: user.mobile,
    role: user.role,
    flat: flatLabel(user),
    flatNumber: user.flatNumber ?? "",
    wing: user.wing,
    startMonth: user.startMonth,
    usesDefaultPassword: user.usesDefaultPassword,
    bikes: user.bikes.map(({ number, model }) => ({ number, model: model ?? "" })),
  };
}

/** All people of one society, in flat order. */
export async function getMembers(societyId: string): Promise<MemberView[]> {
  await connectDB();
  const users = await User.find({ society: societyId, active: true }).lean<UserDoc[]>();
  return users.map(toView).sort((a, b) => compareFlats(a.flat, b.flat));
}

export async function getMember(id: string): Promise<MemberView> {
  await connectDB();
  return toView(await User.findById(id).orFail().lean<UserDoc>());
}

/** Admin manages everyone. A pramukh manages members and their own details. */
async function findManageable(actor: Scoped, id: string) {
  await connectDB();
  const user = /^[a-f\d]{24}$/i.test(id)
    ? await User.findOne({ _id: id, society: actor.societyId, active: true })
    : null;
  if (!user) {
    throw httpError(404, "This member was not found.");
  }
  const isSelf = String(user._id) === actor.id;
  if (actor.role !== "admin" && user.role !== "member" && !isSelf) {
    throw httpError(403, "Only the admin can change a pramukh account.");
  }
  return user;
}

export function checkSpecialPassword(password: string, mobile: string) {
  if (!password) throw httpError(400, "Set a special password for the pramukh.");
  if (password === mobile) {
    throw httpError(400, "A pramukh's password cannot be the mobile number.");
  }
  if (password.length < 8) {
    throw httpError(400, "Password must be at least 8 characters.");
  }
  return password;
}

/** Adds a member, or changes one when an id is given. */
export async function saveMember(
  actor: Scoped,
  input: MemberInput,
  id?: string,
) {
  await connectDB();
  const user = id
    ? await findManageable(actor, id)
    : new User({
        role: "member",
        society: actor.societyId,
        usesDefaultPassword: true,
      });

  // Only the admin can choose who is pramukh, and set a pramukh's password.
  const isAdmin = actor.role === "admin";
  const role = isAdmin ? (input.role ?? user.role) : user.role;
  const password = isAdmin ? input.password : "";

  if (role === "pramukh" && (password || user.usesDefaultPassword)) {
    user.passwordHash = await hashPassword(
      checkSpecialPassword(password, input.mobile),
    );
    user.usesDefaultPassword = false;
    user.sessionVersion += 1;
  } else if (user.usesDefaultPassword && user.mobile !== input.mobile) {
    // The first password is the mobile number, so it follows the number.
    user.passwordHash = await hashPassword(input.mobile);
  }

  user.set({
    name: input.name,
    mobile: input.mobile,
    flatNumber: input.flatNumber,
    wing: input.wing,
    startMonth: input.startMonth,
    bikes: input.bikes,
    role,
  });

  try {
    await user.save();
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
    throw httpError(
      409,
      error.keyPattern?.mobile
        ? "This mobile number is already used by another account."
        : "This flat is already added.",
    );
  }
}

/** Keeps the record so that old payments still show the name and flat. */
export async function removeMember(actor: Scoped, id: string) {
  const user = await findManageable(actor, id);
  if (String(user._id) === actor.id) {
    throw httpError(400, "You cannot remove your own account.");
  }
  user.active = false;
  user.leftMonth = currentMonth();
  user.sessionVersion += 1;
  await user.save();
}

/** Puts a member's password back to their mobile number. */
export async function resetMemberPassword(actor: Scoped, id: string) {
  const user = await findManageable(actor, id);
  if (user.role !== "member") {
    throw httpError(400, "Edit the pramukh to set a new special password.");
  }
  user.passwordHash = await hashPassword(user.mobile);
  user.usesDefaultPassword = true;
  user.sessionVersion += 1;
  user.failedLogins = 0;
  user.lockedUntil = undefined;
  await user.save();
}
