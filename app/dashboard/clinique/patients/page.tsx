import { Suspense } from "react";
import ReceptionPatients from "@/components/reception-patients";
import { ApplicationShell1 } from "@/components/application-shell1";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

async function ReceptionPatientsContent() {
  const user = await requireRole("RECEPTIONIST");
  const patients = await prisma.patient.findMany({
    orderBy: { fullName: "asc" },
    select: {
      id: true,
      fullName: true,
      phone: true,
      createdAt: true,
      user: { select: { email: true } },
      _count: { select: { appointments: true } },
    },
  });

  return (
    <ApplicationShell1
      className="min-h-screen"
      user={{ name: user.name, email: user.email }}
      activeHref="/dashboard/clinique/patients"
    >
      <ReceptionPatients
        patients={patients.map((patient) => ({
          id: patient.id,
          fullName: patient.fullName,
          phone: patient.phone,
          createdAt: patient.createdAt.toISOString(),
          email: patient.user?.email ?? null,
          appointmentCount: patient._count.appointments,
        }))}
      />
    </ApplicationShell1>
  );
}

export default function ClinicPatientsPage() {
  return (
    <Suspense fallback={null}>
      <ReceptionPatientsContent />
    </Suspense>
  );
}
