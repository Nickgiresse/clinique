import { HeartPulse, Stethoscope, UsersRound } from "lucide-react";

const CLINIC_VALUES = [
  {
    title: "Une approche centrée sur la personne",
    description:
      "Chaque patient est accueilli avec écoute et respect, en tenant compte de sa situation et de ses besoins.",
    icon: HeartPulse,
  },
  {
    title: "Des spécialités complémentaires",
    description:
      "Médecine générale, pédiatrie, gynécologie-obstétrique, cardiologie, dermatologie et ophtalmologie.",
    icon: Stethoscope,
  },
  {
    title: "Un accompagnement dans la durée",
    description:
      "De la première consultation au suivi, notre clinique vous accompagne à chaque étape de votre parcours de soins.",
    icon: UsersRound,
  },
];

export default function ServicesOverview() {
  return (
    <section
      id="apropos"
      className="w-full scroll-mt-8 bg-neutral-50 py-16 text-neutral-950 md:py-24"
    >
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
        <div className="flex flex-col items-start justify-center">
          <span className="mb-4 rounded-full bg-white px-3 py-1 text-xs font-medium text-neutral-600 ring-1 ring-neutral-200">
            À propos de notre clinique
          </span>
          <h2 className="mb-5 text-3xl font-semibold tracking-tight sm:text-4xl">
            Votre santé, notre engagement au quotidien
          </h2>
          <p className="mb-4 text-sm leading-relaxed text-neutral-600 sm:text-base">
            Notre clinique vous accueille pour répondre à vos besoins de santé
            et à ceux de votre famille. Nous réunissons plusieurs spécialités
            médicales afin de vous orienter vers une prise en charge adaptée à
            chaque situation.
          </p>
          <p className="text-sm leading-relaxed text-neutral-600 sm:text-base">
            Nous souhaitons vous offrir un parcours de soins clair, fondé sur
            l&apos;écoute, la prévention et le suivi, dans un environnement où
            vous pouvez vous sentir accompagné.
          </p>
        </div>

        <div className="grid gap-4">
          {CLINIC_VALUES.map((value) => {
            const Icon = value.icon;

            return (
              <article
                key={value.title}
                className="flex items-start gap-4 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
                  <Icon
                    aria-hidden="true"
                    className="h-5 w-5 text-neutral-900"
                    strokeWidth={1.75}
                  />
                </div>
                <div>
                  <h3 className="mb-1.5 text-base font-semibold sm:text-lg">
                    {value.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-neutral-600">
                    {value.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
