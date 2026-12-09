"use client";

import { useActionState } from "react";
import {
  saveWeeklySchedule,
  type ScheduleActionState,
} from "@/app/actions/reception-schedule";
import { Button } from "@/components/ui/button";

const weekDays = [
  { dayOfWeek: 1, label: "Lundi" },
  { dayOfWeek: 2, label: "Mardi" },
  { dayOfWeek: 3, label: "Mercredi" },
  { dayOfWeek: 4, label: "Jeudi" },
  { dayOfWeek: 5, label: "Vendredi" },
  { dayOfWeek: 6, label: "Samedi" },
  { dayOfWeek: 0, label: "Dimanche" },
];

export interface DoctorWeeklySchedule {
  id: number;
  name: string;
  specialty: string;
  workingHours: Array<{
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  }>;
}

function ScheduleCard({ doctor }: { doctor: DoctorWeeklySchedule }) {
  const [state, formAction, pending] = useActionState<
    ScheduleActionState,
    FormData
  >(saveWeeklySchedule, undefined);

  return (
    <section className="rounded-xl border bg-card shadow-sm">
      <header className="border-b p-5">
        <p className="text-sm font-medium text-primary">{doctor.specialty}</p>
        <h2 className="mt-1 text-lg font-semibold">{doctor.name}</h2>
      </header>
      <form action={formAction} className="space-y-5 p-5">
        <input type="hidden" name="doctorId" value={doctor.id} />
        <div className="space-y-3">
          {weekDays.map(({ dayOfWeek, label }) => {
            const dayHours = doctor.workingHours
              .filter((hours) => hours.dayOfWeek === dayOfWeek)
              .sort((first, second) =>
                first.startTime.localeCompare(second.startTime),
              );
            const hours = dayHours[0];
            const endTime = dayHours.at(-1)?.endTime;

            return (
              <div
                key={dayOfWeek}
                className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[minmax(130px,1fr)_1fr_1fr]"
              >
                <label className="flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    name={`day-${dayOfWeek}-available`}
                    defaultChecked={dayHours.length > 0}
                    className="size-4 accent-primary"
                  />
                  {label}
                </label>
                <label className="space-y-1 text-xs text-muted-foreground">
                  <span>Début</span>
                  <input
                    type="time"
                    name={`day-${dayOfWeek}-start`}
                    min="08:00"
                    max="17:30"
                    step={1800}
                    defaultValue={hours?.startTime ?? "08:00"}
                    className="h-9 w-full rounded-md border bg-background px-2 text-sm text-foreground"
                  />
                </label>
                <label className="space-y-1 text-xs text-muted-foreground">
                  <span>Fin</span>
                  <input
                    type="time"
                    name={`day-${dayOfWeek}-end`}
                    min="08:30"
                    max="18:00"
                    step={1800}
                    defaultValue={endTime ?? "18:00"}
                    className="h-9 w-full rounded-md border bg-background px-2 text-sm text-foreground"
                  />
                </label>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p
            role={state ? (state.success ? "status" : "alert") : undefined}
            className={`text-sm ${
              state?.success ? "text-green-700" : "text-destructive"
            }`}
          >
            {state?.message ??
              "Décochez les jours d’absence. Les créneaux de 12 h à 13 h restent indisponibles."}
          </p>
          <Button type="submit" disabled={pending}>
            {pending ? "Enregistrement…" : "Enregistrer la semaine"}
          </Button>
        </div>
      </form>
    </section>
  );
}

export default function WeeklySchedule({
  doctors,
}: {
  doctors: DoctorWeeklySchedule[];
}) {
  if (doctors.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        Aucune équipe n’est encore configurée pour les spécialités de la clinique.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {doctors.map((doctor) => (
        <ScheduleCard key={doctor.id} doctor={doctor} />
      ))}
    </div>
  );
}
