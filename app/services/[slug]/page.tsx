import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { SERVICES } from "@/data/services";

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SERVICES.map((service) => ({ slug: service.slug }));
}

export default async function ServiceDetailPage({
  params,
}: ServiceDetailPageProps) {
  const { slug } = await params;
  const service = SERVICES.find((item) => item.slug === slug);

  if (!service) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-white text-neutral-950 py-12 md:py-20">
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950 mb-10 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour aux services</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="relative h-[340px] sm:h-[440px] w-full rounded-2xl overflow-hidden bg-neutral-100 shadow-sm">
              <Image
                src={service.image}
                alt={service.title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col items-start">
            <span className="inline-block px-3 py-1 rounded-full bg-neutral-100 text-xs font-medium text-neutral-700 mb-4">
              Service hospitalier
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-neutral-950 mb-4">
              {service.title}
            </h1>

            <p className="text-base font-medium text-neutral-700 mb-4">
              {service.shortDescription}
            </p>

            <p className="text-sm sm:text-base text-neutral-500 leading-relaxed mb-8">
              {service.fullDescription}
            </p>

            <div className="w-full border-t border-neutral-200 pt-6 mb-8">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-900 mb-4">
                Domaines de prise en charge
              </h2>
              <ul className="space-y-3">
                {service.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-neutral-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-neutral-900 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/#contact"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-medium transition-colors"
            >
              Prendre rendez-vous
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}