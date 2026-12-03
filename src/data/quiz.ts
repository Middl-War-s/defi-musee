import type { QuizQuestion } from "../types";

export const quiz: QuizQuestion[] = [
  // ── Environnement ──────────────────────────────────────────────
  {
    id: "env-1",
    roomId: "environnement",
    question:
      "À combien l'Accord de Paris cherche-t-il à limiter le réchauffement, si possible ?",
    choices: ["1,5 °C", "3 °C", "4 °C", "5 °C"],
    answerIndex: 0,
    explanation:
      "L'Accord vise un réchauffement nettement inférieur à 2 °C, en poursuivant les efforts pour le limiter à 1,5 °C.",
  },
  {
    id: "env-2",
    roomId: "environnement",
    question:
      "Quel accord a permis à la couche d'ozone de commencer à se reconstituer ?",
    choices: [
      "Le Protocole de Kyoto",
      "Le Protocole de Montréal",
      "L'Accord de Paris",
      "Le traité sur la haute mer",
    ],
    answerIndex: 1,
    explanation:
      "Le Protocole de Montréal a permis d'éliminer près de 99 % des substances qui détruisent l'ozone.",
  },
  {
    id: "env-3",
    roomId: "environnement",
    question:
      "Quelle part des terres et des mers le cadre de Kunming-Montréal veut-il protéger d'ici 2030 ?",
    choices: ["10 %", "20 %", "30 %", "50 %"],
    answerIndex: 2,
    explanation:
      "C'est la cible « 30x30 » : protéger au moins 30 % des terres et des mers d'ici 2030.",
  },

  // ── Santé ──────────────────────────────────────────────────────
  {
    id: "sante-1",
    roomId: "sante",
    question: "À quoi sert la technologie CRISPR-Cas9 ?",
    choices: [
      "Observer les étoiles",
      "Couper l'ADN à un endroit précis",
      "Fabriquer des vaccins en poudre",
      "Mesurer la pollution de l'air",
    ],
    answerIndex: 1,
    explanation:
      "CRISPR-Cas9 agit comme des « ciseaux génétiques » qui coupent l'ADN là où on le souhaite.",
  },
  {
    id: "sante-2",
    roomId: "sante",
    question:
      "En quelle année la Région africaine de l'OMS a-t-elle été certifiée libre de la polio sauvage ?",
    choices: ["2010", "2016", "2020", "2024"],
    answerIndex: 2,
    explanation:
      "La certification date du 25 août 2020, quatre ans après le dernier cas détecté au Nigeria.",
  },
  {
    id: "sante-3",
    roomId: "sante",
    question:
      "Contre quelle maladie l'OMS a-t-elle recommandé un premier vaccin en 2021 ?",
    choices: ["La rougeole", "Le paludisme", "La grippe", "La tuberculose"],
    answerIndex: 1,
    explanation:
      "En octobre 2021, l'OMS a recommandé le vaccin RTS,S contre le paludisme pour les enfants à risque.",
  },

  // ── Technologie ────────────────────────────────────────────────
  {
    id: "tech-1",
    roomId: "technologie",
    question: "Où le boson de Higgs a-t-il été découvert en 2012 ?",
    choices: ["À la NASA", "Au CERN", "Au MIT", "À l'ESA"],
    answerIndex: 1,
    explanation:
      "Il a été découvert au Grand collisionneur de hadrons (LHC) du CERN, près de Genève.",
  },
  {
    id: "tech-2",
    roomId: "technologie",
    question:
      "Qu'a réussi le National Ignition Facility le 5 décembre 2022 ?",
    choices: [
      "Produire par fusion plus d'énergie que les lasers n'en ont apporté",
      "Mettre en service la première centrale à fusion",
      "Faire tourner un réacteur sans uranium pendant un an",
      "Découvrir un nouvel élément chimique",
    ],
    answerIndex: 0,
    explanation:
      "La réaction a libéré 3,15 mégajoules pour 2,05 mégajoules apportés par les lasers : c'est l'« ignition », une première scientifique.",
  },
  {
    id: "tech-3",
    roomId: "technologie",
    question: "Que prédit l'intelligence artificielle AlphaFold ?",
    choices: [
      "La météo",
      "La forme 3D des protéines",
      "Le cours de la bourse",
      "La trajectoire des astéroïdes",
    ],
    answerIndex: 1,
    explanation:
      "AlphaFold prédit la structure 3D des protéines, ce qui a valu à ses créateurs le prix Nobel de chimie 2024.",
  },

  // ── Espace ─────────────────────────────────────────────────────
  {
    // Ancienne question « tech-2 », déplacée avec les ondes gravitationnelles.
    id: "espace-1",
    roomId: "espace",
    question:
      "Qu'est-ce qui a produit les premières ondes gravitationnelles détectées en 2015 ?",
    choices: [
      "Une éruption solaire",
      "La fusion de deux trous noirs",
      "Une comète",
      "Un séisme",
    ],
    answerIndex: 1,
    explanation:
      "Les détecteurs LIGO ont capté le signal de deux trous noirs qui fusionnaient.",
  },
  {
    id: "espace-2",
    roomId: "espace",
    question:
      "Dans quel type de lumière le télescope James Webb observe-t-il l'Univers ?",
    choices: ["Les rayons X", "L'ultraviolet", "L'infrarouge", "Les ondes radio"],
    answerIndex: 2,
    explanation:
      "Webb observe en infrarouge : il voit à travers la poussière cosmique et capte la lumière des galaxies les plus lointaines.",
  },
  {
    id: "espace-3",
    roomId: "espace",
    question:
      "Dans quelle galaxie se trouve le premier trou noir photographié, en 2019 ?",
    choices: ["La Voie lactée", "Andromède", "M87", "Le Grand Nuage de Magellan"],
    answerIndex: 2,
    explanation:
      "Le trou noir M87* se trouve au cœur de la galaxie M87, à environ 55 millions d'années-lumière de la Terre.",
  },
];
