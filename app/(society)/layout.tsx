import { Suspense, type ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";

export default function SocietyLayout({ children }: { children: ReactNode }) {
  return (
    <div className="lg:flex">
      <header className="flex flex-col border-b border-line bg-surface lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0 print:hidden">
        <Suspense>
          <Sidebar />
        </Suspense>
      </header>
      <main className="mx-auto w-full max-w-6xl min-w-0 px-4 pt-5 pb-28 sm:px-6 lg:py-8">
        {children}
      </main>
    </div>
  );
}
