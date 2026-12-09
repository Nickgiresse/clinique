"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { SERVICES } from "@/data/services";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export type ScheduleActionState =
  | { message: string; success: boolean }
  | undefined;

const timePattern = /^(?:0[89]|1[0-7]):(?:00|30)$/;
const validEndTimePattern = /^(?:(?:0[89]|1[0-7]):(?:00|30)|18:00)$/;
const validDoctorId = z.coerce.number().int().positive();

function timeInMinutes(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

export async function saveWeeklySchedule(
  _previousState: ScheduleActionState,
  formData: FormData,
): Promise<ScheduleActionState> {
  await requireRole("RECEPTIONIST");

  const doctorId = validDoctorId.safeParse(formData.get("doctorId"));
  if (!doctorId.success) {
    return { message: "Équipe médicale invalide.", success: false };
  }

  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId.data },
    select: { id: true, specialty: true },
  });
  if (!doctor || !SERVICES.some((service) => service.title === doctor.specialty)) {
    return {
      message: "Cette équipe médicale ou sa spécialité n’existe pas.",
      success: false,
    };
  }

  const hours: Array<{
    doctorId: number;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  }> = [];

  for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek += 1) {
    if (formData.get(`day-${dayOfWeek}-available`) !== "on") continue;

    const startTime = formData.get(`day-${dayOfWeek}-start`);
    const endTime = formData.get(`day-${dayOfWeek}-end`);
    if (
      typeof startTime !== "string" ||
      typeof endTime !== "string" ||
      !timePattern.test(startTime) ||
      !validEndTimePattern.test(endTime) ||
      timeInMinutes(endTime) <= timeInMinutes(startTime)
    ) {
      return {
        message:
          "Vérifiez les horaires : ils doivent être compris entre 08 h et 18 h, par tranches de 30 minutes.",
        success: false,
      };
    }

    hours.push({
      doctorId: doctor.id,
      dayOfWeek,
      startTime,
      endTime,
    });
  }

  await prisma.$transaction(async (transaction) => {
    await transaction.workingHours.deleteMany({ where: { doctorId: doctor.id } });
    if (hours.length > 0) {
      await transaction.workingHours.createMany({ data: hours });
    }
  });

  revalidatePath("/dashboard/clinique");
  revalidatePath("/dashboard/clinique/reservations");
  revalidatePath("/dashboard/clinique/disponibilites");
  revalidatePath("/dashboard/patient");

  return {
    message: "Les disponibilités hebdomadaires ont été enregistrées.",
    success: true,
  };
}
