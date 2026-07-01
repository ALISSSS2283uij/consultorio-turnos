import { z } from "zod";

export const availabilityQuerySchema = z.object({
  serviceId: z.string().min(1, "Servicio requerido"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida (YYYY-MM-DD)"),
});

export const createAppointmentSchema = z.object({
  patientName: z.string().trim().min(2, "Nombre demasiado corto").max(120),
  patientPhone: z.string().trim().min(6, "Teléfono inválido").max(30),
  patientEmail: z.string().trim().email("Email inválido").max(180),
  serviceId: z.string().min(1, "Servicio requerido"),
  startAt: z.string().datetime({ message: "Horario inválido" }),
  notes: z.string().trim().max(500).optional(),
});

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
