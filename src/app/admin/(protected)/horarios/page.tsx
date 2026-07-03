import { prisma } from "@/lib/prisma";
import {
  createBlockedDate,
  createWeeklySlot,
  deleteBlockedDate,
  deleteWeeklySlot,
} from "@/lib/actions/availability";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const WEEKDAY_LABELS = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

export default async function AdminHorariosPage() {
  const [weeklySlots, blockedDates] = await Promise.all([
    prisma.weeklyAvailability.findMany({ orderBy: [{ weekday: "asc" }, { startTime: "asc" }] }),
    prisma.blockedDate.findMany({ orderBy: { date: "asc" } }),
  ]);

  const slotsByWeekday = Array.from({ length: 7 }, (_, weekday) =>
    weeklySlots.filter((slot) => slot.weekday === weekday)
  );

  return (
    <div className="max-w-3xl space-y-8">
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Horario semanal</h1>

        <Card>
          <CardHeader>
            <CardTitle>Agregar franja horaria</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createWeeklySlot} className="flex flex-wrap items-end gap-3">
              <div className="space-y-2">
                <Label htmlFor="weekday">Día</Label>
                <Select name="weekday" defaultValue="1">
                  <SelectTrigger id="weekday" className="w-40">
                    <SelectValue>
                      {(value: string | null) => WEEKDAY_LABELS[Number(value)] ?? "Elige un día"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {WEEKDAY_LABELS.map((label, index) => (
                      <SelectItem key={index} value={String(index)}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="startTime">Desde</Label>
                <Input id="startTime" name="startTime" type="time" required defaultValue="09:00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime">Hasta</Label>
                <Input id="endTime" name="endTime" type="time" required defaultValue="13:00" />
              </div>
              <Button type="submit">Agregar</Button>
            </form>
          </CardContent>
        </Card>

        <div className="grid gap-3 sm:grid-cols-2">
          {WEEKDAY_LABELS.map((label, weekday) => (
            <Card key={weekday}>
              <CardHeader>
                <CardTitle className="text-base">{label}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {slotsByWeekday[weekday].length === 0 && (
                  <p className="text-sm text-muted-foreground">Sin atención</p>
                )}
                {slotsByWeekday[weekday].map((slot) => (
                  <div key={slot.id} className="flex items-center justify-between text-sm">
                    <span>
                      {slot.startTime} - {slot.endTime}
                    </span>
                    <form action={deleteWeeklySlot.bind(null, slot.id)}>
                      <Button type="submit" size="sm" variant="ghost">
                        Quitar
                      </Button>
                    </form>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Festivos y bloqueos</h2>

        <Card>
          <CardHeader>
            <CardTitle>Bloquear un día</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createBlockedDate} className="flex flex-wrap items-end gap-3">
              <div className="space-y-2">
                <Label htmlFor="date">Fecha</Label>
                <Input id="date" name="date" type="date" required />
              </div>
              <div className="flex-1 space-y-2">
                <Label htmlFor="reason">Motivo (opcional)</Label>
                <Input id="reason" name="reason" placeholder="Ej: Festivo nacional" />
              </div>
              <Button type="submit">Bloquear</Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-2">
          {blockedDates.length === 0 && (
            <p className="text-sm text-muted-foreground">No hay días bloqueados.</p>
          )}
          {blockedDates.map((blocked) => (
            <div
              key={blocked.id}
              className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
            >
              <span>
                {blocked.date.toISOString().slice(0, 10)}
                {blocked.reason ? ` — ${blocked.reason}` : ""}
              </span>
              <form action={deleteBlockedDate.bind(null, blocked.id)}>
                <Button type="submit" size="sm" variant="ghost">
                  Quitar
                </Button>
              </form>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
