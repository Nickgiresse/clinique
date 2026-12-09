import { Suspense } from "react";
import ReceptionAppointments from "@/components/reception-appointments";
import { ApplicationShell1 } from "@/components/application-shell1";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

async function ReceptionAppointmentsContent() {
  const user = await requireRole("RECEPTIONIST");
  const appointments = await prisma.appointment.findMany({
    orderBy: [{ startsAt: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      startsAt: true,
      createdAt: true,
      cancelledAt: true,
      status: true,
      description: true,
      patient: { select: { fullName: true, phone: true } },
      doctor: { select: { name: true, specialty: true } },
    },
  });

  return (
    <ApplicationShell1
      className="min-h-screen"
      user={{ name: user.name, email: user.email }}
      activeHref="/dashboard/clinique/reservations"
    >
      <ReceptionAppointments
        appointments={appointments.map((appointment) => ({
          ...appointment,
          startsAt: appointment.startsAt.toISOString(),
          createdAt: appointment.createdAt.toISOString(),
          cancelledAt: appointment.cancelledAt?.toISOString() ?? null,
        }))}
      />
    </ApplicationShell1>
  );
}

export default function ClinicReservationsPage() {
  return (
    <Suspense fallback={null}>
      <ReceptionAppointmentsContent />
    </Suspense>
  );
}
