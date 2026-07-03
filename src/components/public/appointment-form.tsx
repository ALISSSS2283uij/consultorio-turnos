"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { formatInTimeZone } from "date-fns-tz";
import { es } from "date-fns/locale";
import { z } from "zod";

import { CLINIC_TIMEZONE } from "@/lib/date-utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type Service = {
  id: string;
  name: string;
  durationMinutes: number;
};

type Slot = { startAt: string; endAt: string };

const patientSchema = z.object({
  patientName: z.string().trim().min(2, "Introduce tu nombre completo"),
  patientPhone: z.string().trim().min(6, "Introduce un teléfono válido"),
  patientEmail: z.string().trim().email("Introduce un email válido"),
  notes: z.string().trim().max(500).optional(),
});

type PatientFormValues = z.infer<typeof patientSchema>;

function toDateKey(date: Date): string {
  return formatInTimeZone(date, CLINIC_TIMEZONE, "yyyy-MM-dd");
}

export function AppointmentForm({ services }: { services: Service[] }) {
  const [serviceId, setServiceId] = useState<string>("");
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{ service: string; when: string } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PatientFormValues>({ resolver: zodResolver(patientSchema) });

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) ?? null,
    [services, serviceId]
  );

  async function loadSlots(forServiceId: string, forDate: Date) {
    const dateKey = toDateKey(forDate);
    setLoadingSlots(true);
    try {
      const res = await fetch(`/api/availability?serviceId=${forServiceId}&date=${dateKey}`);
      const data = await res.json();
      setSlots(data.slots ?? []);
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }

  function handleServiceChange(value: string | null) {
    setServiceId(value ?? "");
    setDate(undefined);
    setSlots(null);
    setSelectedSlot(null);
  }

  function handleDateChange(value: Date | undefined) {
    setDate(value);
    setSlots(null);
    setSelectedSlot(null);
    if (serviceId && value) {
      loadSlots(serviceId, value);
    }
  }

  async function onSubmit(values: PatientFormValues) {
    if (!selectedSlot || !selectedService) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          serviceId: selectedService.id,
          startAt: selectedSlot.startAt,
        }),
      });

      if (res.status === 409) {
        setSubmitError(
          "Ese horario se acaba de ocupar. Elige otro de la lista actualizada."
        );
        setSelectedSlot(null);
        if (date) await loadSlots(selectedService.id, date);
        return;
      }

      if (!res.ok) {
        setSubmitError("No hemos podido registrar la cita. Inténtalo de nuevo en unos minutos.");
        return;
      }

      setConfirmed({
        service: selectedService.name,
        when: formatInTimeZone(
          new Date(selectedSlot.startAt),
          CLINIC_TIMEZONE,
          "EEEE dd/MM/yyyy 'a las' HH:mm",
          { locale: es }
        ),
      });
    } catch {
      setSubmitError("No hemos podido registrar la cita. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>¡Cita confirmada!</CardTitle>
          <CardDescription>Te hemos enviado un email con los detalles.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p>
            <strong>Servicio:</strong> {confirmed.service}
          </p>
          <p>
            <strong>Fecha y hora:</strong> {confirmed.when}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pedir cita</CardTitle>
        <CardDescription>Elige el servicio, la fecha y un horario disponible.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="service">Servicio</Label>
          <Select value={serviceId} onValueChange={handleServiceChange}>
            <SelectTrigger id="service" className="w-full">
              <SelectValue placeholder="Elige un servicio">
                {(value: string | null) => {
                  const service = services.find((s) => s.id === value);
                  return service ? `${service.name} (${service.durationMinutes} min)` : "Elige un servicio";
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {services.map((service) => (
                <SelectItem key={service.id} value={service.id}>
                  {service.name} ({service.durationMinutes} min)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {serviceId && (
          <div className="space-y-2">
            <Label>Fecha</Label>
            <Calendar
              mode="single"
              selected={date}
              onSelect={handleDateChange}
              disabled={{ before: new Date() }}
              className="rounded-md border w-fit"
            />
          </div>
        )}

        {serviceId && date && (
          <div className="space-y-2">
            <Label>Horario disponible</Label>
            {loadingSlots && <p className="text-sm text-muted-foreground">Buscando horarios...</p>}
            {!loadingSlots && slots?.length === 0 && (
              <p className="text-sm text-muted-foreground">No hay horarios libres ese día. Prueba otra fecha.</p>
            )}
            {!loadingSlots && slots && slots.length > 0 && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {slots.map((slot) => (
                  <Button
                    key={slot.startAt}
                    type="button"
                    variant={selectedSlot?.startAt === slot.startAt ? "default" : "outline"}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    {formatInTimeZone(new Date(slot.startAt), CLINIC_TIMEZONE, "HH:mm")}
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}

        {selectedSlot && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 border-t pt-4"
          >
            <div className="space-y-2">
              <Label htmlFor="patientName">Nombre completo</Label>
              <Input id="patientName" {...register("patientName")} />
              {errors.patientName && (
                <p className="text-sm text-destructive">{errors.patientName.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="patientPhone">Teléfono</Label>
              <Input id="patientPhone" {...register("patientPhone")} />
              {errors.patientPhone && (
                <p className="text-sm text-destructive">{errors.patientPhone.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="patientEmail">Email</Label>
              <Input id="patientEmail" type="email" {...register("patientEmail")} />
              {errors.patientEmail && (
                <p className="text-sm text-destructive">{errors.patientEmail.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notas (opcional)</Label>
              <Textarea id="notes" {...register("notes")} />
            </div>

            {submitError && <p className="text-sm text-destructive">{submitError}</p>}

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Confirmando..." : "Confirmar cita"}
            </Button>
          </form>
        )}
      </CardContent>
      <CardFooter className="text-xs text-muted-foreground">
        Los horarios se muestran en hora de España.
      </CardFooter>
    </Card>
  );
}
