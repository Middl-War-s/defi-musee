import type { Room } from "../types";

export const rooms: Room[] = [
  {
    id: "environnement",
    name: "Environnement",
    color: "#34D399",
    exhibitionIds: [
      "accord-de-paris",
      "amendement-kigali",
      "kunming-montreal",
      "droit-environnement-sain",
      "couche-ozone",
      "renouvelables-charbon",
      "traite-haute-mer",
      // Projections imaginées (pas des faits)
      "aires-protegees-2030",
      "ozone-retabli",
    ],
    guideName: "Gaïa",
    guideIntro:
      "Bienvenue dans la salle Environnement, je suis Gaïa. Ici, nous gardons le souvenir des pays qui se sont mis d'accord pour protéger le climat, la nature et les océans. Ouvrez chaque souvenir pour l'aider à revivre.",
    image: "/images/salles/environnement.webp",
    imageAlt: "La Terre vue de l'espace, avec les Amériques et les océans",
    imageCredit: {
      author: "NASA, Reto Stöckli",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:Blue_Marble_Western_Hemisphere.jpg",
    },
  },
  {
    id: "sante",
    name: "Santé",
    color: "#F87171",
    exhibitionIds: [
      "vaccin-hpv",
      "crispr-cas9",
      "hepatite-c",
      "vaccin-ebola",
      "polio-afrique",
      "vaccins-arnm",
      "vaccin-paludisme",
      "lenacapavir",
      // Projections imaginées (pas des faits)
      "fin-sida",
      "cancer-col",
    ],
    guideName: "Hygie",
    guideIntro:
      "Bonjour, je suis Hygie, votre guide dans la salle Santé. Vous allez découvrir des vaccins et des découvertes qui ont protégé des millions de vies. Prenez votre temps, chaque souvenir compte.",
    image: "/images/salles/sante.webp",
    imageAlt: "Une chercheuse pipette un liquide rouge en laboratoire",
    imageCredit: {
      author: "National Cancer Institute",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:Pipetting_culture_media.jpg",
    },
  },
  {
    id: "technologie",
    name: "Technologie",
    color: "#8B5CF6",
    exhibitionIds: [
      "cellules-ips",
      "boson-de-higgs",
      "alphago",
      "internet-moitie",
      "alphafold",
      "fusion-nucleaire",
      "genome-complet",
      "reglement-ia",
      // Projections imaginées (pas des faits)
      "humanite-connectee",
      "iter-fusion",
    ],
    guideName: "Ada",
    guideIntro:
      "Bienvenue dans la salle Technologie, je m'appelle Ada. Ici, les chercheurs ont percé des secrets de la matière, de nos gènes et des protéines. Approchez, ces souvenirs n'attendent que vous.",
    image: "/images/salles/technologie.webp",
    imageAlt: "Le tunnel du Grand collisionneur de hadrons (LHC) au CERN",
    imageCredit: {
      author: "Maximilien Brice, CERN",
      license: "CC BY-SA 3.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Views_of_the_LHC_tunnel_sector_3-4,_tirage_2.jpg",
    },
  },
  {
    id: "espace",
    name: "Espace",
    color: "#FBBF24",
    exhibitionIds: [
      "eau-mars",
      "kepler",
      "rosetta-philae",
      "ondes-gravitationnelles",
      "trou-noir",
      "ingenuity",
      "james-webb",
      "dart",
      "chandrayaan-3",
      // Projections imaginées (pas des faits)
      "apophis",
      "terre-jumelle",
    ],
    guideName: "Véga",
    guideIntro:
      "Bonsoir, je suis Véga, votre guide dans la salle Espace. De Mars jusqu'aux galaxies lointaines, l'humanité a appris à mieux regarder le ciel. Levez les yeux et ravivez ces souvenirs avec moi.",
    image: "/images/salles/espace.webp",
    imageAlt:
      "Le premier champ profond du télescope James Webb : des milliers de galaxies lointaines",
    imageCredit: {
      author: "NASA, ESA, CSA, STScI",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:Webb%27s_First_Deep_Field.jpg",
    },
  },
  {
    // Sport, cinéma et politique.
    id: "societe",
    name: "Culture et société",
    color: "#F472B6",
    exhibitionIds: [
      "record-100-metres",
      "objectifs-developpement-durable",
      "parasite-oscars",
      "jeux-paris-2024",
      // Projections imaginées (pas des faits)
      "jo-afrique",
      "ecole-pour-tous",
    ],
    guideName: "Clio",
    guideIntro:
      "Bienvenue dans la salle Culture et société, je suis Clio. Ici, on se souvient des moments que le monde a partagés : de grandes compétitions, un film qui a traversé les frontières et des engagements pris ensemble. Ouvrez chaque souvenir pour le faire revivre.",
    image: "/images/salles/societe.webp",
    imageAlt:
      "Le théâtre antique de Dionysos, au pied de l'Acropole d'Athènes",
    imageCredit: {
      author: "Jorge Láscar",
      license: "CC BY 2.0",
      source:
        "https://commons.wikimedia.org/wiki/File:Lascar_Theatre_of_Dionysus_(4517764326).jpg",
    },
  },
];
