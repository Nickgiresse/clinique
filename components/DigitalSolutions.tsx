import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SERVICES } from "@/data/services";

export default function DigitalSolutions() {
  return (
    <section id="services" className="w-full bg-white py-14 text-neutral-950 md:py-20">
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <div className="mb-10">
          <h2 className="mb-3 text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
            Nos spécialités médicales
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-neutral-500 sm:text-base">
            Découvrez nos services de soins et trouvez l&apos;accompagnement
            adapté à vos besoins et à ceux de votre famille.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <Link
              key={service.slug}
              href={`/services/${service.slug}`}
              className="group relative block h-72 overflow-hidden rounded-2xl bg-neutral-900"
            >
              <Image
                src={service.image}
                alt=""
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <ArrowUpRight className="absolute right-4 top-4 h-5 w-5 text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <h3 className="text-lg font-semibold">{service.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/85">
                  {service.shortDescription}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
