"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  Clock3,
  Plus,
  Stethoscope,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logout } from "@/components/logout";
import {
  cancelAppointment,
  createAppointment,
  getAvailableSlots,
  updateAppointment,
  type AppointmentActionState,
  type AppointmentSlot,
} from "@/app/actions/appointments";
import {
  formatClinicDateTime,
  formatClinicTimestamp,
  getClinicDateParts,
} from "@/lib/appointment-utils";
import { cn } from "cn";

type AppointmentStatus = "SCHEDULED" | "COMPLETED" | "CANCELLED";

interface PatientAppointment {
  id: number;
  startsAt: string;
  createdAt: string;
  cancelledAt: string | null;
  status: AppointmentStatus;
  description: string | null;
  doctor: {
    name: string;
    specialty: string;
  };
  queueEntry: {
    number: number;
    status: string;
  } | null;
}

interface ServiceOption {
  slug: string;
  title: string;
}

interface OrderHistory1Props {
  appointments: PatientAppointment[];
  patientName: string;
  patientPhone: string;
  services: ServiceOption[];
  today: string;
}

const statusDetails: Record<
  AppointmentStatus,
  { label: string; className: string }
> = {
  SCHEDULED: {
    label: "À venir",
    className: "bg-sky-100 text-sky-800",
  },
  COMPLETED: {
    label: "Effectuée",
    className: "bg-emerald-100 text-emerald-800",
  },
  CANCELLED: {
    label: "Annulée",
    className: "bg-rose-100 text-rose-800",
  },
};

