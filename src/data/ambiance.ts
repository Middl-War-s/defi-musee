import type { Ambiance } from "../types";

/** Images d'ambiance : accueil et introduction de la version sans 3D. */
export const ambiance: Record<"accueil" | "liste", Ambiance> = {
  accueil: {
    image: "/images/ambiance/accueil.webp",
    imageAlt:
      "Les Piliers de la Création, colonnes de gaz et de poussière où naissent des étoiles, vus par le télescope James Webb",
    imageCredit: {
      author: "NASA, ESA, CSA, STScI (J. DePasquale, A. Koekemoer, A. Pagan)",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:Pillars_of_Creation_(NIRCam_Image).jpg",
    },
  },
  liste: {
    image: "/images/ambiance/liste.webp",
    imageAlt:
      "Une aurore australe verte au-dessus de la Terre, photographiée depuis la Station spatiale internationale",
    imageCredit: {
      author: "NASA, Scott Kelly",
      license: "Domaine public",
      source:
        "https://commons.wikimedia.org/wiki/File:ISS-44_Night_Earth_Observation_of_an_Aurora_Australis.jpg",
    },
  },
};
