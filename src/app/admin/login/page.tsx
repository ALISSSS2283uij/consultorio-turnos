import Link from "next/link";
import { Smile } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-b from-sky-50 to-background px-4">
      <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
        <Smile className="size-6 text-primary" aria-hidden />
        Consultorio Odontológico
      </Link>
      <LoginForm />
    </main>
  );
}
