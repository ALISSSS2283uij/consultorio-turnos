import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: "America/Argentina/Buenos_Aires",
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
    from: process.env.RESEND_FROM_EMAIL ?? "Consultorio Odontológico <turnos@resend.dev>",
    to: appointment.patientEmail,
    subject: "Confirmación de tu turno",
    html: `
      <div style="font-family: sans-serif; max-width: 480px;">
        <h2>¡Turno confirmado!</h2>
        <p>Hola ${appointment.patientName},</p>
        <p>Tu turno fue registrado con los siguientes datos:</p>
        <ul>
          <li><strong>Servicio:</strong> ${appointment.service.name}</li>
          <li><strong>Fecha y hora:</strong> ${formattedDate}</li>
        </ul>
        <p>Si necesitás cancelar o reprogramar, contactanos respondiendo este email.</p>
      </div>
    `,
  });
}
