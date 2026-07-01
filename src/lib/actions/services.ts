"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serviceSchema } from "@/lib/validations/service";

export async function createService(formData: FormData) {
  const session = await requireAdmin();
  if (!session) throw new Error("No autorizado");

  const parsed = serviceSchema.parse({
    name: formData.get("name"),
    durationMinutes: Number(formData.get("durationMinutes")),
  });

  await prisma.service.create({
    data: { ...parsed, order: (await prisma.service.count()) + 1 },
  });
  revalidatePath("/admin/servicios");
}

export async function toggleServiceActive(id: string, active: boolean) {
  const session = await requireAdmin();
  if (!session) throw new Error("No autorizado");

  await prisma.service.update({ where: { id }, data: { active } });
  revalidatePath("/admin/servicios");
}
