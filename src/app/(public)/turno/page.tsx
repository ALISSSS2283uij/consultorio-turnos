import Link from "next/link";
import { Smile } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AppointmentForm } from "@/components/public/appointment-form";

export default async function TurnoPage() {
  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: { order: "asc" },
    select: { id: true, name: true, durationMinutes: true },
  });

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-50 to-background px-4 py-10">
      <div className="mx-auto flex max-w-lg flex-col gap-6">
        <Link
          href="/"
          className="flex items-center gap-2 self-center font-semibold text-foreground"
        >
          <Smile className="size-6 text-primary" aria-hidden />
          Consultorio Odontológico
        </Link>
        <AppointmentForm services={services} />
      </div>
    </main>
  );
}
