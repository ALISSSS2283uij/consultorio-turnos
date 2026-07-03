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

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailHtml(patientName: string, serviceName: string, formattedDate: string): string {
  const name = escapeHtml(patientName);
  const service = escapeHtml(serviceName);
  const date = escapeHtml(formattedDate);

  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Cita confirmada</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background-color:#ffffff;border-radius:16px;border:1px solid #e2e8f0;">
            <tr>
              <td style="background-color:#0284c7;padding:28px 32px;text-align:center;border-radius:16px 16px 0 0;">
                <span style="font-size:20px;line-height:1;vertical-align:middle;">🙂</span>
                <span style="font-size:19px;font-weight:700;color:#ffffff;vertical-align:middle;margin-left:8px;">
                  Consultorio Odontológico
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;">
                  <tr>
                    <td style="background-color:#dcfce7;color:#166534;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:600;">
                      ✓ Cita confirmada
                    </td>
                  </tr>
                </table>
                <p style="margin:0 0 8px;font-size:16px;color:#0f172a;">Hola ${name},</p>
                <p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.5;">
                  Tu cita ha quedado registrada con los siguientes datos:
                </p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:12px;">
                  <tr>
                    <td style="padding:14px 18px;font-size:13px;color:#64748b;border-bottom:1px solid #e2e8f0;">Servicio</td>
                    <td style="padding:14px 18px;font-size:14px;color:#0f172a;font-weight:600;text-align:right;border-bottom:1px solid #e2e8f0;">
                      ${service}
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:14px 18px;font-size:13px;color:#64748b;">Fecha y hora</td>
                    <td style="padding:14px 18px;font-size:14px;color:#0f172a;font-weight:600;text-align:right;">
                      ${date}
                    </td>
                  </tr>
                </table>
                <p style="margin:24px 0 0;font-size:14px;color:#475569;line-height:1.5;">
                  Si necesitas cancelar o cambiar la cita, contacta con nosotros respondiendo a este email.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;background-color:#f8fafc;border-top:1px solid #e2e8f0;border-radius:0 0 16px 16px;text-align:center;">
                <p style="margin:0;font-size:12px;color:#94a3b8;">
                  Consultorio Odontológico · Este email confirma tu reserva online.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildEmailText(patientName: string, serviceName: string, formattedDate: string): string {
  return [
    `Hola ${patientName},`,
    "",
    "Tu cita ha quedado confirmada con los siguientes datos:",
    `- Servicio: ${serviceName}`,
    `- Fecha y hora: ${formattedDate}`,
    "",
    "Si necesitas cancelar o cambiar la cita, contacta con nosotros respondiendo a este email.",
    "",
    "Consultorio Odontológico",
  ].join("\n");
}

export async function sendAppointmentConfirmation(appointment: AppointmentForEmail) {
  if (!resend) {
    console.warn("RESEND_API_KEY no configurada: se omite el envío de email de confirmación.");
    return;
  }

  const formattedDate = dateFormatter.format(appointment.startAt);

  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL ?? "Consultorio Odontológico <citas@resend.dev>",
    to: appointment.patientEmail,
    subject: "Confirmación de tu cita",
    html: buildEmailHtml(appointment.patientName, appointment.service.name, formattedDate),
    text: buildEmailText(appointment.patientName, appointment.service.name, formattedDate),
  });

  if (error) {
    throw new Error(`Resend rechazó el envío: ${error.name} - ${error.message}`);
  }
}
