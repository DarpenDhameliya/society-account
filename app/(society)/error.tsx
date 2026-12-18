"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="py-16 text-center">
      <h1 className="text-xl font-semibold">This page could not be loaded</h1>
      <p className="mt-2 mb-6 text-sm text-muted">
        The database may be offline. Your saved records are not affected.
      </p>
      <Button onClick={() => retry()}>Try again</Button>
    </div>
  );
}
