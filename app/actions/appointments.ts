"use server";

import { AppointmentStatus, Prisma } from "@prisma/client";
import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/dal";
import { clinicDateTime, getClinicDateParts, isValidClinicDate } from "@/lib/appointment-utils";
import { SERVICES } from "@/data/services";
import { z } from "zod";

const serviceSlugs = SERVICES.map((service) => service.slug) as [
  string,
  ...string[],
];

const AppointmentSchema = z.object({
  serviceSlug: z.enum(serviceSlugs, {
    error: "Choisissez une spécialité.",
  }),
  date: z.string().refine(isValidClinicDate, "Choisissez une date valide."),
  time: z
    .string()
    .regex(/^(?:0[89]|1[0-7]):(?:00|30)$/, "Choisissez un créneau valide.")
    .refine(
      (time) => {
        const [hour, minute] = time.split(":").map(Number);
        const minutes = hour * 60 + minute;
        return minutes < 12 * 60 || minutes >= 13 * 60;
      },
      "Aucun rendez-vous n'est possible pendant la pause de 12 h à 13 h.",
    ),
  description: z
    .string()
    .trim()
    .max(1000, "La description ne peut pas dépasser 1 000 caractères."),
});

export type AppointmentActionState =
  | { errors?: Record<string, string>; message?: string }
  | undefined;

export interface AppointmentSlot {
  start: string;
  end: string;
  available: boolean;
}

function getService(serviceSlug: string) {
  return SERVICES.find((service) => service.slug === serviceSlug);
}

function getTimeInMinutes(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

async function getWorkingHours(doctorId: number, date: string) {
  const day = clinicDateTime(date, "00:00");
  if (!day) return [];

  return prisma.workingHours.findMany({
    where: { doctorId, dayOfWeek: day.getUTCDay() },
    select: { startTime: true, endTime: true },
  });
}

function isWithinWorkingHours(
  time: string,
  workingHours: Array<{ startTime: string; endTime: string }>,
) {
  const start = getTimeInMinutes(time);
  const end = start + 30;
  return workingHours.some(
    (hours) =>
      start >= getTimeInMinutes(hours.startTime) &&
      end <= getTimeInMinutes(hours.endTime),
  );
}

function getDailyOperationKey(
  patientId: number,
  specialty: string,
  date: string,
) {
  return createHash("sha256")
    .update(`${patientId}|${specialty}|${date}`)
    .digest("hex");
}

function getFormErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    errors[field] ??= issue.message;
  }
  return errors;
}

async function getPatientContext() {
  const user = await requireRole("PATIENT");
  if (!user.patient) {
    throw new Error("Le compte patient n'est associé à aucun dossier patient.");
  }
  return user.patient;
}

async function findServiceDoctor(serviceSlug: string) {
  const service = getService(serviceSlug);
  if (!service) return null;

  return prisma.doctor.findFirst({
    where: { specialty: service.title },
    orderBy: { id: "asc" },
    select: { id: true, slotMinutes: true, name: true, specialty: true },
  });
}

export async function getAvailableSlots(
  serviceSlug: string,
  date: string,
  appointmentId?: number,
): Promise<{ slots: AppointmentSlot[]; error?: string }> {
  const patient = await getPatientContext();
  const service = getService(serviceSlug);

  if (!service || !isValidClinicDate(date)) {
    return { slots: [], error: "Spécialité ou date invalide." };
  }

  if (date !== getClinicDateParts().date) {
    return {
      slots: [],
      error: "Les réservations sont disponibles uniquement pour aujourd'hui.",
    };
  }

  const doctor = await findServiceDoctor(serviceSlug);
  if (!doctor) {
    return {
      slots: [],
      error: "Aucune équipe n'est configurée pour cette spécialité.",
    };
  }

  const workingHours = await getWorkingHours(doctor.id, date);
  if (workingHours.length === 0) {
    return {
      slots: [],
      error: "Cette équipe n’est pas disponible le jour sélectionné.",
    };
  }

  const dayStart = clinicDateTime(date, "00:00");
  if (!dayStart) return { slots: [], error: "Date invalide." };
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
  const existingDailyReservation = await prisma.appointment.findFirst({
    where: {
      patientId: patient.id,
      status: AppointmentStatus.SCHEDULED,
      startsAt: { gte: dayStart, lt: dayEnd },
      doctor: { specialty: doctor.specialty },
      ...(appointmentId ? { id: { not: appointmentId } } : {}),
    },
    select: { id: true },
  });

  if (existingDailyReservation) {
    return {
      slots: [],
      error:
        "Vous avez déjà une réservation active pour cette spécialité aujourd'hui.",
    };
  }

  let excludedAppointmentId: number | undefined;
  if (appointmentId) {
    const appointment = await prisma.appointment.findFirst({
      where: {
        id: appointmentId,
        patientId: patient.id,
        status: AppointmentStatus.SCHEDULED,
        doctorId: doctor.id,
      },
      select: { id: true },
    });
    excludedAppointmentId = appointment?.id;
  }

  const appointments = await prisma.appointment.findMany({
    where: {
      doctorId: doctor.id,
      status: AppointmentStatus.SCHEDULED,
      startsAt: { gte: dayStart, lt: dayEnd },
      ...(excludedAppointmentId
        ? { id: { not: excludedAppointmentId } }
        : {}),
    },
    select: { startsAt: true },
  });

  const bookedTimes = new Set(
    appointments.map(({ startsAt }) =>
      `${String(startsAt.getUTCHours()).padStart(2, "0")}:${String(startsAt.getUTCMinutes()).padStart(2, "0")}`,
    ),
  );
  const clinicNow = getClinicDateParts();
  const slots: AppointmentSlot[] = [];

  for (let minutes = 8 * 60; minutes < 18 * 60; minutes += 30) {
    if (minutes >= 12 * 60 && minutes < 13 * 60) continue;

    const hour = Math.floor(minutes / 60);
    const minute = minutes % 60;
    const nextMinutes = minutes + 30;
    const start = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    const end = `${String(Math.floor(nextMinutes / 60)).padStart(2, "0")}:${String(nextMinutes % 60).padStart(2, "0")}`;
    const slotDateTime = clinicDateTime(date, start);
    const isWithinSchedule = isWithinWorkingHours(start, workingHours);
    const isInFuture =
      date > clinicNow.date ||
      (date === clinicNow.date &&
        slotDateTime !== null &&
        slotDateTime > clinicNow.wallClock);

    slots.push({
      start,
      end,
      available: isWithinSchedule && isInFuture && !bookedTimes.has(start),
    });
  }

  return { slots };
}

