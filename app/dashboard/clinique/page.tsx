import { Suspense } from "react";
import {
  CalendarDays,
  CalendarRange,
  CalendarSearch,
  Clock3,
  Users,
} from "lucide-react";
import type { AppointmentStatus } from "@prisma/client";
import { ApplicationShell1 } from "@/components/application-shell1";
import { getClinicDateParts, clinicDateTime, formatClinicDateTime } from "@/lib/appointment-utils";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

function dayString(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getDateRanges() {
  const today = getClinicDateParts().date;
  const todayDate = new Date(`${today}T00:00:00.000Z`);
  const dayOfWeek = todayDate.getUTCDay();
  const monday = new Date(todayDate);
  monday.setUTCDate(todayDate.getUTCDate() - ((dayOfWeek + 6) % 7));
  const firstOfMonth = new Date(
    Date.UTC(todayDate.getUTCFullYear(), todayDate.getUTCMonth(), 1),
  );
  const firstOfNextMonth = new Date(
    Date.UTC(todayDate.getUTCFullYear(), todayDate.getUTCMonth() + 1, 1),
  );

  return {
    todayStart: clinicDateTime(today, "00:00")!,
    tomorrowStart: clinicDateTime(
      dayString(new Date(todayDate.getTime() + 24 * 60 * 60 * 1000)),
      "00:00",
    )!,
    weekStart: clinicDateTime(dayString(monday), "00:00")!,
    nextWeekStart: clinicDateTime(
      dayString(new Date(monday.getTime() + 7 * 24 * 60 * 60 * 1000)),
      "00:00",
    )!,
    monthStart: clinicDateTime(dayString(firstOfMonth), "00:00")!,
    nextMonthStart: clinicDateTime(dayString(firstOfNextMonth), "00:00")!,
  };
}

const appointmentStatusLabels: Record<AppointmentStatus, string> = {
  SCHEDULED: "Confirmé — à effectuer",
  CANCELLED: "Annulé",
  COMPLETED: "Effectué",
};

const appointmentStatusStyles: Record<AppointmentStatus, string> = {
  SCHEDULED: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  CANCELLED: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  COMPLETED: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
};

async function ClinicDashboardContent() {
  const user = await requireRole("RECEPTIONIST");
  const ranges = getDateRanges();

  const [patientCount, todayGroups, weekGroups, monthGroups, recentAppointments] =
    await Promise.all([
      prisma.patient.count(),
      prisma.appointment.groupBy({
        by: ["status"],
        where: {
          startsAt: { gte: ranges.todayStart, lt: ranges.tomorrowStart },
        },
        _count: { _all: true },
      }),
      prisma.appointment.groupBy({
        by: ["status"],
        where: { startsAt: { gte: ranges.weekStart, lt: ranges.nextWeekStart } },
        _count: { _all: true },
      }),
      prisma.appointment.groupBy({
        by: ["status"],
        where: { startsAt: { gte: ranges.monthStart, lt: ranges.nextMonthStart } },
        _count: { _all: true },
      }),
      prisma.appointment.findMany({
        orderBy: { startsAt: "desc" },
        take: 8,
        select: {
          id: true,
          startsAt: true,
          status: true,
          patient: { select: { fullName: true, phone: true } },
          doctor: { select: { specialty: true } },
        },
      }),
    ]);

  const periodStats = [
    { label: "Aujourd’hui", groups: todayGroups, icon: CalendarDays },
    { label: "Cette semaine", groups: weekGroups, icon: CalendarRange },
    { label: "Ce mois-ci", groups: monthGroups, icon: CalendarSearch },
  ].map(({ label, groups, icon }) => ({
    label,
    icon,
    counts: new Map(groups.map(({ status, _count }) => [status, _count._all])),
    total: groups.reduce((sum, { _count }) => sum + _count._all, 0),
  }));

  return (
    <ApplicationShell1
      className="min-h-screen"
      user={{ name: user.name, email: user.email }}
      activeHref="/dashboard/clinique"
    >
      <main className="mx-auto w-full max-w-7xl space-y-8">
        <section>
          <p className="text-sm font-medium text-primary">Espace réception</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Vue d’ensemble
          </h1>
          <p className="mt-2 text-muted-foreground">
            Bienvenue, {user.name}. Voici l’activité de la clinique.
          </p>
        </section>

        <section
          aria-label="Statistiques de la clinique"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Patients inscrits</p>
              <Users className="size-5 text-primary" aria-hidden="true" />
            </div>
            <p className="mt-3 text-3xl font-semibold">{patientCount}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Nombre total de dossiers patients
            </p>
          </div>
          {periodStats.map(({ label, total, icon: Icon }) => (
            <div key={label} className="rounded-xl border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{label}</p>
                <Icon className="size-5 text-primary" aria-hidden="true" />
              </div>
              <p className="mt-3 text-3xl font-semibold">{total}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Tous statuts confondus
              </p>
            </div>
          ))}
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Statuts par période</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              L’application distingue les rendez-vous confirmés, annulés et effectués.
              Elle ne définit pas de statut distinct « rejeté ».
            </p>
          </div>
          <div className="overflow-x-auto rounded-xl border bg-card">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b bg-muted/50 text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Période</th>
                  <th scope="col" className="px-4 py-3 font-medium">Confirmés / à effectuer</th>
                  <th scope="col" className="px-4 py-3 font-medium">Annulés</th>
                  <th scope="col" className="px-4 py-3 font-medium">Effectués</th>
                  <th scope="col" className="px-4 py-3 font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {periodStats.map(({ label, total, counts }) => (
                  <tr key={label}>
                    <th scope="row" className="px-4 py-3 font-medium">{label}</th>
                    <td className="px-4 py-3">{counts.get("SCHEDULED") ?? 0}</td>
                    <td className="px-4 py-3">{counts.get("CANCELLED") ?? 0}</td>
                    <td className="px-4 py-3">{counts.get("COMPLETED") ?? 0}</td>
                    <td className="px-4 py-3 font-semibold">{total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Rendez-vous récents</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Les huit derniers rendez-vous enregistrés, du plus récent au plus ancien.
            </p>
          </div>
          {recentAppointments.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              Aucun rendez-vous n’a encore été réservé.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border bg-card">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b bg-muted/50 text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Patient</th>
                    <th scope="col" className="px-4 py-3 font-medium">Spécialité</th>
                    <th scope="col" className="px-4 py-3 font-medium">Date et heure</th>
                    <th scope="col" className="px-4 py-3 font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {recentAppointments.map((appointment) => (
                    <tr key={appointment.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium">{appointment.patient.fullName}</p>
                        <p className="text-xs text-muted-foreground">
                          {appointment.patient.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3">{appointment.doctor.specialty}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-2">
                          <Clock3 className="size-4 text-muted-foreground" aria-hidden="true" />
                          {formatClinicDateTime(appointment.startsAt)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${appointmentStatusStyles[appointment.status]}`}
                        >
                          {appointmentStatusLabels[appointment.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </ApplicationShell1>
  );
}

export default function ClinicDashboardPage() {
  return (
    <Suspense fallback={null}>
      <ClinicDashboardContent />
    </Suspense>
  );
}
