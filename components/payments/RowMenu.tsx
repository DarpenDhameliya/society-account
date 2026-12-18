"use client";

import { MoreVertical } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { FormDialog, type DialogConfig } from "@/components/ui/FormModal";

export interface MenuItem {
  label: string;
  icon: ReactNode;
  danger?: boolean;
  dialog: DialogConfig;
}

type Position = { top?: number; bottom?: number; right: number };

/**
 * One "more" button that opens a small menu of actions. It closes when the
 * button is pressed again, when you tap outside, or when the page scrolls.
 * The menu is fixed to the screen so a scrolling list cannot cut it off.
 */
export function RowMenu({
  label,
  items,
}: {
  label: string;
  items: MenuItem[];
}) {
  const [position, setPosition] = useState<Position | null>(null);
  const [active, setActive] = useState<MenuItem | null>(null);
  const root = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const open = position !== null;

  useEffect(() => {
    if (!open) return;
    const close = () => setPosition(null);
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  function toggle() {
    if (open) return setPosition(null);
    const rect = button.current!.getBoundingClientRect();
    const right = window.innerWidth - rect.right;
    // Opens upward when there is no room below the button.
    setPosition(
      rect.bottom + items.length * 44 + 16 > window.innerHeight
        ? { bottom: window.innerHeight - rect.top + 4, right }
        : { top: rect.bottom + 4, right },
    );
  }

  return (
    <span ref={root} className="inline-flex">
      <Button
        ref={button}
        variant="ghost"
        size="icon"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
      >
        <MoreVertical size={16} aria-hidden />
      </Button>
      {open && (
        <div
          role="menu"
          style={position}
          className="fixed z-40 w-44 overflow-hidden rounded-lg border border-line bg-surface py-1 text-sm shadow-lg"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setPosition(null);
                setActive(item);
              }}
              className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left hover:bg-canvas ${
                item.danger ? "text-danger" : "text-ink"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}
      {active && (
        <FormDialog {...active.dialog} onClose={() => setActive(null)} />
      )}
    </span>
  );
}
