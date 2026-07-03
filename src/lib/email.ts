import { Resend } from "resend";
import { CLINIC_TIMEZONE } from "@/lib/date-utils";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const dateFormatter = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: CLINIC_TIMEZONE,
});

type AppointmentForEmail = {
  patientName: string;
  patientEmail: string;
  startAt: Date;
  service: { name: string };
};

export async function sendAppointmentConfirmation(appointment: AppointmentForEmail) {
  if (!resend) {
    console.warn("RESEND_API_KEY no configurada: se omite el envío de email de confirmación.");
    return;
  }

  const formattedDate = dateFormatter.format(appointment.startAt);

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL ?? "Consultorio Odontológico <citas@resend.dev>",
    to: appointment.patientEmail,
    subject: "Confirmación de tu cita",
    html: `
      <div style="font-family: sans-serif; max-width: 480px;">
        <h2>¡Cita confirmada!</h2>
        <p>Hola ${appointment.patientName},</p>
        <p>Tu cita ha quedado registrada con los siguientes datos:</p>
        <ul>
          <li><strong>Servicio:</strong> ${appointment.service.name}</li>
          <li><strong>Fecha y hora:</strong> ${formattedDate}</li>
        </ul>
        <p>Si necesitas cancelar o cambiar la cita, contacta con nosotros respondiendo a este email.</p>
      </div>
    `,
  });
}
