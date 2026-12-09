import { Suspense } from "react";
import { Logout } from "@/components/logout";
import { requireRole } from "@/lib/dal";

async function DoctorContent() {
  const user = await requireRole("DOCTOR");

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted p-6">
      <section className="w-full max-w-lg rounded-xl border bg-background p-8 shadow-sm">
        <p className="text-sm text-muted-foreground">Espace médecin</p>
        <h1 className="mt-2 text-2xl font-semibold">Bienvenue, {user.name}</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Vous êtes connecté à votre compte GFAM.
        </p>
        <Logout />
      </section>
    </main>
  );
}

export default function DoctorPage() {
  return (
    <Suspense fallback={null}>
      <DoctorContent />
    </Suspense>
  );
}
