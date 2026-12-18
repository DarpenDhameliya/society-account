import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

async function RedirectIfSignedIn() {
  if (await getCurrentUser()) redirect("/dashboard");
  return null;
}

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Society Accounts</h1>
        <p className="mt-1 mb-6 text-sm text-muted">
          Sign in to see maintenance, expenses and the balance sheet.
        </p>
        <div className="rounded-xl border border-line bg-surface p-5 sm:p-6">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
