"use client";

import React, { useEffect, useRef, useState } from "react";
import { Stethoscope, Award, Clock, Calendar } from "lucide-react";

export interface DoctorProfile {
  id: number;
  name: string;
  specialty: string;
  experience: string;
  department: string;
  availability: string;
  bio: string;
  image: string;
}

const DOCTORS: DoctorProfile[] = [
  {
    id: 1,
    name: "Dr. Aminata Ndiaye",
    specialty: "Cardiologue",
    experience: "12 ans d'expérience",
    department: "Pôle Cardiovasculaire",
    availability: "Lun - Ven · 08h30 - 16h30",
    bio: "Spécialisée en échocardiographie, prévention des risques cardiovasculaires et suivi de l'hypertension.",
    image: "/doctors/doctor-aminata.jpg",
  },
  {
    id: 2,
    name: "Dr. Jean-Marc Kamga",
    specialty: "Chirurgien Orthopédiste",
    experience: "15 ans d'expérience",
    department: "Chirurgie & Traumatologie",
    availability: "Mar - Sam · 09h00 - 17h00",
    bio: "Expert en chirurgie arthroscopique, traumatologie du sport et prothèses articulaires.",
    image: "/doctors/doctor-jean-marc.jpg",
  },
  {
    id: 3,
    name: "Dr. Claire Mbarga",
    specialty: "Pédiatre",
    experience: "9 ans d'expérience",
    department: "Mère & Enfant",
    availability: "Lun - Ven · 08h00 - 15h30",
    bio: "Accompagnement du nouveau-né, suivi de croissance, vaccination et urgences pédiatriques.",
    image: "/doctors/doctor-claire.jpg",
  },
  {
    id: 4,
    name: "Dr. Samuel Tchouassi",
    specialty: "Neurologue",
    experience: "14 ans d'expérience",
    department: "Neurosciences Cliniques",
    availability: "Mer - Ven · 09h30 - 17h30",
    bio: "Prise en charge des migraines chroniques, troubles du sommeil et pathologies neurodégénératives.",
    image: "/doctors/doctor-samuel.jpg",
  },
  {
    id: 5,
    name: "Dr. Nadia Bello",
    specialty: "Dermatologue",
    experience: "8 ans d'expérience",
    department: "Dermatologie & Esthétique",
    availability: "Lun - Jeu · 09h00 - 16h00",
    bio: "Diagnostic des pathologies cutanées, dermatologie pédiatrique et soins laser médicaux.",
    image: "/doctors/doctor-nadia.jpg",
  },
  {
    id: 6,
    name: "Dr. Olivier Fouda",
    specialty: "Ophtalmologue",
    experience: "11 ans d'expérience",
    department: "Chirurgie Oculaire",
    availability: "Lun - Ven · 08h30 - 16h00",
    bio: "Bilan visuel complet, chirurgie de la cataracte et suivi du glaucome.",
    image: "/doctors/doctor-olivier.jpg",
  },
];

interface DoctorsArcCarouselProps {
  /** Vitesse de défilement uniforme en pixels par seconde (défaut : 48) */
  speed?: number;
}

