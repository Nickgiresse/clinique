import { Suspense } from "react";
import { CalendarClock } from "lucide-react";
import WeeklySchedule from "@/components/weekly-schedule";
import { ApplicationShell1 } from "@/components/application-shell1";
import { SERVICES } from "@/data/services";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

async function WeeklyAvailabilityContent() {
  const user = await requireRole("RECEPTIONIST");
  const doctors = await prisma.doctor.findMany({
    where: { specialty: { in: SERVICES.map((service) => service.title) } },
    orderBy: [{ specialty: "asc" }, { id: "asc" }],
    select: {
      id: true,
      name: true,
      specialty: true,
      workingHours: {
        orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
        select: {
          dayOfWeek: true,
          startTime: true,
          endTime: true,
        },
      },
    },
  });

  return (
    <ApplicationShell1
      className="min-h-screen"
      user={{ name: user.name, email: user.email }}
      activeHref="/dashboard/clinique/disponibilites"
    >
      <main className="mx-auto w-full max-w-5xl space-y-6">
        <section>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-3 text-primary">
              <CalendarClock className="size-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-primary">Espace réception</p>
              <h1 className="text-3xl font-semibold tracking-tight">
                Disponibilités hebdomadaires
              </h1>
            </div>
          </div>
          <p className="mt-3 text-muted-foreground">
            Indiquez les jours de présence et les horaires de chaque équipe. Ce
            planning se répète chaque semaine et détermine les créneaux proposés
            aux patients.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Les heures sont définies par tranches de 30 minutes, entre 08 h et
            18 h. La pause de 12 h à 13 h reste exclue automatiquement. Un jour
            décoché est considéré comme un jour d’absence.
          </p>
        </section>

        <WeeklySchedule doctors={doctors} />
      </main>
    </ApplicationShell1>
  );
}

export default function ClinicAvailabilityPage() {
  return (
    <Suspense fallback={null}>
      <WeeklyAvailabilityContent />
    </Suspense>
  );
}
