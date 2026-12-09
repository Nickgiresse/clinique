"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export type PatientUpdateActionState =
  | { message: string; success: boolean }
  | undefined;

const PatientUpdateSchema = z.object({
  patientId: z.coerce.number().int().positive(),
  fullName: z
    .string()
    .trim()
    .min(2, "Le nom doit contenir au moins 2 caractères.")
    .max(100, "Le nom est trop long."),
  phone: z
    .string()
    .trim()
    .min(8, "Le numéro de téléphone est trop court.")
    .max(20, "Le numéro de téléphone est trop long.")
    .regex(/^\+?[0-9\s().-]+$/, "Numéro de téléphone invalide."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Adresse email invalide.")
    .optional()
    .or(z.literal("")),
});

export async function updatePatientInformation(
  _previousState: PatientUpdateActionState,
  formData: FormData,
): Promise<PatientUpdateActionState> {
  await requireRole("RECEPTIONIST");

  const parsed = PatientUpdateSchema.safeParse({
    patientId: formData.get("patientId"),
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    email: formData.get("email") ?? "",
  });
  if (!parsed.success) {
    return {
      message: parsed.error.issues[0]?.message ?? "Vérifiez les informations saisies.",
      success: false,
    };
  }

  const { patientId, fullName, phone, email } = parsed.data;
  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
    select: { id: true, userId: true },
  });
  if (!patient) {
    return { message: "Ce dossier patient n’existe plus.", success: false };
  }

  if (patient.userId && !email) {
    return {
      message: "Une adresse email est nécessaire pour le compte patient lié.",
      success: false,
    };
  }
  if (!patient.userId && email) {
    return {
      message: "Ce dossier n’est lié à aucun compte patient : l’email ne peut pas être modifié ici.",
      success: false,
    };
  }

  try {
    await prisma.$transaction(async (transaction) => {
      await transaction.patient.update({
        where: { id: patient.id },
        data: { fullName, phone },
      });

      if (patient.userId && email) {
        await transaction.user.update({
          where: { id: patient.userId },
          data: { name: fullName, email },
        });
      }
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        message: "Cette adresse email est déjà utilisée par un autre compte.",
        success: false,
      };
    }
    throw error;
  }

  revalidatePath("/dashboard/clinique/patients");
  revalidatePath("/dashboard/clinique/reservations");
  revalidatePath("/dashboard/clinique");
  revalidatePath("/dashboard/patient");

  return { message: "Les informations du patient ont été mises à jour.", success: true };
}