function getAppointmentTime(date: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "UTC",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function AppointmentForm({
  appointment,
  patientName,
  patientPhone,
  services,
  today,
  onClose,
}: {
  appointment?: PatientAppointment;
  patientName: string;
  patientPhone: string;
  services: ServiceOption[];
  today: string;
  onClose: () => void;
}) {
  const [serviceSlug, setServiceSlug] = useState(
    appointment
      ? services.find((service) => service.title === appointment.doctor.specialty)
          ?.slug ?? ""
      : "",
  );
  const date = today;
  const [selectedTime, setSelectedTime] = useState(
    appointment ? getAppointmentTime(appointment.startsAt) : "",
  );
  const [slots, setSlots] = useState<AppointmentSlot[]>([]);
  const [slotsError, setSlotsError] = useState("");
  const [slotsLoading, setSlotsLoading] = useState(
    Boolean(appointment && serviceSlug && date),
  );
  const requestId = useRef(0);
  const action = appointment ? updateAppointment : createAppointment;
  const [state, formAction, pending] = useActionState<
    AppointmentActionState,
    FormData
  >(action, undefined);

  async function loadSlots(
    nextService: string,
    nextDate: string,
    nextTime = "",
  ) {
    const request = ++requestId.current;
    setSlots([]);
    setSlotsError("");
    setSelectedTime("");

    if (!nextService || !nextDate) {
      setSlotsLoading(false);
      return;
    }

    setSlotsLoading(true);
    try {
      const result = await getAvailableSlots(
        nextService,
        nextDate,
        appointment?.id,
      );
      if (request !== requestId.current) return;
      setSlots(result.slots);
      setSlotsError(result.error ?? "");
      if (
        nextTime &&
        result.slots.some(
          (slot) => slot.start === nextTime && slot.available,
        )
      ) {
        setSelectedTime(nextTime);
      }
    } catch {
      if (request === requestId.current) {
        setSlotsError(
          "Impossible de charger les créneaux. Réessayez dans un instant.",
        );
      }
    } finally {
      if (request === requestId.current) setSlotsLoading(false);
    }
  }

  useEffect(() => {
    if (!serviceSlug || !date) return;

    let active = true;
    getAvailableSlots(serviceSlug, date, appointment?.id)
      .then((result) => {
        if (!active) return;
        setSlots(result.slots);
        setSlotsError(result.error ?? "");
        if (
          selectedTime &&
          !result.slots.some(
            (slot) => slot.start === selectedTime && slot.available,
          )
        ) {
          setSelectedTime("");
        }
        setSlotsLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setSlotsError(
          "Impossible de charger les créneaux. Réessayez dans un instant.",
        );
        setSlotsLoading(false);
      });

    return () => {
      active = false;
    };
    // Load the selected day once when the reservation dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fieldError = (field: string) => state?.errors?.[field];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-neutral-950/60 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !pending) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="appointment-form-title"
        className="my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-background p-6 shadow-2xl sm:p-8"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-teal-700">
              Espace patient GFAM
            </p>
            <h2
              id="appointment-form-title"
              className="mt-1 text-2xl font-semibold"
            >
              {appointment
                ? "Modifier la réservation"
                : "Réserver une consultation"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Choisissez une spécialité puis un créneau disponible pour aujourd&apos;hui.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="rounded-full p-2 text-muted-foreground hover:bg-muted"
            aria-label="Fermer"
          >
            <X className="size-5" />
          </button>
        </div>

        <form action={formAction} className="space-y-5">
          {appointment && (
            <input type="hidden" name="appointmentId" value={appointment.id} />
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium">
              Nom du patient
              <Input value={patientName} readOnly aria-readonly="true" />
            </label>
            <label className="space-y-2 text-sm font-medium">
              Téléphone
              <Input value={patientPhone} readOnly aria-readonly="true" />
            </label>
          </div>

          <label className="block space-y-2 text-sm font-medium">
            Spécialité / type de consultation
            <select
              name="serviceSlug"
              value={serviceSlug}
              onChange={(event) => {
                const value = event.target.value;
                setServiceSlug(value);
                void loadSlots(value, date);
              }}
              required
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Sélectionner une spécialité</option>
              {services.map((service) => (
                <option key={service.slug} value={service.slug}>
                  {service.title}
                </option>
              ))}
            </select>
            {fieldError("serviceSlug") && (
              <span className="block text-sm text-destructive" role="alert">
                {fieldError("serviceSlug")}
              </span>
            )}
          </label>

          <label className="block space-y-2 text-sm font-medium">
            Description de la consultation
            <textarea
              name="description"
              defaultValue={appointment?.description ?? ""}
              maxLength={1000}
              rows={4}
              placeholder="Décrivez brièvement le motif de votre rendez-vous (facultatif)"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            />
            <span className="block text-xs font-normal text-muted-foreground">
              1 000 caractères maximum.
            </span>
            {fieldError("description") && (
              <span className="block text-sm text-destructive" role="alert">
                {fieldError("description")}
              </span>
            )}
          </label>

          <div className="space-y-2">
            <label
              htmlFor="appointment-date-display"
              className="block text-sm font-medium"
            >
              Date du rendez-vous
            </label>
            <Input
              id="appointment-date-display"
              type="text"
              value={new Intl.DateTimeFormat("fr-FR", {
                dateStyle: "full",
                timeZone: "UTC",
              }).format(new Date(`${today}T12:00:00.000Z`))}
              readOnly
              aria-readonly="true"
            />
            <input type="hidden" name="date" value={today} />
            <p className="text-xs text-muted-foreground">
              Les réservations sont possibles uniquement pour aujourd&apos;hui.
            </p>
            {fieldError("date") && (
              <span className="block text-sm text-destructive" role="alert">
                {fieldError("date")}
              </span>
            )}
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">
              Horaire de consultation
            </legend>
            {!serviceSlug ? (
              <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                Sélectionnez une spécialité pour afficher ses horaires.
              </p>
            ) : slotsLoading ? (
              <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                Chargement des créneaux…
              </p>
            ) : slotsError ? (
              <p
                className="rounded-lg bg-destructive/10 p-4 text-sm text-destructive"
                role="alert"
              >
                {slotsError}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                {slots.map((slot) => (
                  <button
                    key={slot.start}
                    type="button"
                    disabled={!slot.available}
                    aria-pressed={selectedTime === slot.start}
                    onClick={() => setSelectedTime(slot.start)}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-sm transition-colors",
                      selectedTime === slot.start
                        ? "border-teal-700 bg-teal-700 text-white"
                        : slot.available
                          ? "border-border bg-background hover:border-teal-700 hover:bg-teal-50"
                          : "cursor-not-allowed border-border bg-muted text-muted-foreground opacity-50",
                    )}
                  >
                    {slot.start} – {slot.end}
                  </button>
                ))}
              </div>
            )}
            {!slotsLoading && !slotsError && slots.length > 0 && (
              <p className="mt-3 text-xs text-muted-foreground">
                Pause déjeuner : aucun rendez-vous entre 12 h et 13 h.
              </p>
            )}
            {!slotsLoading &&
              !slotsError &&
              slots.length > 0 &&
              !slots.some((slot) => slot.available) && (
                <p className="mt-3 text-sm text-muted-foreground">
                  Aucun créneau n&apos;est disponible à cette date. Essayez une
                  autre date.
                </p>
              )}
            <input type="hidden" name="time" value={selectedTime} />
            {fieldError("time") && (
              <p className="mt-2 text-sm text-destructive" role="alert">
                {fieldError("time")}
              </p>
            )}
          </fieldset>

          {state?.message && (
            <p
              className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
              role="alert"
            >
              {state.message}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={onClose}
            >
              Retour
            </Button>
            <Button
              type="submit"
              disabled={pending || slotsLoading || !selectedTime}
              className="bg-teal-700 text-white hover:bg-teal-800"
            >
              {pending
                ? "Enregistrement…"
                : appointment
                  ? "Enregistrer les modifications"
                  : "Confirmer la réservation"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}

function AppointmentDetails({
  appointment,
  patientName,
  patientPhone,
  onClose,
  onEdit,
}: {
  appointment: PatientAppointment;
  patientName: string;
  patientPhone: string;
  onClose: () => void;
  onEdit: () => void;
}) {
  const status = statusDetails[appointment.status];
  const clinicNow = getClinicDateParts().wallClock;
  const canManage =
    appointment.status === "SCHEDULED" &&
    new Date(appointment.startsAt) > clinicNow;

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
        aria-labelledby="appointment-details-title"
        className="my-auto w-full max-w-xl rounded-2xl bg-background p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold",
                status.className,
              )}
            >
              {status.label}
            </span>
            <h2
              id="appointment-details-title"
              className="mt-4 text-2xl font-semibold"
            >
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
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">
              Spécialité
            </dt>
            <dd className="mt-1 font-medium">{appointment.doctor.specialty}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">
              Équipe médicale
            </dt>
            <dd className="mt-1 font-medium">{appointment.doctor.name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">
              Date et heure
            </dt>
            <dd className="mt-1 font-medium">
              {formatClinicDateTime(appointment.startsAt)}
            </dd>
          </div>
          {appointment.description && (
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                Description
              </dt>
              <dd className="mt-1 whitespace-pre-wrap font-medium">
                {appointment.description}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">
              Patient
            </dt>
            <dd className="mt-1 font-medium">{patientName}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">
              Téléphone
            </dt>
            <dd className="mt-1 font-medium">{patientPhone}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">
              Réservée le
            </dt>
            <dd className="mt-1 font-medium">
              {formatClinicTimestamp(appointment.createdAt)}
            </dd>
          </div>
          {appointment.cancelledAt && (
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                Annulée le
              </dt>
              <dd className="mt-1 font-medium">
                {formatClinicTimestamp(appointment.cancelledAt)}
              </dd>
            </div>
          )}
          {appointment.queueEntry && (
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                Numéro de passage
              </dt>
              <dd className="mt-1 font-medium">
                {appointment.queueEntry.number}
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {canManage && (
            <>
              <form
                action={cancelAppointment}
                onSubmit={(event) => {
                  if (
                    !window.confirm(
                      "Voulez-vous vraiment annuler ce rendez-vous ?",
                    )
                  ) {
                    event.preventDefault();
                  }
                }}
              >
                <input
                  type="hidden"
                  name="appointmentId"
                  value={appointment.id}
                />
                <Button
                  type="submit"
                  variant="outline"
                  className="w-full text-destructive sm:w-auto"
                >
                  Annuler le rendez-vous
                </Button>
              </form>
              <Button
                type="button"
                onClick={onEdit}
                className="bg-teal-700 text-white hover:bg-teal-800"
              >
                Modifier
              </Button>
            </>
          )}
          <Button type="button" variant="ghost" onClick={onClose}>
            Fermer
          </Button>
        </div>
      </section>
    </div>
  );
}

export default function OrderHistory1({
  appointments,
  patientName,
  patientPhone,
  services,
  today,
}: OrderHistory1Props) {
  const [filter, setFilter] = useState<"ALL" | AppointmentStatus>("ALL");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selected, setSelected] = useState<PatientAppointment | null>(null);
  const [editing, setEditing] = useState<PatientAppointment | null>(null);

  const filteredAppointments = appointments.filter(
    (appointment) => filter === "ALL" || appointment.status === filter,
  );

  function openEdit() {
    setEditing(selected);
    setSelected(null);
    setBookingOpen(true);
  }

  return (
    <main className="min-h-screen bg-neutral-50 px-4 py-8 text-neutral-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-col gap-5 rounded-2xl bg-gradient-to-br from-teal-950 to-teal-800 p-6 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-sm font-medium text-teal-100">Espace patient</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              Bonjour, {patientName}
            </h1>
            <p className="mt-2 text-sm text-teal-100">
              Consultez et gérez vos rendez-vous médicaux.
            </p>
          </div>
          <div className="flex flex-col">
            <Button
              type="button"
              onClick={() => {
                setEditing(null);
                setBookingOpen(true);
              }}
              className="bg-white text-teal-900 hover:bg-teal-50"
            >
              <Plus className="mr-2 size-4" />
              Réserver
            </Button>
            <div className="text-sm text-teal-900 sm:ml-auto   ">
              <Logout />
            </div>
          </div>
        </header>

        <section>
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">Mes réservations</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Du rendez-vous le plus ancien au plus récent.
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Afficher :</span>
              <select
                value={filter}
                onChange={(event) =>
                  setFilter(event.target.value as "ALL" | AppointmentStatus)
                }
                className="h-9 rounded-md border border-input bg-background px-3"
              >
                <option value="ALL">Toutes</option>
                <option value="SCHEDULED">À venir</option>
                <option value="COMPLETED">Effectuées</option>
                <option value="CANCELLED">Annulées</option>
              </select>
            </label>
          </div>

          {filteredAppointments.length ? (
            <ol className="space-y-3">
              {filteredAppointments.map((appointment) => {
                const status = statusDetails[appointment.status];
                return (
                  <li key={appointment.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(appointment)}
                      className="group w-full rounded-2xl border border-neutral-200 bg-white p-5 text-left shadow-sm transition hover:border-teal-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-teal-700 sm:p-6"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-start gap-4">
                          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-800">
                            <Stethoscope className="size-6" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-semibold">
                                {appointment.doctor.specialty}
                              </h3>
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-1 text-xs font-semibold",
                                  status.className,
                                )}
                              >
                                {status.label}
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {appointment.doctor.name}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-neutral-700">
                              <span className="inline-flex items-center gap-1.5">
                                <CalendarDays className="size-4 text-teal-700" />
                                {formatClinicDateTime(appointment.startsAt).split(" à ")[0]}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock3 className="size-4 text-teal-700" />
                                {getAppointmentTime(appointment.startsAt)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span className="inline-flex items-center justify-end gap-1 text-sm font-medium text-teal-800 sm:shrink-0">
                          Voir les détails
                          <ChevronRight className="size-4 transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-14 text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-teal-50 text-teal-800">
                <CalendarDays className="size-7" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">
                {filter === "ALL"
                  ? "Aucune réservation pour le moment"
                  : "Aucune réservation dans cette catégorie"}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                Vos rendez-vous apparaîtront ici avec leur date, leur spécialité
                et leur statut.
              </p>
              {filter === "ALL" && (
                <Button
                  type="button"
                  onClick={() => setBookingOpen(true)}
                  className="mt-5 bg-teal-700 text-white hover:bg-teal-800"
                >
                  <Plus className="mr-2 size-4" />
                  Réserver une consultation
                </Button>
              )}
            </div>
          )}
        </section>

       
      </div>

      {bookingOpen && (
        <AppointmentForm
          appointment={editing ?? undefined}
          patientName={patientName}
          patientPhone={patientPhone}
          services={services}
          today={today}
          onClose={() => {
            setBookingOpen(false);
            setEditing(null);
          }}
        />
      )}
      {selected && (
        <AppointmentDetails
          appointment={selected}
          patientName={patientName}
          patientPhone={patientPhone}
          onClose={() => setSelected(null)}
          onEdit={openEdit}
        />
      )}
    </main>
  );
}
