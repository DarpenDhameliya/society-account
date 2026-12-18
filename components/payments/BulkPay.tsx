"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/Button";
import { request } from "@/lib/client/request";
import type { ApiResponse } from "@/types";

interface Selection {
  selected: Set<string>;
  setMany: (ids: string[], on: boolean) => void;
  clear: () => void;
}

const SelectionContext = createContext<Selection | null>(null);

function useSelection() {
  const value = useContext(SelectionContext);
  if (!value) throw new Error("Use this inside <BulkPayProvider>.");
  return value;
}

/** Remembers which flats are ticked, for the boxes and the button to share. */
export function BulkPayProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const value: Selection = {
    selected,
    setMany: (ids, on) =>
      setSelected((current) => {
        const next = new Set(current);
        for (const id of ids) {
          if (on) next.add(id);
          else next.delete(id);
        }
        return next;
      }),
    clear: () => setSelected(new Set()),
  };

  return <SelectionContext value={value}>{children}</SelectionContext>;
}

const boxClass = "h-4 w-4 accent-brand";

export function RowCheck({ id, label }: { id: string; label: string }) {
  const { selected, setMany } = useSelection();
  return (
    <label className="-m-2 block p-2">
      <input
        type="checkbox"
        className={boxClass}
        aria-label={`Select ${label}`}
        checked={selected.has(id)}
        onChange={(event) => setMany([id], event.target.checked)}
      />
    </label>
  );
}

export function SelectAllCheck({ ids }: { ids: string[] }) {
  const { selected, setMany } = useSelection();
  const ref = useRef<HTMLInputElement>(null);
  const count = ids.filter((id) => selected.has(id)).length;

  useEffect(() => {
    if (ref.current)
      ref.current.indeterminate = count > 0 && count < ids.length;
  }, [count, ids.length]);

  return (
    <label className="-m-2 block p-2">
      <input
        ref={ref}
        type="checkbox"
        className={boxClass}
        aria-label="Select all flats that have not paid"
        disabled={ids.length === 0}
        checked={ids.length > 0 && count === ids.length}
        onChange={(event) => setMany(ids, event.target.checked)}
      />
    </label>
  );
}

/** Marks every ticked flat as fully paid in cash, in one go. */
export function BulkPayBar({ month }: { month: string }) {
  const router = useRouter();
  const { selected, clear } = useSelection();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ApiResponse | null>(null);

  function markPaid() {
    setResult(null);
    startTransition(async () => {
      const response = await request(
        { method: "POST", url: "/api/payments/bulk" },
        { month, userIds: [...selected] },
      );
      setResult(response);
      if (response.success) {
        clear();
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      {result && (
        <span
          role={result.success ? "status" : "alert"}
          className={`text-sm ${result.success ? "text-brand-dark" : "text-danger"}`}
        >
          {result.message}
        </span>
      )}
      {selected.size > 0 ? (
        <>
          <span className="text-sm text-muted">{selected.size} selected</span>
          <Button size="sm" disabled={pending} onClick={markPaid}>
            {pending ? "Please wait…" : "Mark paid in cash"}
          </Button>
        </>
      ) : (
        !result && (
          <span className="text-sm text-muted">
            Tick flats to mark them paid in cash
          </span>
        )
      )}
    </div>
  );
}
