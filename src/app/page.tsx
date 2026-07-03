import Link from "next/link";
import { CalendarCheck, ShieldCheck, Smile, Clock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

const features = [
  {
    icon: Clock,
    title: "Disponible 24/7",
    description: "Pide cita cuando te venga bien, sin necesidad de llamar por teléfono.",
  },
  {
    icon: CalendarCheck,
    title: "Confirmación al instante",
    description: "Recibes un email confirmando el servicio, la fecha y la hora de tu cita.",
  },
  {
    icon: ShieldCheck,
    title: "Horarios siempre reales",
    description: "Solo se muestran huecos realmente libres, sin citas duplicadas.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-50 to-background">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2 font-semibold text-foreground">
          <Smile className="size-6 text-primary" aria-hidden />
          Consultorio Odontológico
        </div>
        <Link
          href="/admin/login"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          Acceso administración
        </Link>
      </header>

      <section className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 pb-16 pt-10 text-center sm:pt-16">
        <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-sm font-medium text-secondary-foreground">
          <Smile className="size-4" aria-hidden />
          Cuidamos tu sonrisa
        </span>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Pide tu cita dental online, sin llamadas ni esperas
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground text-balance">
          Elige el servicio, la fecha y el horario que mejor te venga. Confirmamos tu cita al
          instante por email.
        </p>
        <Link href="/turno" className={buttonVariants({ size: "lg", className: "px-8" })}>
          Pedir cita
        </Link>
      </section>

      <section className="mx-auto grid max-w-4xl gap-6 px-6 pb-20 sm:grid-cols-3">
        {features.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <Icon className="size-5" aria-hidden />
            </div>
            <h2 className="font-semibold">{title}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
