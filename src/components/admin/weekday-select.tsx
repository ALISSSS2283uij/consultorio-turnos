"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const WEEKDAY_LABELS = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

export function WeekdaySelect({ name, defaultValue }: { name: string; defaultValue: string }) {
  return (
    <Select name={name} defaultValue={defaultValue}>
      <SelectTrigger id={name} className="w-40">
        <SelectValue>
          {(value: string | null) => WEEKDAY_LABELS[Number(value)] ?? "Elige un día"}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {WEEKDAY_LABELS.map((label, index) => (
          <SelectItem key={index} value={String(index)}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
