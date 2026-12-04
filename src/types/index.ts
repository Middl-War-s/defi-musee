export type Exhibition = {
  id: string;
  roomId: string; // "environnement" | "sante" | "technologie" | "espace"
  title: string;
  year: number;
  summary: string;
  impact: string;
  source: string; // URL
  image?: string; // chemin dans public/, ex. "/images/expositions/alphafold.webp"
  imageAlt?: string; // description de l'image (accessibilité)
  imageCredit?: ImageCredit;
  /**
   * « fait » : événement réel et sourcé (valeur par défaut si absent).
   * « projection » : avenir imaginé, toujours signalé comme fictif.
   */
  kind?: ExhibitionKind;
};

export type ExhibitionKind = "fait" | "projection";

export type Room = {
  id: string;
  name: string;
  color: string;
  exhibitionIds: string[];
  /** Nom court du guide de la salle (affiché et utilisé par la 3D). */
  guideName: string;
  /** Présentation de la salle lue par le guide (2 à 3 phrases). */
  guideIntro: string;
  image?: string;
  imageAlt?: string;
  imageCredit?: ImageCredit;
};

/** Crédit d'une image : à afficher en petit à côté de l'image. */
export type ImageCredit = {
  author: string;
  license: string; // ex. "CC BY-SA 4.0", "Domaine public"
  source: string; // URL de la page de l'image (Wikimedia Commons)
};

/** Image d'ambiance (accueil, introduction de /liste). */
export type Ambiance = {
  image: string;
  imageAlt: string;
  imageCredit: ImageCredit;
};

export type QuizQuestion = {
  id: string;
  roomId: string;
  question: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
};

/** Une étape du tutoriel d’aide. */
export type HelpStep = {
  id: string;
  title: string;
  text: string;
  keys?: string[]; // touches à afficher (ex. "Z", "←")
};

export type HelpContent = {
  title: string;
  steps: HelpStep[];
  noThreeD: { text: string; label: string; href: string };
};

export type HomeContent = {
  eyebrow?: string; // petite ligne au-dessus du titre
  title: string;
  tagline: string; // la phrase d'appel, bien visible
  story?: string; // le contexte « 2046 », affiché en second plan
  enter: { label: string; href: string };
  noThreeD: { label: string; href: string };
  /** Bouton vers la visite 3D (affiché si la 3D est prête). */
  visit3d?: { label: string; href: string; ariaLabel: string };
};

export type ListeContent = {
  eyebrow: string;
  title: string;
  tagline: string;
  start: string; // bouton quand rien n'est découvert
  continue: string; // bouton en cours de visite
  restart: string; // bouton quand tout est découvert
  /** Lien vers la visite 3D, en haut du hall (affiché si la 3D est prête). */
  back3d: { label: string; href: string; ariaLabel?: string };
  /** Section du hall où se trouvent la sphère et les portes des salles. */
  hall: { title: string; intro: string };
  /** Constellation des expositions, dans le hall. */
  constellation: { title: string; intro: string };
  /** Bouton de la dernière salle, vers l'écran récapitulatif. */
  finish: string;
  /** Écran récapitulatif de fin de visite (/liste/bilan). */
  recap: {
    title: string;
    intro: string;
    complete: string; // message quand tout le musée est découvert
  };
};
