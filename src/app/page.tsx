import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Consultorio Odontológico</h1>
      <p className="max-w-md text-muted-foreground">
        Sacá tu turno online eligiendo el servicio y el horario que más te convenga.
      </p>
      <Link href="/turno" className={buttonVariants({ size: "lg" })}>
        Sacar turno
      </Link>
    </main>
  );
}
