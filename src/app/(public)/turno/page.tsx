import { prisma } from "@/lib/prisma";
import { AppointmentForm } from "@/components/public/appointment-form";

export default async function TurnoPage() {
  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: { order: "asc" },
    select: { id: true, name: true, durationMinutes: true },
  });

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-10">
      <AppointmentForm services={services} />
    </main>
  );
}
