import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

// Zona horaria del consultorio (España). A diferencia de Argentina, España sí
// tiene cambio de horario de verano/invierno; date-fns-tz lo resuelve
// automáticamente a partir de esta zona horaria, y evita depender de la zona
// horaria del servidor donde corre la app (por ejemplo, Vercel corre en UTC).
export const CLINIC_TIMEZONE = "Europe/Madrid";

/** Día de semana (0=domingo..6=sábado) de un "YYYY-MM-DD" en la zona horaria del consultorio. */
export function weekdayInClinicTimezone(dateStr: string): number {
  const noonUtc = fromZonedTime(`${dateStr}T12:00:00`, CLINIC_TIMEZONE);
  return noonUtc.getUTCDay();
}

/** Convierte "YYYY-MM-DD" + minutos desde medianoche (hora del consultorio) a un instante UTC. */
export function clinicWallTimeToUtc(dateStr: string, minutesFromMidnight: number): Date {
  const hours = String(Math.floor(minutesFromMidnight / 60)).padStart(2, "0");
  const minutes = String(minutesFromMidnight % 60).padStart(2, "0");
  return fromZonedTime(`${dateStr}T${hours}:${minutes}:00`, CLINIC_TIMEZONE);
}

/** Medianoche del día siguiente, en la zona horaria del consultorio, como instante UTC. */
export function nextMidnightUtc(dateStr: string): Date {
  return clinicWallTimeToUtc(dateStr, 24 * 60);
}

/** Fecha "YYYY-MM-DD" correspondiente a un instante, en la zona horaria del consultorio. */
export function dateStrInClinicTimezone(date: Date): string {
  return formatInTimeZone(date, CLINIC_TIMEZONE, "yyyy-MM-dd");
}
