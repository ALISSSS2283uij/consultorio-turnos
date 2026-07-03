import { NextRequest, NextResponse, after } from "next/server";
import { createAppointmentSchema } from "@/lib/validations/appointment";
import { getAvailableSlots, isSlotConflictError } from "@/lib/availability";
import { dateStrInClinicTimezone } from "@/lib/date-utils";
import { prisma } from "@/lib/prisma";
import { sendAppointmentConfirmation } from "@/lib/email";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = createAppointmentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_params", details: parsed.error.flatten() }, { status: 400 });
  }

  const { serviceId, startAt, patientName, patientPhone, patientEmail, notes } = parsed.data;

  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service || !service.active) {
    return NextResponse.json({ error: "service_not_found" }, { status: 404 });
  }

  const startDate = new Date(startAt);
  const dateStr = dateStrInClinicTimezone(startDate);
  const availableSlots = await getAvailableSlots(serviceId, dateStr);

  const matchesAvailableSlot = availableSlots?.some(
    (slot) => new Date(slot.startAt).getTime() === startDate.getTime()
  );
  if (!matchesAvailableSlot) {
    return NextResponse.json({ error: "slot_unavailable" }, { status: 409 });
  }

  const endDate = new Date(startDate.getTime() + service.durationMinutes * 60_000);

  try {
    const appointment = await prisma.appointment.create({
      data: {
        patientName,
        patientPhone,
        patientEmail,
        serviceId,
        startAt: startDate,
        endAt: endDate,
        notes,
      },
      include: { service: true },
    });

    after(() =>
      sendAppointmentConfirmation(appointment).catch((error) => {
        console.error("No se pudo enviar el email de confirmación:", error);
      })
    );

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    if (isSlotConflictError(error)) {
      return NextResponse.json({ error: "slot_unavailable" }, { status: 409 });
    }
    console.error("Error creando turno:", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
