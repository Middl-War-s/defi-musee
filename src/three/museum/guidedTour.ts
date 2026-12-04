import { getExhibition, getExhibitionsByRoom, getRoom, getRooms } from "@/src/data";
import type { Exhibition } from "@/src/types";
import { speak, stop } from "@/src/lib/guide";
import { useGuideStore } from "@/src/stores/guide";
import { useMuseumHud } from "./hudStore";
import { tour, useTour, type TourState } from "./tour";
import { doorStopId, exhibitStopId } from "./views";

/*
 * « Me guider » : le guide présente les œuvres d'une salle, par année, en se
 * plaçant devant chacune, puis propose la salle suivante et l'y conduit.
 *
 * La visite avance quand la lecture se termine (ou après 6 s si la voix est
 * coupée). Un déplacement du visiteur (flèche, Tab, Échap, clic, bouton) la
 * arrête : c'est le signal « je veux me déplacer moi-même ».
 */

/** Pas de visite quand la voix est coupée : temps donné pour lire le sous-titre. */
const MUTED_STEP_MS = 6000;
const NOTICE_TITLE = "Visite guidée";
const NOTICE_TEXT = "Le guide présente les œuvres, par année. Une flèche ou Échap arrête la visite.";

type Phase = "idle" | "walking" | "reading" | "leaving";
type GuideState = ReturnType<typeof useGuideStore.getState>;

let phase: Phase = "idle";
let roomName = "";
let queue: Exhibition[] = [];
let index = 0;
let nextRoomId: string | null = null;
let nextRoomName = "";
let closing = false;
/** Vrai pendant nos propres déplacements : ils ne comptent pas comme une commande du visiteur. */
let ownMove = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let unsubscribe: Array<() => void> = [];

export function isGuidedTourActive(): boolean {
  return phase !== "idle";
}

/** Lance la visite guidée de la salle `id`, à partir de l'entrée où le visiteur se trouve. */
export function startGuidedTour(id: string): void {
  if (phase !== "idle") return;
  const room = getRoom(id);
  const exhibitions = getExhibitionsByRoom(id).slice().sort((a, b) => a.year - b.year);
  if (!room || exhibitions.length === 0) return;

  const rooms = getRooms();
  const at = rooms.findIndex((candidate) => candidate.id === id);
  const next = at >= 0 ? rooms[at + 1] : undefined;

  roomName = room.name;
  queue = exhibitions;
  index = 0;
  closing = false;
  nextRoomId = next?.id ?? null;
  nextRoomName = next?.name ?? "";
  phase = "walking";
  unsubscribe = [useTour.subscribe(onTour), useGuideStore.subscribe(onGuide)];
  useMuseumHud.getState().showNotice(NOTICE_TITLE, NOTICE_TEXT);
  visit();
}

/** Arrête la visite et la voix du guide (un déplacement du visiteur, ou sa demande). */
export function cancelGuidedTour(): void {
  if (phase === "idle") return;
  end();
  stop();
}

/**
 * Appelé par GuideVoice à l'arrivée devant une œuvre. Renvoie vrai si la visite
 * guidée la lit elle-même : il ne faut alors pas la lire une seconde fois.
 */
export function onGuidedStop(exhibitionId: string): boolean {
  if (phase !== "walking" || queue[index]?.id !== exhibitionId) return false;
  arrive(exhibitionId);
  return true;
}

function visit(): void {
  const exhibition = queue[index];
  if (!exhibition) return;
  const stopId = exhibitStopId(exhibition.id);
  if (tour.stopId === stopId) {
    arrive(exhibition.id);
    return;
  }
  move(() => tour.goToStop(stopId));
  // Le déplacement n'a pas démarré (la visite était occupée) : inutile d'attendre.
  if (!tour.busy) cancelGuidedTour();
}

function arrive(exhibitionId: string): void {
  phase = "reading";
  const text = getExhibition(exhibitionId)?.summary;
  if (!text) {
    advance();
    return;
  }
  speak(text);
  armIfMuted();
}

/** Fin de lecture : œuvre suivante, puis fin de salle. */
function advance(): void {
  clearTimer();
  if (phase !== "reading") return;
  if (closing) {
    leave();
    return;
  }
  index += 1;
  if (index < queue.length) {
    phase = "walking";
    visit();
    return;
  }
  closing = true;
  speak(nextRoomId ? closingText(roomName, nextRoomName) : endText(roomName));
  armIfMuted();
}

/** Conduit le visiteur à la porte de la salle suivante, qui s'ouvre. */
function leave(): void {
  const door = nextRoomId;
  if (!door) {
    end();
    return;
  }
  phase = "leaving";
  move(() => tour.goToStop(doorStopId(door), `door:${door}`));
  if (!tour.busy) cancelGuidedTour();
}

/** Un déplacement du visiteur (flèche, Tab, Échap, clic, bouton) arrête la visite. */
function onTour(state: TourState, previous: TourState): void {
  if (phase === "idle") return;
  if (phase === "leaving") {
    if (state.spaceId === nextRoomId) end();
    return;
  }
  if (state.busy && !previous.busy && !ownMove) cancelGuidedTour();
}

/** Fin de lecture détectée par le sous-titre, et voix coupée en cours de lecture. */
function onGuide(state: GuideState, previous: GuideState): void {
  if (phase !== "reading") return;
  if (previous.subtitle !== null && state.subtitle === null) {
    advance();
    return;
  }
  if (state.muted && !previous.muted) armTimer();
  if (!state.muted && previous.muted) clearTimer();
}

function armIfMuted(): void {
  if (useGuideStore.getState().muted) armTimer();
}

function armTimer(): void {
  clearTimer();
  timer = setTimeout(advance, MUTED_STEP_MS);
}

function clearTimer(): void {
  if (timer !== null) {
    clearTimeout(timer);
    timer = null;
  }
}

/** Termine la visite sans toucher à la voix (une lecture peut continuer, par exemple l'intro de la salle suivante). */
function end(): void {
  phase = "idle";
  clearTimer();
  for (const unsub of unsubscribe) unsub();
  unsubscribe = [];
}

function move(action: () => void): void {
  ownMove = true;
  try {
    action();
  } finally {
    ownMove = false;
  }
}

function closingText(room: string, next: string): string {
  return `Fin de la salle ${room}. La salle suivante est ${next}. Je vous y conduis.`;
}

function endText(room: string): string {
  return `Fin de la salle ${room}. Merci pour votre visite.`;
}
