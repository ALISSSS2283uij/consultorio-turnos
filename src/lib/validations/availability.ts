import { z } from "zod";

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const weeklyAvailabilitySchema = z
  .object({
    weekday: z.number().int().min(0).max(6),
    startTime: z.string().regex(timeRegex, "Hora inválida"),
    endTime: z.string().regex(timeRegex, "Hora inválida"),
  })
  .refine((data) => data.startTime < data.endTime, {
    message: "El horario de inicio debe ser anterior al de fin",
    path: ["endTime"],
  });

export const blockedDateSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
  reason: z.string().trim().max(200).optional(),
});