export default function DoctorsArcCarousel({
  speed = 48,
}: DoctorsArcCarouselProps) {
  const [offset, setOffset] = useState<number>(0);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [activeDoctor, setActiveDoctor] = useState<DoctorProfile | null>(null);

  const isPausedRef = useRef<boolean>(false);
  const lastTimeRef = useRef<number | null>(null);

  // Dimensions et géométrie de l'arc
  const CARD_STEP = 236; // largeur carte (204px) + espacement (32px)
  const TOTAL_WIDTH = DOCTORS.length * CARD_STEP;
  const ARC_RADIUS = 1350; // Plus le rayon est grand, plus la courbe est douce

  // Boucle d'animation uniforme (60fps)
  useEffect(() => {
    let animationFrameId: number;

    const animate = (time: number) => {
      if (lastTimeRef.current !== null && !isPausedRef.current) {
        const deltaSeconds = (time - lastTimeRef.current) / 1000;
        setOffset((prev) => (prev + speed * deltaSeconds) % TOTAL_WIDTH);
      }
      lastTimeRef.current = time;
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [speed, TOTAL_WIDTH]);

  const handleMouseEnterCard = (key: string, doctor: DoctorProfile) => {
    isPausedRef.current = true;
    setHoveredKey(key);
    setActiveDoctor(doctor);
  };

  const handleMouseLeaveCard = () => {
    isPausedRef.current = false;
    setHoveredKey(null);
    setActiveDoctor(null);
  };

  // On duplique la liste 3 fois pour garantir une boucle infinie sans trou sur grands écrans
  const repeatedDoctors = [...DOCTORS, ...DOCTORS, ...DOCTORS];

  return (
    <section id="equipe" className="w-full bg-white text-neutral-950 py-16 md:py-24 overflow-hidden select-none">
      {/* En-tête centré identique à la maquette */}
      <div className="max-w-2xl mx-auto px-6 text-center mb-12 md:mb-16">
        <h2 className="text-3xl sm:text-4xl md:text-[42px] font-bold tracking-tight text-neutral-950 mb-3">
          Notre Équipe Médicale
        </h2>
        <p className="text-sm sm:text-base text-neutral-500">
          Survolez un spécialiste pour mettre le défilement en pause et consulter
          son profil détaillé.
        </p>
      </div>

      {/* Conteneur de l'arc de cercle */}
      <div className="relative w-full h-[380px] sm:h-[420px] flex items-start justify-center">
        {repeatedDoctors.map((doctor, index) => {
          const uniqueKey = `${doctor.id}-${index}`;

          // Position horizontale centrée avec bouclage infini
          const rawX = index * CARD_STEP - offset;
          const halfTrack = (repeatedDoctors.length * CARD_STEP) / 2;
          const x =
            ((((rawX + halfTrack) % (repeatedDoctors.length * CARD_STEP)) +
              repeatedDoctors.length * CARD_STEP) %
              (repeatedDoctors.length * CARD_STEP)) -
            halfTrack;

          // Calcul trigonométrique de la courbe en arc (abaissement vertical + inclinaison)
          const clampedX = Math.max(-ARC_RADIUS * 0.85, Math.min(ARC_RADIUS * 0.85, x));
          const angleRad = Math.asin(clampedX / ARC_RADIUS);
          const angleDeg = (angleRad * 180) / Math.PI;
          const y = ARC_RADIUS * (1 - Math.cos(angleRad));

          const isHovered = hoveredKey === uniqueKey;

          return (
            <div
              key={uniqueKey}
              onMouseEnter={() => handleMouseEnterCard(uniqueKey, doctor)}
              onMouseLeave={handleMouseLeaveCard}
              style={{
                transform: `translate3d(${x}px, ${y}px, 0) rotate(${angleDeg}deg) scale(${
                  isHovered ? 1.07 : 1
                })`,
                zIndex: isHovered ? 40 : 10,
              }}
              className="absolute top-2 flex flex-col items-center cursor-pointer transition-[scale,box-shadow] duration-300 ease-out"
            >
              {/* Carte Photo du médecin */}
              <div
                className={`relative w-[190px] sm:w-[208px] h-[265px] sm:h-[290px] rounded-2xl overflow-hidden bg-neutral-900 shadow-lg transition-shadow duration-300 ${
                  isHovered ? "shadow-2xl ring-2 ring-neutral-950/20" : ""
                }`}
              >
                <img
                  src={doctor.image}
                  alt={doctor.name}
                  className="w-full h-full object-cover object-top"
                  draggable={false}
                />

                {/* Overlay d'informations détaillées au survol */}
                <div
                  className={`absolute inset-0 bg-gradient-to-t from-neutral-950/95 via-neutral-950/75 to-neutral-950/25 p-4 flex flex-col justify-end text-left text-white transition-opacity duration-300 ${
                    isHovered ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
                >
                  <span className="inline-block w-fit px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-[10px] font-medium text-emerald-300 mb-1.5">
                    {doctor.specialty}
                  </span>

                  <h3 className="text-sm font-semibold leading-snug mb-1">
                    {doctor.name}
                  </h3>

                  <p className="text-[11px] text-neutral-300 line-clamp-3 leading-relaxed mb-2.5">
                    {doctor.bio}
                  </p>

                  <div className="space-y-1 border-t border-white/15 pt-2 text-[10px] text-neutral-300">
                    <div className="flex items-center gap-1.5">
                      <Award className="w-3 h-3 text-emerald-300 shrink-0" />
                      <span>{doctor.experience}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-emerald-300 shrink-0" />
                      <span className="truncate">{doctor.availability}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Légende sous la carte (comme sur la maquette) */}
              <div className="mt-2.5 text-center">
                <p className="text-xs font-medium text-neutral-600">
                  {doctor.name}
                </p>
                <p className="text-[11px] text-neutral-400">
                  {doctor.specialty}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Panneau récapitulatif dynamique sous l'arc lorsqu'un médecin est survolé */}
      <div className="max-w-2xl mx-auto px-6 mt-4 min-h-[116px] flex items-center justify-center">
        {activeDoctor ? (
          <div className="w-full rounded-2xl bg-neutral-50 border border-neutral-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs transition-all duration-300">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h4 className="text-base font-semibold text-neutral-950">
                  {activeDoctor.name}
                </h4>
                <span className="px-2.5 py-0.5 rounded-full bg-neutral-900 text-white text-xs font-medium">
                  {activeDoctor.specialty}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-neutral-600 mb-2">
                {activeDoctor.bio}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500">
                <span className="inline-flex items-center gap-1">
                  <Stethoscope className="w-3.5 h-3.5 text-neutral-700" />
                  {activeDoctor.department}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-neutral-700" />
                  {activeDoctor.availability}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-neutral-400 text-center">
            Défilement automatique actif · Placez le curseur sur un médecin pour
            afficher sa fiche
          </p>
        )}
      </div>
    </section>
  );
}