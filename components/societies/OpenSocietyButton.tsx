"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { request } from "@/lib/client/request";

export function OpenSocietyButton({
  societyId,
  name,
}: {
  societyId: string;
  name: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function open() {
    startTransition(async () => {
      const response = await request(
        { method: "POST", url: "/api/societies/select" },
        { societyId },
      );
      if (!response.success) return setError(response.message);
      router.push("/dashboard");
      // The menu belongs to the layout, which is kept between pages.
      router.refresh();
    });
  }

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        disabled={pending}
        aria-label={`Open ${name}`}
        onClick={open}
      >
        Open
      </Button>
      {error && (
        <span role="alert" className="block text-sm text-danger">
          {error}
        </span>
      )}
    </>
  );
}
