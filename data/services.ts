export interface ServiceItem {
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  image: string;
}

export const SERVICES: ServiceItem[] = [
  {
    slug: "medecine-generale",
    title: "Médecine générale",
    shortDescription:
      "Le premier point de contact pour évaluer votre santé et vous orienter.",
    fullDescription:
      "Premier point de contact du patient. Le médecin généraliste diagnostique les maladies courantes (paludisme, fièvre, hypertension, infections), prescrit un traitement, fait le suivi et oriente vers un spécialiste si nécessaire.",
    deliverables: [
      "Diagnostic des maladies courantes",
      "Prescription et suivi des traitements",
      "Orientation vers un spécialiste si nécessaire",
    ],
    image: "/services/medecine-generale.jpg",
  },
  {
    slug: "pediatrie",
    title: "Pédiatrie",
    shortDescription:
      "Un accompagnement médical adapté aux nourrissons, enfants et adolescents.",
    fullDescription:
      "Soins des nourrissons, enfants et adolescents : croissance, vaccins, maladies infantiles.",
    deliverables: [
      "Suivi de la croissance",
      "Vaccination",
      "Prise en charge des maladies infantiles",
    ],
    image: "/services/pediatrie.jpg",
  },
  {
    slug: "gynecologie-obstetrique",
    title: "Gynécologie et obstétrique",
    shortDescription:
      "Des soins dédiés à la santé de la femme, avant, pendant et après la grossesse.",
    fullDescription:
      "Santé de la femme : suivi de grossesse (consultations prénatales), accouchement, planning familial, dépistages.",
    deliverables: [
      "Consultations prénatales et suivi de grossesse",
      "Accompagnement à l'accouchement",
      "Planning familial et dépistages",
    ],
    image: "/services/gynecologie-obstetrique.jpg",
  },
  {
    slug: "cardiologie",
    title: "Cardiologie",
    shortDescription:
      "Prévention, diagnostic et suivi des maladies du cœur et de la tension.",
    fullDescription:
      "Maladies du cœur et de la tension artérielle : douleurs thoraciques, hypertension, électrocardiogramme (ECG).",
    deliverables: [
      "Évaluation des douleurs thoraciques",
      "Dépistage et suivi de l'hypertension",
      "Électrocardiogramme (ECG)",
    ],
    image: "/services/cardiologie.jpg",
  },
  {
    slug: "dermatologie",
    title: "Dermatologie",
    shortDescription:
      "Diagnostic et soins des affections de la peau, des cheveux et des ongles.",
    fullDescription:
      "Maladies de la peau, des cheveux et des ongles : infections, allergies, eczéma.",
    deliverables: [
      "Évaluation des infections et allergies cutanées",
      "Prise en charge de l'eczéma",
      "Soins des affections des cheveux et des ongles",
    ],
    image: "/services/dermatologie.jpg",
  },
  {
    slug: "ophtalmologie",
    title: "Ophtalmologie",
    shortDescription:
      "Des examens et des soins pour préserver la santé de vos yeux.",
    fullDescription:
      "Santé des yeux : contrôle de la vue, lunettes, glaucome, cataracte.",
    deliverables: [
      "Contrôle de la vue et besoins en lunettes",
      "Dépistage du glaucome",
      "Évaluation de la cataracte",
    ],
    image: "/services/ophtalmologie.jpg",
  },
];
