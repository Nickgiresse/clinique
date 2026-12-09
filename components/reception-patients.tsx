"use client";

import { useActionState, useState } from "react";
import { Eye, Pencil, Search, X } from "lucide-react";
import {
  updatePatientInformation,
  type PatientUpdateActionState,
} from "@/app/actions/reception-patients";
import { Button } from "@/components/ui/button";
import { formatClinicTimestamp } from "@/lib/appointment-utils";

export interface ReceptionPatient {
  id: number;
  fullName: string;
  phone: string;
  createdAt: string;
  email: string | null;
  appointmentCount: number;
}

function PatientEditDialog({
  patient,
  onClose,
}: {
  patient: ReceptionPatient;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState<
    PatientUpdateActionState,
    FormData
  >(updatePatientInformation, undefined);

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
        aria-labelledby="patient-edit-title"
        className="my-auto w-full max-w-lg rounded-2xl bg-background p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary">Dossier patient</p>
            <h2 id="patient-edit-title" className="mt-1 text-2xl font-semibold">
              Modifier les informations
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

        <form action={formAction} className="mt-6 space-y-4">
          <input type="hidden" name="patientId" value={patient.id} />
          <label className="block space-y-1.5 text-sm font-medium">
            Nom complet
            <input
              name="fullName"
              required
              minLength={2}
              maxLength={100}
              defaultValue={patient.fullName}
              className="h-10 w-full rounded-md border bg-background px-3 font-normal"
            />
          </label>
          <label className="block space-y-1.5 text-sm font-medium">
            Téléphone
            <input
              name="phone"
              type="tel"
              required
              minLength={8}
              maxLength={20}
              defaultValue={patient.phone}
              className="h-10 w-full rounded-md border bg-background px-3 font-normal"
            />
          </label>
          {patient.email !== null ? (
            <label className="block space-y-1.5 text-sm font-medium">
              Email du compte
              <input
                name="email"
                type="email"
                required
                defaultValue={patient.email}
                className="h-10 w-full rounded-md border bg-background px-3 font-normal"
              />
              <span className="block text-xs font-normal text-muted-foreground">
                La modification mettra également à jour l’adresse de connexion du patient.
              </span>
            </label>
          ) : (
            <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
              Aucun compte de connexion n’est associé à ce dossier.
            </p>
          )}

          {state?.message && (
            <p
              role={state.success ? "status" : "alert"}
              className={`text-sm ${
                state.success ? "text-green-700" : "text-destructive"
              }`}
            >
              {state.message}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              Fermer
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}

function PatientDetailsDialog({
  patient,
  onClose,
  onEdit,
}: {
  patient: ReceptionPatient;
  onClose: () => void;
  onEdit: () => void;
}) {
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
        aria-labelledby="patient-details-title"
        className="my-auto w-full max-w-xl rounded-2xl bg-background p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary">Dossier patient</p>
            <h2 id="patient-details-title" className="mt-1 text-2xl font-semibold">
              {patient.fullName}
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
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Téléphone</dt>
            <dd className="mt-1 font-medium">{patient.phone}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Email du compte</dt>
            <dd className="mt-1 break-all font-medium">{patient.email ?? "Aucun compte associé"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Dossier créé le</dt>
            <dd className="mt-1 font-medium">{formatClinicTimestamp(patient.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Réservations</dt>
            <dd className="mt-1 font-medium">{patient.appointmentCount}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Fermer
          </Button>
          <Button type="button" onClick={onEdit}>
            <Pencil className="mr-2 size-4" aria-hidden="true" />
            Modifier le dossier
          </Button>
        </div>
      </section>
    </div>
  );
}

export default function ReceptionPatients({
  patients,
}: {
  patients: ReceptionPatient[];
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ReceptionPatient | null>(null);
  const [editing, setEditing] = useState<ReceptionPatient | null>(null);
  const normalizedQuery = query.trim().toLocaleLowerCase("fr");
  const filteredPatients = patients.filter((patient) =>
    [patient.fullName, patient.phone, patient.email ?? ""]
      .join(" ")
      .toLocaleLowerCase("fr")
      .includes(normalizedQuery),
  );

  function openEdit(patient: ReceptionPatient) {
    setSelected(null);
    setEditing(patient);
  }

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6">
      <section>
        <p className="text-sm font-medium text-primary">Espace réception</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Gestion des patients
        </h1>
        <p className="mt-2 text-muted-foreground">
          Consultez les dossiers patients et mettez à jour leurs coordonnées.
        </p>
      </section>

      <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-md">
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="sr-only">Rechercher un patient</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nom, téléphone ou email…"
            className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {filteredPatients.length} patient
          {filteredPatients.length === 1 ? "" : "s"} affiché
          {filteredPatients.length === 1 ? "" : "s"} sur {patients.length}.
        </p>
      </section>

      {filteredPatients.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          Aucun patient ne correspond à cette recherche.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="border-b bg-muted/50 text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Patient</th>
                <th scope="col" className="px-4 py-3 font-medium">Téléphone</th>
                <th scope="col" className="px-4 py-3 font-medium">Email</th>
                <th scope="col" className="px-4 py-3 font-medium">Réservations</th>
                <th scope="col" className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredPatients.map((patient) => (
                <tr key={patient.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{patient.fullName}</p>
                    <p className="text-xs text-muted-foreground">
                      Dossier créé le {formatClinicTimestamp(patient.createdAt)}
                    </p>
                  </td>
                  <td className="px-4 py-3">{patient.phone}</td>
                  <td className="px-4 py-3">{patient.email ?? "—"}</td>
                  <td className="px-4 py-3">{patient.appointmentCount}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setSelected(patient)}
                      >
                        <Eye className="mr-1.5 size-4" aria-hidden="true" />
                        Consulter
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => openEdit(patient)}
                      >
                        <Pencil className="mr-1.5 size-4" aria-hidden="true" />
                        Modifier
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <PatientDetailsDialog
          patient={selected}
          onClose={() => setSelected(null)}
          onEdit={() => openEdit(selected)}
        />
      )}
      {editing && (
        <PatientEditDialog
          key={editing.id}
          patient={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </main>
  );
}
