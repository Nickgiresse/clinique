"use server";

import { AppointmentStatus, Prisma } from "@prisma/client";
import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export type ReceptionAppointmentActionState =
  | { message: string; success: boolean }
  | undefined;

const appointmentIdFrom = (formData: FormData) => {
  const appointmentId = Number(formData.get("appointmentId"));
  return Number.isSafeInteger(appointmentId) && appointmentId > 0
    ? appointmentId
    : null;
};

function getDailyOperationKey(
  patientId: number,
  specialty: string,
  startsAt: Date,
) {
  const date = startsAt.toISOString().slice(0, 10);
  return createHash("sha256")
    .update(`${patientId}|${specialty}|${date}`)
    .digest("hex");
}

function refreshReceptionPages() {
  revalidatePath("/dashboard/clinique");
  revalidatePath("/dashboard/clinique/reservations");
  revalidatePath("/dashboard/patient");
}

export async function manageAppointment(
  _previousState: ReceptionAppointmentActionState,
  formData: FormData,
): Promise<ReceptionAppointmentActionState> {
  await requireRole("RECEPTIONIST");

  const appointmentId = appointmentIdFrom(formData);
  const action = formData.get("action");
  if (!appointmentId || typeof action !== "string") {
    return { message: "La réservation ou l’action est invalide.", success: false };
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    select: {
      id: true,
      doctorId: true,
      patientId: true,
      startsAt: true,
      status: true,
      doctor: { select: { specialty: true } },
    },
  });
  if (!appointment) {
    return { message: "Cette réservation n’existe plus.", success: false };
  }

  try {
    let updated = 0;
    let successMessage = "";

    if (action === "cancel" && appointment.status === AppointmentStatus.SCHEDULED) {
      const result = await prisma.appointment.updateMany({
        where: { id: appointmentId, status: AppointmentStatus.SCHEDULED },
        data: {
          status: AppointmentStatus.CANCELLED,
          cancelledAt: new Date(),
          slotKey: null,
          dailyOperationKey: null,
        },
      });
      updated = result.count;
      successMessage = "La réservation a été annulée.";
    } else if (
      action === "restore" &&
      appointment.status === AppointmentStatus.CANCELLED
    ) {
      const result = await prisma.appointment.updateMany({
        where: { id: appointmentId, status: AppointmentStatus.CANCELLED },
        data: {
          status: AppointmentStatus.SCHEDULED,
          cancelledAt: null,
          slotKey: `${appointment.doctorId}|${appointment.startsAt.toISOString()}`,
          dailyOperationKey: getDailyOperationKey(
            appointment.patientId,
            appointment.doctor.specialty,
            appointment.startsAt,
          ),
        },
      });
      updated = result.count;
      successMessage = "La réservation a été réactivée et confirmée.";
    } else if (
      action === "complete" &&
      appointment.status === AppointmentStatus.SCHEDULED
    ) {
      const result = await prisma.appointment.updateMany({
        where: { id: appointmentId, status: AppointmentStatus.SCHEDULED },
        data: { status: AppointmentStatus.COMPLETED },
      });
      updated = result.count;
      successMessage = "La réservation est marquée comme effectuée.";
    } else if (
      action === "reopen" &&
      appointment.status === AppointmentStatus.COMPLETED
    ) {
      const result = await prisma.appointment.updateMany({
        where: { id: appointmentId, status: AppointmentStatus.COMPLETED },
        data: { status: AppointmentStatus.SCHEDULED },
      });
      updated = result.count;
      successMessage = "La réservation est de nouveau marquée à effectuer.";
    } else {
      return {
        message: "Cette action n’est pas disponible pour le statut actuel.",
        success: false,
      };
    }

    if (updated !== 1) {
      return {
        message: "Le statut a changé entre-temps. Actualisez la page.",
        success: false,
      };
    }

    refreshReceptionPages();
    return { message: successMessage, success: true };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        message:
          "Impossible de réactiver cette réservation : le créneau ou la limite quotidienne est déjà utilisé.",
        success: false,
      };
    }
    throw error;
  }
}
