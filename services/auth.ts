import "server-only";
import { connectDB } from "@/lib/db";
import { httpError } from "@/lib/http-error";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/session";
import { User } from "@/models/User";

const MAX_FAILED_LOGINS = 8;
const LOCK_MINUTES = 5;

async function recordFailedLogin(userId: string) {
  const user = await User.findByIdAndUpdate(
    userId,
    { $inc: { failedLogins: 1 } },
    { returnDocument: "after" },
  );
  if (user && user.failedLogins >= MAX_FAILED_LOGINS) {
    const lockedUntil = new Date(Date.now() + LOCK_MINUTES * 60_000);
    await User.updateOne(
      { _id: userId },
      { $set: { failedLogins: 0, lockedUntil } },
    );
  }
}

/** Checks the mobile number and password, and starts the session. */
export async function signIn(mobile: string, password: string) {
  await connectDB();
  const user = await User.findOne({ mobile, active: true });
  if (user?.lockedUntil && user.lockedUntil > new Date()) {
    throw httpError(
      429,
      `Too many wrong attempts. Try again after ${LOCK_MINUTES} minutes.`,
    );
  }
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    if (user) await recordFailedLogin(String(user._id));
    throw httpError(401, "Mobile number or password is not correct.");
  }

  await User.updateOne(
    { _id: user._id },
    { $set: { failedLogins: 0 }, $unset: { lockedUntil: 1 } },
  );
  await createSession({ userId: String(user._id), version: user.sessionVersion });
}

export async function changePassword(
  userId: string,
  input: { currentPassword: string; newPassword: string; confirmPassword: string },
) {
  await connectDB();
  const user = await User.findById(userId).orFail();

  if (!(await verifyPassword(input.currentPassword, user.passwordHash))) {
    throw httpError(400, "Current password is not correct.");
  }
  if (input.newPassword === user.mobile) {
    throw httpError(400, "Choose a password other than your mobile number.");
  }
  if (input.newPassword !== input.confirmPassword) {
    throw httpError(400, "The two new passwords do not match.");
  }

  user.passwordHash = await hashPassword(input.newPassword);
  user.usesDefaultPassword = false;
  user.sessionVersion += 1;
  await user.save();
  // Other devices are signed out, this one stays signed in.
  await createSession({ userId, version: user.sessionVersion });
}
