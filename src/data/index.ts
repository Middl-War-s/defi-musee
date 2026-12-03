import type {
  Ambiance,
  Exhibition,
  ExhibitionKind,
  HelpContent,
  HomeContent,
  ListeContent,
  QuizQuestion,
  Room,
} from "../types";
import { ambiance } from "./ambiance";
import { help } from "./help";
import { home } from "./home";
import { liste } from "./liste";
import { exhibitions } from "./exhibitions";
import { quiz } from "./quiz";
import { rooms } from "./rooms";
import { site } from "./site";

export function getRooms(): Room[] {
  return rooms;
}

export function getRoom(id: string): Room | undefined {
  return rooms.find((room) => room.id === id);
}

/** Toutes les expositions (utile pour le total du passeport). */
export function getExhibitions(): Exhibition[] {
  return exhibitions;
}

export function getExhibition(id: string): Exhibition | undefined {
  return exhibitions.find((exhibition) => exhibition.id === id);
}

/** Expositions d'une salle, dans l'ordre de `room.exhibitionIds`. */
export function getExhibitionsByRoom(roomId: string): Exhibition[] {
  const room = getRoom(roomId);
  if (!room) return [];
  return room.exhibitionIds
    .map((id) => getExhibition(id))
    .filter((exhibition): exhibition is Exhibition => exhibition !== undefined);
}

/** Nature d'une exposition : « fait » par défaut, « projection » si imaginée. */
export function getExhibitionKind(exhibition: Exhibition): ExhibitionKind {
  return exhibition.kind ?? "fait";
}

export function getQuizByRoom(roomId: string): QuizQuestion[] {
  return quiz.filter((question) => question.roomId === roomId);
}

export function getHelp(): HelpContent {
  return help;
}

export function getHome(): HomeContent {
  return home;
}

export function getAmbiance(page: "accueil" | "liste"): Ambiance {
  return ambiance[page];
}

export function getListe(): ListeContent {
  return liste;
}

/** La visite 3D (/musee) est-elle prête ? Voir src/data/site.ts. */
export function isMuseum3DReady(): boolean {
  return site.museum3DReady;
}

/**
 * Numéro d'archive d'une exposition (1, 2, 3…) dans l'ordre des salles, et le
 * nombre total d'archives. Ex. « ARCHIVE 07 / 16 ».
 */
export function getArchiveNumber(id: string): { number: number; total: number } {
  const ids = rooms.flatMap((room) => room.exhibitionIds);
  return { number: ids.indexOf(id) + 1, total: ids.length };
}

/** Libellé d'archive prêt à afficher, ex. « ARCHIVE 07 / 16 ». */
export function getArchiveLabel(id: string): string {
  const { number, total } = getArchiveNumber(id);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `ARCHIVE ${pad(number)} / ${pad(total)}`;
}
