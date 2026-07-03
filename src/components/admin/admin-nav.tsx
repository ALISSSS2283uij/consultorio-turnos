"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Citas" },
  { href: "/admin/servicios", label: "Servicios" },
  { href: "/admin/horarios", label: "Horarios" },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <nav className="flex items-center justify-between border-b bg-card px-4 py-3 shadow-sm">
      <div className="flex items-center gap-6">
        <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Smile className="size-5 text-primary" aria-hidden />
          Consultorio
        </span>
        <div className="flex gap-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-md px-2 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                pathname === link.href && "bg-secondary text-secondary-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
      <Button variant="outline" size="sm" onClick={handleLogout}>
        Cerrar sesión
      </Button>
    </nav>
  );
}
