import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { SERVICES } from "../data/services";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.RECEPTIONIST_EMAIL?.trim().toLowerCase();
  const password = process.env.RECEPTIONIST_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "RECEPTIONIST_EMAIL and RECEPTIONIST_PASSWORD must be set to seed the receptionist account.",
    );
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { role: true },
  });

  if (existingUser && existingUser.role !== "RECEPTIONIST") {
    throw new Error(
      `The account ${email} already exists with a different role.`,
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    create: {
      email,
      passwordHash,
      name: "Réception clinique",
      role: "RECEPTIONIST",
    },
    update: {
      passwordHash,
      name: "Réception clinique",
    },
  });

  for (const service of SERVICES) {
    const existingDoctor = await prisma.doctor.findFirst({
      where: { specialty: service.title },
      select: { id: true },
    });

    if (!existingDoctor) {
      await prisma.doctor.create({
        data: {
          name: `Équipe ${service.title}`,
          specialty: service.title,
          slotMinutes: 30,
        },
      });
    }
  }

  console.info("Receptionist account and specialty teams are ready.");
}

main()
  .catch((error: unknown) => {
    if (error instanceof Error) {
      console.error("Could not seed the receptionist account:", error.message);
    } else {
      console.error("Could not seed the receptionist account.");
    }

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
