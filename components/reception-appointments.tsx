"use client";

import { useActionState, useState } from "react";
import {
  ArrowDownAZ,
  CalendarDays,
  Eye,
  Search,
  Stethoscope,
  X,
} from "lucide-react";
import {
  manageAppointment,
  type ReceptionAppointmentActionState,
} from "@/app/actions/reception-appointments";
import { Button } from "@/components/ui/button";
import {
  formatClinicDateTime,
  formatClinicTimestamp,
} from "@/lib/appointment-utils";

type AppointmentStatus = "SCHEDULED" | "CANCELLED" | "COMPLETED";
type AppointmentSort = "DATE_DESC" | "DATE_ASC" | "SPECIALTY_ASC" | "SPECIALTY_DESC";

export interface ReceptionAppointment {
  id: number;
  startsAt: string;
  createdAt: string;
  cancelledAt: string | null;
  status: AppointmentStatus;
  description: string | null;
  patient: {
    fullName: string;
    phone: string;
  };
  doctor: {
    name: string;
    specialty: string;
  };
}

const statusDetails: Record<
  AppointmentStatus,
  { label: string; className: string }
> = {
  SCHEDULED: {
    label: "Confirmée — à effectuer",
    className: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  },
  CANCELLED: {
    label: "Annulée",
    className: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  },
  COMPLETED: {
    label: "Effectuée",
    className: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
  },
};

function ReceptionAppointmentRow({
  appointment,
  onDetails,
}: {
  appointment: ReceptionAppointment;
  onDetails: () => void;
}) {
  const [state, formAction, pending] = useActionState<
    ReceptionAppointmentActionState,
    FormData
  >(manageAppointment, undefined);
  const status = statusDetails[appointment.status];

  return (
    <tr>
      <td className="px-4 py-3">
        <p className="font-medium">{appointment.patient.fullName}</p>
        <p className="text-xs text-muted-foreground">{appointment.patient.phone}</p>
      </td>
      <td className="px-4 py-3">
        <p>{appointment.doctor.specialty}</p>
        <p className="text-xs text-muted-foreground">{appointment.doctor.name}</p>
      </td>
      <td className="whitespace-nowrap px-4 py-3">
        {formatClinicDateTime(appointment.startsAt)}
      </td>
      <td className="px-4 py-3">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
        >
          {status.label}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={onDetails}>
            <Eye className="mr-1.5 size-4" aria-hidden="true" />
            Consulter
          </Button>
          <form action={formAction} className="flex flex-wrap gap-2">
            <input type="hidden" name="appointmentId" value={appointment.id} />
            {appointment.status === "SCHEDULED" && (
              <>
                <Button
                  type="submit"
                  name="action"
                  value="complete"
                  size="sm"
                  disabled={pending}
                >
                  Marquer effectuée
                </Button>
                <Button
                  type="submit"
                  name="action"
                  value="cancel"
                  size="sm"
                  variant="destructive"
                  disabled={pending}
                >
                  Désapprouver
                </Button>
              </>
            )}
            {appointment.status === "CANCELLED" && (
              <Button
                type="submit"
                name="action"
                value="restore"
                size="sm"
                disabled={pending}
              >
                Approuver / réactiver
              </Button>
            )}
            {appointment.status === "COMPLETED" && (
              <Button
                type="submit"
                name="action"
                value="reopen"
                size="sm"
                variant="outline"
                disabled={pending}
              >
                Marquer non effectuée
              </Button>
            )}
          </form>
        </div>
        {state?.message && (
          <p
            role={state.success ? "status" : "alert"}
            className={`mt-2 text-xs ${
              state.success ? "text-green-700" : "text-destructive"
            }`}
          >
            {state.message}
          </p>
        )}
      </td>
    </tr>
  );
}

function AppointmentDetails({
  appointment,
  onClose,
}: {
  appointment: ReceptionAppointment;
  onClose: () => void;
}) {
  const status = statusDetails[appointment.status];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-neutral-950/60 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="reception-appointment-title"
        className="my-auto w-full max-w-xl rounded-2xl bg-background p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>
              {status.label}
            </span>
            <h2 id="reception-appointment-title" className="mt-4 text-2xl font-semibold">
              Détails de la réservation
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-muted-foreground hover:bg-muted"
            aria-label="Fermer"
          >
            <X className="size-5" />
          </button>
        </div>

        <dl className="mt-6 grid gap-4 rounded-xl bg-muted/60 p-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Patient</dt>
            <dd className="mt-1 font-medium">{appointment.patient.fullName}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Téléphone</dt>
            <dd className="mt-1 font-medium">{appointment.patient.phone}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Spécialité</dt>
            <dd className="mt-1 font-medium">{appointment.doctor.specialty}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Équipe médicale</dt>
            <dd className="mt-1 font-medium">{appointment.doctor.name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Date et heure</dt>
            <dd className="mt-1 font-medium">{formatClinicDateTime(appointment.startsAt)}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Réservée le</dt>
            <dd className="mt-1 font-medium">{formatClinicTimestamp(appointment.createdAt)}</dd>
          </div>
          {appointment.cancelledAt && (
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Annulée le</dt>
              <dd className="mt-1 font-medium">{formatClinicTimestamp(appointment.cancelledAt)}</dd>
            </div>
          )}
          <div className="sm:col-span-2">
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Description</dt>
            <dd className="mt-1 whitespace-pre-wrap font-medium">
              {appointment.description || "Aucune description renseignée."}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Fermer
          </Button>
        </div>
      </section>
    </div>
  );
}

