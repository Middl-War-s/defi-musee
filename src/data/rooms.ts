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
