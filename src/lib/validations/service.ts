import { z } from "zod";

export const serviceSchema = z.object({
  name: z.string().trim().min(2, "Nombre demasiado corto").max(80),
  durationMinutes: z.number().int().min(5, "Mínimo 5 minutos").max(480, "Máximo 8 horas"),
});
