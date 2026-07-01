"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { blockedDateSchema, weeklyAvailabilitySchema } from "@/lib/validations/availability";

export async function createWeeklySlot(formData: FormData) {
  const session = await requireAdmin();
  if (!session) throw new Error("No autorizado");

  const parsed = weeklyAvailabilitySchema.parse({
    weekday: Number(formData.get("weekday")),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
  });

  await prisma.weeklyAvailability.create({ data: parsed });
  revalidatePath("/admin/horarios");
}

export async function deleteWeeklySlot(id: string) {
  const session = await requireAdmin();
  if (!session) throw new Error("No autorizado");

  await prisma.weeklyAvailability.delete({ where: { id } });
  revalidatePath("/admin/horarios");
}

export async function createBlockedDate(formData: FormData) {
  const session = await requireAdmin();
  if (!session) throw new Error("No autorizado");

  const parsed = blockedDateSchema.parse({
    date: formData.get("date"),
    reason: formData.get("reason") || undefined,
  });

  await prisma.blockedDate.create({
    data: { date: new Date(`${parsed.date}T00:00:00Z`), reason: parsed.reason },
  });
  revalidatePath("/admin/horarios");
}

export async function deleteBlockedDate(id: string) {
  const session = await requireAdmin();
  if (!session) throw new Error("No autorizado");

  await prisma.blockedDate.delete({ where: { id } });
  revalidatePath("/admin/horarios");
}
