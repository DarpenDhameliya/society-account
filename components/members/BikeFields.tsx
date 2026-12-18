"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";

type BikeRow = { key: number; number: string; model: string };

/** Any number of bikes. Empty rows are ignored when saving. */
export function BikeFields({
  bikes,
}: {
  bikes: { number: string; model: string }[];
}) {
  const [rows, setRows] = useState<BikeRow[]>(() =>
    bikes.map((bike, key) => ({ key, ...bike })),
  );
  const [nextKey, setNextKey] = useState(bikes.length);

  function addRow() {
    setRows([...rows, { key: nextKey, number: "", model: "" }]);
    setNextKey(nextKey + 1);
  }

  return (
    <fieldset className="space-y-2">
      <legend className="mb-1.5 text-sm font-medium">Bikes</legend>
      {rows.map((row, index) => (
        <div key={row.key} className="flex gap-2">
          <input
            name="bikeNumber[]"
            aria-label={`Bike ${index + 1} number`}
            placeholder="GJ05AB1234"
            defaultValue={row.number}
            className={`${inputClass} min-w-0 uppercase placeholder:normal-case`}
          />
          <input
            name="bikeModel[]"
            aria-label={`Bike ${index + 1} model`}
            placeholder="Model (optional)"
            defaultValue={row.model}
            className={`${inputClass} min-w-0`}
          />
          <Button
            variant="dangerGhost"
            className="h-11! px-3!"
            aria-label={`Remove bike ${index + 1}`}
            onClick={() => setRows(rows.filter(({ key }) => key !== row.key))}
          >
            <Trash2 size={18} aria-hidden />
          </Button>
        </div>
      ))}
      <Button variant="ghost" size="sm" onClick={addRow}>
        <Plus size={18} aria-hidden />
        Add bike
      </Button>
    </fieldset>
  );
}
