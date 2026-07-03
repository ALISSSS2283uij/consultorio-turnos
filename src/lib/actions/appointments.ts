"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function confirmAppointment(id: string) {
  const session = await requireAdmin();
  if (!session) throw new Error("No autorizado");

  await prisma.appointment.update({ where: { id }, data: { status: "CONFIRMED" } });
  revalidatePath("/admin");
}

export async function cancelAppointment(id: string) {
  const session = await requireAdmin();
  if (!session) throw new Error("No autorizado");

  await prisma.appointment.update({ where: { id }, data: { status: "CANCELLED" } });
  revalidatePath("/admin");
}

export async function deleteAppointment(id: string) {
  const session = await requireAdmin();
  if (!session) throw new Error("No autorizado");

  await prisma.appointment.delete({ where: { id } });
  revalidatePath("/admin");
}
