import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@consultorio.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "cambiar123";

  const admin = await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 12),
      name: "Administradora",
    },
  });
  console.log(`Admin listo: ${admin.email} (contraseña inicial: ${adminPassword})`);

  const services = [
    { name: "Control general", durationMinutes: 30, order: 1 },
    { name: "Limpieza dental", durationMinutes: 45, order: 2 },
    { name: "Ortodoncia", durationMinutes: 45, order: 3 },
    { name: "Extracción", durationMinutes: 30, order: 4 },
    { name: "Endodoncia", durationMinutes: 60, order: 5 },
    { name: "Blanqueamiento", durationMinutes: 60, order: 6 },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { name: service.name },
      update: {},
      create: service,
    });
  }
  console.log(`Servicios listos: ${services.length}`);

  const existingAvailability = await prisma.weeklyAvailability.count();
  if (existingAvailability === 0) {
    // Lunes a viernes, con corte de mediodía. 1 = lunes ... 5 = viernes.
    const weekdays = [1, 2, 3, 4, 5];
    await prisma.weeklyAvailability.createMany({
      data: weekdays.flatMap((weekday) => [
        { weekday, startTime: "09:00", endTime: "13:00" },
        { weekday, startTime: "14:00", endTime: "18:00" },
      ]),
    });
    console.log("Horario semanal por defecto creado (Lun-Vie 09-13 y 14-18)");
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
