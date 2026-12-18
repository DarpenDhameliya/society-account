/**
 * Creates the admin (developer) account from .env.local. Run: npm run seed
 * Safe to run again: an existing admin is left untouched, and the database
 * indexes are brought up to date. Pramukhs are created from the Societies page.
 */
import mongoose from "mongoose";
import { connectDB } from "../lib/db.ts";
import { currentMonth } from "../lib/month.ts";
import { hashPassword } from "../lib/password.ts";
import { Expense } from "../models/Expense.ts";
import { FixedExpense } from "../models/FixedExpense.ts";
import { Ledger } from "../models/Ledger.ts";
import { Income } from "../models/Income.ts";
import { Payment } from "../models/Payment.ts";
import { Society } from "../models/Society.ts";
import { User } from "../models/User.ts";

async function createAdmin() {
  if (await User.exists({ role: "admin", active: true })) {
    console.log("admin: already exists, skipped");
    return;
  }

  const mobile = (process.env.ADMIN_MOBILE ?? "").trim();
  const password = (process.env.ADMIN_PASSWORD ?? "").trim();
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    throw new Error("ADMIN_MOBILE must be a valid 10 digit mobile number.");
  }
  if (password.length < 8 || password === mobile) {
    throw new Error(
      "ADMIN_PASSWORD must be at least 8 characters and not the mobile number.",
    );
  }

  await User.create({
    role: "admin",
    name: process.env.ADMIN_NAME || "Admin",
    mobile,
    passwordHash: await hashPassword(password),
    startMonth: currentMonth(),
  });
  console.log(`admin: created, sign in with ${mobile}`);
}

try {
  await connectDB();
  // Drops indexes from older versions and builds the current ones.
  for (const model of [User, Society, Ledger, Payment, Income, Expense, FixedExpense]) {
    await model.syncIndexes();
  }
  await createAdmin();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
