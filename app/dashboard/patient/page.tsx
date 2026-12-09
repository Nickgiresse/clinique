import { Suspense } from "react";
import OrderHistory1 from "@/components/order-history1";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { getClinicDateParts } from "@/lib/appointment-utils";
import { SERVICES } from "@/data/services";

async function PatientDashboardContent() {
  const user = await requireRole("PATIENT");

  if (!user.patient) {
    throw new Error("Le compte patient n'est associé à aucun dossier patient.");
  }

  const appointments = await prisma.appointment.findMany({
    where: { patientId: user.patient.id },
    orderBy: { startsAt: "asc" },
    select: {
      id: true,
      startsAt: true,
      createdAt: true,
      cancelledAt: true,
      status: true,
      description: true,
      doctor: { select: { name: true, specialty: true } },
      queueEntry: { select: { number: true, status: true } },
    },
  });

  return (
    <OrderHistory1
      appointments={appointments.map((appointment) => ({
        ...appointment,
        startsAt: appointment.startsAt.toISOString(),
        createdAt: appointment.createdAt.toISOString(),
        cancelledAt: appointment.cancelledAt?.toISOString() ?? null,
      }))}
      patientName={user.patient.fullName}
      patientPhone={user.patient.phone}
      services={SERVICES.map(({ slug, title }) => ({ slug, title }))}
      today={getClinicDateParts().date}
    />
  );
}

export default function PatientDashboardPage() {
  return (
    <Suspense fallback={null}>
      <PatientDashboardContent />
    </Suspense>
  );
}