export default function ReceptionAppointments({
  appointments,
}: {
  appointments: ReceptionAppointment[];
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | AppointmentStatus>("ALL");
  const [specialtyFilter, setSpecialtyFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [sort, setSort] = useState<AppointmentSort>("DATE_DESC");
  const [selected, setSelected] = useState<ReceptionAppointment | null>(null);

  const specialties = Array.from(
    new Set(appointments.map(({ doctor }) => doctor.specialty)),
  ).sort((first, second) =>
    first.localeCompare(second, "fr", { sensitivity: "base" }),
  );
  const normalizedQuery = query.trim().toLocaleLowerCase("fr");
  const filteredAppointments = appointments
    .filter((appointment) => {
      const matchesStatus =
        statusFilter === "ALL" || appointment.status === statusFilter;
      const matchesSpecialty =
        specialtyFilter === "ALL" ||
        appointment.doctor.specialty === specialtyFilter;
      const matchesDate =
        !dateFilter || appointment.startsAt.slice(0, 10) === dateFilter;
      const searchable = [
        appointment.patient.fullName,
        appointment.patient.phone,
        appointment.doctor.specialty,
        appointment.doctor.name,
        appointment.description ?? "",
      ]
        .join(" ")
        .toLocaleLowerCase("fr");

      return (
        matchesStatus &&
        matchesSpecialty &&
        matchesDate &&
        (!normalizedQuery || searchable.includes(normalizedQuery))
      );
    })
    .sort((first, second) => {
      if (sort === "SPECIALTY_ASC" || sort === "SPECIALTY_DESC") {
        const specialtyOrder = first.doctor.specialty.localeCompare(
          second.doctor.specialty,
          "fr",
          { sensitivity: "base" },
        );
        if (specialtyOrder !== 0) {
          return sort === "SPECIALTY_ASC" ? specialtyOrder : -specialtyOrder;
        }
      }

      const dateOrder =
        new Date(first.startsAt).getTime() - new Date(second.startsAt).getTime();
      return sort === "DATE_ASC" ? dateOrder : -dateOrder;
    });

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6">
      <section>
        <p className="text-sm font-medium text-primary">Espace réception</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Gestion des réservations
        </h1>
        <p className="mt-2 text-muted-foreground">
          Consultez, filtrez et mettez à jour les rendez-vous de tous les patients.
          Les réservations sont confirmées automatiquement à leur création.
        </p>
      </section>

      <section className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-2 xl:grid-cols-[1fr_220px_200px_220px_220px]">
        <label className="relative block">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="sr-only">Rechercher un patient ou une spécialité</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Patient, téléphone, spécialité…"
            className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <label className="block">
          <span className="sr-only">Filtrer par statut</span>
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as "ALL" | AppointmentStatus)
            }
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="ALL">Tous les statuts</option>
            <option value="SCHEDULED">Confirmées — à effectuer</option>
            <option value="CANCELLED">Annulées</option>
            <option value="COMPLETED">Effectuées</option>
          </select>
        </label>
        <label className="relative block">
          <Stethoscope
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="sr-only">Afficher une spécialité</span>
          <select
            value={specialtyFilter}
            onChange={(event) => setSpecialtyFilter(event.target.value)}
            className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm"
          >
            <option value="ALL">Toutes les spécialités</option>
            {specialties.map((specialty) => (
              <option key={specialty} value={specialty}>
                {specialty}
              </option>
            ))}
          </select>
        </label>
        <label className="relative block">
          <CalendarDays
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="sr-only">Filtrer par date de rendez-vous</span>
          <input
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm"
          />
        </label>
        <label className="relative block">
          <ArrowDownAZ
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="sr-only">Trier les réservations</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as AppointmentSort)}
            className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm"
          >
            <option value="DATE_DESC">Date — plus récentes d’abord</option>
            <option value="DATE_ASC">Date — plus anciennes d’abord</option>
            <option value="SPECIALTY_ASC">Spécialité — A à Z</option>
            <option value="SPECIALTY_DESC">Spécialité — Z à A</option>
          </select>
        </label>
      </section>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {filteredAppointments.length} réservation
        {filteredAppointments.length === 1 ? "" : "s"} affichée
        {filteredAppointments.length === 1 ? "" : "s"} sur {appointments.length}.
      </p>

      {filteredAppointments.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          Aucune réservation ne correspond à ces filtres.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="border-b bg-muted/50 text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Patient</th>
                <th scope="col" className="px-4 py-3 font-medium">Spécialité</th>
                <th scope="col" className="px-4 py-3 font-medium">Date et heure</th>
                <th scope="col" className="px-4 py-3 font-medium">Statut</th>
                <th scope="col" className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredAppointments.map((appointment) => (
                <ReceptionAppointmentRow
                  key={appointment.id}
                  appointment={appointment}
                  onDetails={() => setSelected(appointment)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <AppointmentDetails
          appointment={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </main>
  );
}
