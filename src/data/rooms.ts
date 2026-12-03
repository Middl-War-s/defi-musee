import type { Room } from "../types";

export const rooms: Room[] = [
  {
    id: "environnement",
    name: "Environnement",
    color: "#34D399",
    exhibitionIds: [
      "accord-de-paris",
      "kunming-montreal",
      "couche-ozone",
      "traite-haute-mer",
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
      "polio-afrique",
      "vaccins-arnm",
      "vaccin-paludisme",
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
      "alphafold",
      "fusion-nucleaire",
      "genome-complet",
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
      "ondes-gravitationnelles",
      "trou-noir",
      "ingenuity",
      "james-webb",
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
];
