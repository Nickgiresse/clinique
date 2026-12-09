import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { SERVICES } from "@/data/services";

async function getCopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const Footer2 = async () => {
  const copyrightYear = await getCopyrightYear();

  return (
    <footer className="mt-auto w-full bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16 lg:px-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:pr-10">
            <Link
              href="/#accueil"
              className="inline-flex items-center gap-3"
              aria-label="GFAM, accueil"
            >
              <span className="relative size-11 overflow-hidden rounded-xl">
                <Image
                  src="/gfam-icone.png"
                  alt=""
                  fill
                  sizes="44px"
                  className="object-contain"
                />
              </span>
              <span className="text-xl font-semibold tracking-tight">GFAM</span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-neutral-300">
              Une clinique à votre écoute, réunissant plusieurs spécialités
              médicales pour accompagner votre santé et celle de votre famille.
            </p>
            <Link
              href="/#services"
              className="mt-5 inline-flex items-center rounded-full bg-teal-400 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-teal-300"
            >
              Découvrir nos spécialités
            </Link>
          </div>

          <nav aria-label="Navigation de bas de page">
            <h2 className="mb-4 text-sm font-semibold text-white">La clinique</h2>
            <ul className="space-y-3 text-sm text-neutral-300">
              <li>
                <Link className="transition-colors hover:text-teal-300" href="/#accueil">
                  Accueil
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-teal-300" href="/#services">
                  Nos spécialités
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-teal-300" href="/#apropos">
                  À propos
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-teal-300" href="/#equipe">
                  Notre équipe médicale
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Spécialités médicales">
            <h2 className="mb-4 text-sm font-semibold text-white">
              Nos spécialités
            </h2>
            <ul className="space-y-3 text-sm text-neutral-300">
              {SERVICES.map((service) => (
                <li key={service.slug}>
                  <Link
                    className="transition-colors hover:text-teal-300"
                    href={`/services/${service.slug}`}
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-neutral-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {copyrightYear} GFAM. Tous droits réservés.</p>
          <p>Votre santé, notre engagement au quotidien.</p>
        </div>
      </div>
    </footer>
  );
};

export { Footer2 };
