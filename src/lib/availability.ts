import { prisma } from "@/lib/prisma";
import { clinicWallTimeToUtc, nextMidnightUtc, weekdayInClinicTimezone } from "@/lib/date-utils";

const SLOT_STEP_MINUTES = 15;

function parseTimeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/**
 * Calcula los horarios disponibles para un servicio en una fecha dada,
 * a partir de las franjas semanales configuradas, restando los bloqueos
 * puntuales y los turnos activos ya reservados. Todos los horarios se
 * interpretan en la zona horaria del consultorio (ver lib/date-utils).
 */
export async function getAvailableSlots(serviceId: string, dateStr: string) {
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service || !service.active) return null;

  const weekday = weekdayInClinicTimezone(dateStr);
  const dayStart = clinicWallTimeToUtc(dateStr, 0);
  const dayEnd = nextMidnightUtc(dateStr);

  const [weeklySlots, blockedDates, existingAppointments] = await Promise.all([
    prisma.weeklyAvailability.findMany({ where: { weekday, active: true } }),
    prisma.blockedDate.findMany({ where: { date: new Date(`${dateStr}T00:00:00Z`) } }),
    prisma.appointment.findMany({
      where: {
        status: { not: "CANCELLED" },
        startAt: { lt: dayEnd },
        endAt: { gt: dayStart },
      },
      select: { startAt: true, endAt: true },
    }),
  ]);

  const fullDayBlocked = blockedDates.some((b) => !b.startTime && !b.endTime);
  if (fullDayBlocked) return [];

  const duration = service.durationMinutes;
  const now = new Date();
  const slots: { startAt: string; endAt: string }[] = [];

  for (const range of weeklySlots) {
    const rangeStart = parseTimeToMinutes(range.startTime);
    const rangeEnd = parseTimeToMinutes(range.endTime);

    for (let start = rangeStart; start + duration <= rangeEnd; start += SLOT_STEP_MINUTES) {
      const end = start + duration;
      const slotStart = clinicWallTimeToUtc(dateStr, start);
      const slotEnd = clinicWallTimeToUtc(dateStr, end);

      if (slotStart <= now) continue;

      const blockedByPunctualDate = blockedDates.some((b) => {
        if (!b.startTime || !b.endTime) return false;
        const blockStart = parseTimeToMinutes(b.startTime);
        const blockEnd = parseTimeToMinutes(b.endTime);
        return start < blockEnd && end > blockStart;
      });
      if (blockedByPunctualDate) continue;

      const overlapsExisting = existingAppointments.some(
        (appt) => slotStart < appt.endAt && slotEnd > appt.startAt
      );
      if (overlapsExisting) continue;

      slots.push({ startAt: slotStart.toISOString(), endAt: slotEnd.toISOString() });
    }
  }

  return slots;
}

/** Código de error Postgres para violación de exclusion constraint (23P01). */
export const EXCLUSION_VIOLATION_CODE = "23P01";

export function isSlotConflictError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const cause = (error as { cause?: unknown }).cause;
  const code = (cause as { code?: unknown } | undefined)?.code;
  return code === EXCLUSION_VIOLATION_CODE;
}
