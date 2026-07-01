import { formatInTimeZone } from "date-fns-tz";
import { CLINIC_TIMEZONE } from "@/lib/date-utils";
import { prisma } from "@/lib/prisma";
import { confirmAppointment, cancelAppointment } from "@/lib/actions/appointments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const statusLabels: Record<string, string> = {
  PENDING: "Pendiente",
  CONFIRMED: "Confirmado",
  CANCELLED: "Cancelado",
};

const statusVariants: Record<string, "default" | "secondary" | "destructive"> = {
  PENDING: "secondary",
  CONFIRMED: "default",
  CANCELLED: "destructive",
};

export default async function AdminTurnosPage() {
  const appointments = await prisma.appointment.findMany({
    orderBy: { startAt: "asc" },
    include: { service: true },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Turnos</h1>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha y hora</TableHead>
              <TableHead>Paciente</TableHead>
              <TableHead>Contacto</TableHead>
              <TableHead>Servicio</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  Todavía no hay turnos registrados.
                </TableCell>
              </TableRow>
            )}
            {appointments.map((appointment) => (
              <TableRow key={appointment.id}>
                <TableCell>
                  {formatInTimeZone(
                    appointment.startAt,
                    CLINIC_TIMEZONE,
                    "dd/MM/yyyy HH:mm"
                  )}
                </TableCell>
                <TableCell>{appointment.patientName}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  <div>{appointment.patientPhone}</div>
                  <div>{appointment.patientEmail}</div>
                </TableCell>
                <TableCell>{appointment.service.name}</TableCell>
                <TableCell>
                  <Badge variant={statusVariants[appointment.status]}>
                    {statusLabels[appointment.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {appointment.status !== "CANCELLED" && (
                    <div className="flex justify-end gap-2">
                      {appointment.status === "PENDING" && (
                        <form action={confirmAppointment.bind(null, appointment.id)}>
                          <Button type="submit" size="sm" variant="outline">
                            Confirmar
                          </Button>
                        </form>
                      )}
                      <form action={cancelAppointment.bind(null, appointment.id)}>
                        <Button type="submit" size="sm" variant="destructive">
                          Cancelar
                        </Button>
                      </form>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