async function saveAppointment(
  formData: FormData,
  appointmentId?: number,
): Promise<AppointmentActionState> {
  const patient = await getPatientContext();
  const parsed = AppointmentSchema.safeParse({
    serviceSlug: formData.get("serviceSlug"),
    date: formData.get("date"),
    time: formData.get("time"),
    description: formData.get("description") ?? "",
  });

  if (!parsed.success) return { errors: getFormErrors(parsed.error) };

  const startsAt = clinicDateTime(parsed.data.date, parsed.data.time);
  const clinicNow = getClinicDateParts();
  if (parsed.data.date !== clinicNow.date) {
    return {
      message: "Les réservations sont disponibles uniquement pour aujourd'hui.",
    };
  }
  if (!startsAt || startsAt <= clinicNow.wallClock) {
    return { message: "Choisissez un créneau encore disponible aujourd'hui." };
  }

  const doctor = await findServiceDoctor(parsed.data.serviceSlug);
  if (!doctor) {
    return {
      message: "Aucune équipe n'est configurée pour cette spécialité.",
    };
  }

  const workingHours = await getWorkingHours(doctor.id, parsed.data.date);
  if (!isWithinWorkingHours(parsed.data.time, workingHours)) {
    return {
      message: "Cette équipe n’est pas disponible à l’horaire sélectionné.",
    };
  }

  const slotKey = `${doctor.id}|${startsAt.toISOString()}`;
  const dailyOperationKey = getDailyOperationKey(
    patient.id,
    doctor.specialty,
    parsed.data.date,
  );
  const dayStart = clinicDateTime(parsed.data.date, "00:00");
  if (!dayStart) return { message: "Date invalide." };
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
  const existingDailyReservation = await prisma.appointment.findFirst({
    where: {
      patientId: patient.id,
      status: AppointmentStatus.SCHEDULED,
      startsAt: { gte: dayStart, lt: dayEnd },
      doctor: { specialty: doctor.specialty },
      ...(appointmentId !== undefined ? { id: { not: appointmentId } } : {}),
    },
    select: { id: true },
  });

  if (existingDailyReservation) {
    return {
      message:
        "Vous avez déjà une réservation active pour cette spécialité aujourd'hui. Annulez-la avant d'en prendre une autre.",
    };
  }

  try {
    if (appointmentId !== undefined) {
      const currentAppointment = await prisma.appointment.findFirst({
        where: {
          id: appointmentId,
          patientId: patient.id,
          status: AppointmentStatus.SCHEDULED,
          startsAt: { gt: clinicNow.wallClock },
        },
        select: { id: true },
      });

      if (!currentAppointment) {
        return {
          message: "Cette réservation ne peut plus être modifiée.",
        };
      }

      await prisma.appointment.update({
        where: { id: currentAppointment.id },
        data: {
          doctorId: doctor.id,
          startsAt,
          description: parsed.data.description || null,
          slotKey,
          dailyOperationKey,
        },
      });
    } else {
      await prisma.appointment.create({
        data: {
          doctorId: doctor.id,
          patientId: patient.id,
          startsAt,
          description: parsed.data.description || null,
          slotKey,
          dailyOperationKey,
        },
      });
    }
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        message:
          "Ce créneau ou cette spécialité vient d'être réservé entre-temps. Actualisez les disponibilités.",
      };
    }
    throw error;
  }

  revalidatePath("/dashboard/patient");
  redirect("/dashboard/patient");
}

export async function createAppointment(
  _previousState: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  return saveAppointment(formData);
}

export async function updateAppointment(
  _previousState: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const appointmentId = Number(formData.get("appointmentId"));
  if (!Number.isSafeInteger(appointmentId) || appointmentId < 1) {
    return { message: "Réservation invalide." };
  }

  return saveAppointment(formData, appointmentId);
}

export async function cancelAppointment(formData: FormData) {
  const patient = await getPatientContext();
  const appointmentId = Number(formData.get("appointmentId"));
  if (!Number.isSafeInteger(appointmentId) || appointmentId < 1) {
    throw new Error("Réservation invalide.");
  }

  const clinicNow = getClinicDateParts();
  const result = await prisma.appointment.updateMany({
    where: {
      id: appointmentId,
      patientId: patient.id,
      status: AppointmentStatus.SCHEDULED,
      startsAt: { gt: clinicNow.wallClock },
    },
    data: {
      status: AppointmentStatus.CANCELLED,
      cancelledAt: new Date(),
      slotKey: null,
      dailyOperationKey: null,
    },
  });

  if (result.count !== 1) {
    throw new Error(
      "Cette réservation ne peut plus être annulée ou n'existe pas.",
    );
  }

  revalidatePath("/dashboard/patient");
  redirect("/dashboard/patient");
}
