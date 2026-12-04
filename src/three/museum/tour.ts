import { create } from "zustand";
import { EYE_HEIGHT } from "./layout";
import { useMuseumHud } from "./hudStore";
import { museumTargetsById, type TargetKind } from "./runtime";
import { HALL_ID, HALL_OVERVIEW_ID, findStop, museumSpaces, spaceOf, type Space, type Stop, type Viewpoint } from "./views";

/*
 * La visite : on ne marche pas, on passe d'un point de vue à l'autre.
 * - Dans un espace, la caméra glisse jusqu'au point suivant.
 * - D'un espace à l'autre (hall ↔ salle), l'écran s'éteint puis se rallume.
 * - Une porte s'ouvre avant le passage.
 * Le clavier, la souris et les boutons appellent les mêmes commandes.
 */

export type Focus = { id: string; label: string; kind: TargetKind } | null;

export type TourState = {
  spaceId: string;
  stopId: string;
  /** Vrai quand on se tient près d'une œuvre (après « Avancer »). */
  close: boolean;
  /** Vrai pendant un déplacement : les commandes attendent. */
  busy: boolean;
  /** Écran éteint (0 = visible, 1 = noir), pendant les changements de salle. */
  fade: number;
  /** Cible visée depuis le point de vue courant. */
  focus: Focus;
  /** Aide affichée à l'écran, la première fois seulement. */
  helpVisible: boolean;
};

export const useTour = create<TourState>()(() => ({
  spaceId: HALL_ID,
  stopId: HALL_OVERVIEW_ID,
  close: false,
  busy: false,
  fade: 0,
  focus: null,
  helpVisible: false,
}));

const GLIDE_SECONDS = 1.1;
const DOOR_SECONDS = 0.8;
const FADE_SECONDS = 0.35;
const LOOK_SPEED = 0.0035; // radian par pixel de glissement
const MAX_YAW = 1.2;
const MAX_PITCH = 0.6;
const DOOR_PREFIX = "door:";
const HELP_KEY = "musee-aide-vue";

/** Pose de la caméra : position, lacet et tangage. */
export type View = { x: number; y: number; z: number; yaw: number; pitch: number };

type Next = (() => void) | null;

type Anim =
  | {
      kind: "glide";
      from: View;
      to: View;
      stop: Stop;
      close: boolean;
      elapsed: number;
      duration: number;
      then: Next;
    }
  | { kind: "door"; roomId: string; entry: string; elapsed: number; duration: number }
  | {
      kind: "fade";
      phase: "out" | "in";
      stop: Stop;
      close: boolean;
      elapsed: number;
      then: Next;
    };

const TAU = Math.PI * 2;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Interpolation d'angle par le plus court chemin. */
function lerpAngle(a: number, b: number, k: number): number {
  let delta = (b - a) % TAU;
  if (delta > Math.PI) delta -= TAU;
  if (delta < -Math.PI) delta += TAU;
  return a + delta * k;
}

/**
 * Écart d'angle de `a` vers `b` dans un sens imposé. Le lacet augmente quand
 * la caméra tourne vers la gauche : tourner à droite (1) donne un écart
 * négatif ou nul, tourner à gauche (-1) un écart positif ou nul.
 */
function turnDelta(a: number, b: number, turn: 1 | -1): number {
  let delta = (((b - a) % TAU) + TAU) % TAU; // entre 0 et 2π
  if (delta < 1e-6 || TAU - delta < 1e-6) return 0;
  if (turn === 1) delta -= TAU;
  return delta;
}

const easeInOut =(t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function viewOf(point: Viewpoint, pitch = 0): View {
  return { x: point.x, y: EYE_HEIGHT, z: point.z, yaw: point.yaw, pitch };
}

function focusOf(stop: Stop): Focus {
  if (!stop.focus) return null;
  const kind: TargetKind =
    stop.kind === "door" ? "door" : stop.kind === "quiz" ? "quiz" : stop.kind === "entry" ? "guide" : "exhibit";
  return { id: stop.focus, label: stop.label, kind };
}

class Tour {
  private spaceId = HALL_ID;
  private index = 0;
  private closeUp = false;
  private anim: Anim | null = null;
  private reduce = false;
  private look = { yaw: 0, pitch: 0 };
  private pending: string | null = null;

  /** Pose courante de la caméra, lue à chaque frame par le Navigator. */
  pose: View = viewOf(museumSpaces[0].stops[0].eye);
  /** Avancée de l'ouverture de chaque porte (0 fermée, 1 ouverte), lue par les portes. */
  doorProgress: Record<string, number> = {};

  get stopId(): string {
    return this.stop.id;
  }

  private get stop(): Stop {
    const space = this.space();
    return space.stops[this.index] ?? space.stops[0];
  }

  private space(): Space {
    return spaceOf(this.spaceId) ?? museumSpaces[0];
  }

  get busy(): boolean {
    return this.anim !== null;
  }

  setReduceMotion(value: boolean): void {
    this.reduce = value;
  }

  /** Affiche l'aide si l'utilisateur ne l'a pas encore fermée. */
  showHelpIfNew(): void {
    let seen = false;
    try {
      seen = window.localStorage.getItem(HELP_KEY) === "1";
    } catch {
      seen = false;
    }
    useTour.setState({ helpVisible: !seen });
  }

  dismissHelp(): void {
    if (!useTour.getState().helpVisible) return;
    try {
      window.localStorage.setItem(HELP_KEY, "1");
    } catch {
      // Pas de stockage : l'aide reviendra à la prochaine visite.
    }
    useTour.setState({ helpVisible: false });
  }

  // ── Commandes ────────────────────────────────────────────────────

  /** Point de vue suivant dans l'espace courant (flèche droite, D). */
  next(): void {
    this.step(1);
  }

  /** Point de vue précédent dans l'espace courant (flèche gauche, Q ou A). */
  prev(): void {
    this.step(-1);
  }

  /** Cible suivante qui a un élément à regarder (Tab), ou précédente (Maj+Tab). */
  focusStep(direction: 1 | -1): void {
    if (this.busy) return;
    const stops = this.space().stops;
    for (let i = 1; i <= stops.length; i++) {
      const at = (((this.index + direction * i) % stops.length) + stops.length) % stops.length;
      const candidate = stops[at];
      if (candidate.focus) {
        this.glideTo(candidate, false);
        return;
      }
    }
  }

  /** Avancer vers ce qui est en face : ouvrir la porte, ou se rapprocher de l'œuvre. */
  forward(): void {
    if (this.busy) return;
    const stop = this.stop;
    if (stop.kind === "door") {
      this.openDoor(stop);
      return;
    }
    if (!this.closeUp && stop.near) this.glideTo(stop, true);
  }

  /** Reculer : revenir au point de vue large, puis à l'entrée de la salle, puis au hall. */
  back(): void {
    if (this.busy) return;
    const stop = this.stop;
    if (this.closeUp) {
      this.glideTo(stop, false);
      return;
    }
    if (stop.kind === "entry" && stop.link) {
      const door = findStop(stop.link);
      if (door) this.fadeTo(door.stop, false, null);
      return;
    }
    if (stop.kind === "door") {
      this.glideTo(museumSpaces[0].stops[0], false);
      return;
    }
    if (this.spaceId !== HALL_ID) {
      this.glideTo(this.space().stops[0], false);
    }
  }

  /** Revenir au centre du hall (Échap, bouton « Retour au hall »). */
  home(): void {
    if (this.busy) return;
    const overview = museumSpaces[0].stops[0];
    if (this.spaceId === HALL_ID) {
      if (this.stop.id !== overview.id) this.glideTo(overview, false);
      return;
    }
    this.fadeTo(overview, false, null);
  }

  /** Ouvrir ce qui est visé : porte, œuvre ou quiz (Entrée, E, bouton « Ouvrir »). */
  activate(): void {
    if (this.busy) return;
    const stop = this.stop;
    if (!stop.focus) return;
    if (stop.kind === "door") {
      this.openDoor(stop);
      return;
    }
    museumTargetsById.get(stop.focus)?.activate();
  }

  /** Aller à un point de vue précis (clic sur un point au sol, ou sur une cible). */
  goToStop(id: string, openAfter: string | null = null): void {
    if (this.busy) return;
    const found = findStop(id);
    if (!found) return;
    const arrive = () => this.arrived(openAfter);
    if (found.space.id === this.spaceId) this.glideTo(found.stop, false, arrive);
    else this.fadeTo(found.stop, false, arrive);
  }

  /** Glisser pour regarder autour (sans quitter le point de vue). */
  drag(dx: number, dy: number): void {
    if (this.busy) return;
    this.look.yaw = clamp(this.look.yaw - dx * LOOK_SPEED, -MAX_YAW, MAX_YAW);
    this.look.pitch = clamp(this.look.pitch - dy * LOOK_SPEED, -MAX_PITCH, MAX_PITCH);
  }

  // ── Mouvements ───────────────────────────────────────────────────

  /**
   * Flèche droite / gauche : la caméra tourne toujours du côté de la flèche.
   * Les points de vue forment une boucle (views.ts : mur gauche vers le fond,
   * quiz, mur droit vers l'entrée). L'entrée d'une salle est hors de la
   * boucle : on y regarde le fond, donc → mène à la première œuvre du mur
   * droit et ← à celle du mur gauche. ↓ ramène toujours à l'entrée.
   */
  private step(direction: 1 | -1): void {
    if (this.busy) return;
    const current = this.stop;
    const ring = this.space().stops.filter((stop) => stop.kind !== "entry");
    if (ring.length === 0) return;
    let target: Stop | undefined;
    if (current.kind === "entry") {
      target = direction === 1 ? ring[ring.length - 1] : ring[0];
    } else {
      const at = ring.indexOf(current);
      target = ring[(at + direction + ring.length) % ring.length];
    }
    if (target && target !== current) this.glideTo(target, false, null, direction);
  }

  /** Après un déplacement vers une cible cliquée : l'ouvrir si c'est bien elle. */
  private arrived(openAfter: string | null): void {
    if (!openAfter) return;
    if (this.stop.focus === openAfter) this.activate();
  }

  private openDoor(stop: Stop): void {
    if (!stop.link || !stop.focus) return;
    this.look = { yaw: 0, pitch: 0 };
    this.anim = {
      kind: "door",
      roomId: stop.focus.slice(DOOR_PREFIX.length),
      entry: stop.link,
      elapsed: 0,
      duration: this.reduce ? 0 : DOOR_SECONDS,
    };
    this.publish();
  }

  /**
   * `turn` : sens de rotation imposé (1 = vers la droite, -1 = vers la gauche),
   * pour que la caméra tourne du côté de la flèche, même pour un demi-tour.
   * Sans `turn`, elle tourne par le plus court chemin.
   */
  private glideTo(stop: Stop, close: boolean, then: Next = null, turn: 1 | -1 | 0 = 0): void {
    this.look = { yaw: 0, pitch: 0 };
    const target = viewOf(close && stop.near ? stop.near : stop.eye);
    const from = { ...this.pose };
    // L'écart est fixé ici ; tickGlide l'interpole tel quel.
    target.yaw =
      turn === 0
        ? lerpAngle(from.yaw, target.yaw, 1)
        : from.yaw + turnDelta(from.yaw, target.yaw, turn);
    this.anim = {
      kind: "glide",
      from,
      to: target,
      stop,
      close,
      elapsed: 0,
      duration: this.reduce ? 0 : GLIDE_SECONDS,
      then,
    };
    this.publish();
  }

  private fadeTo(stop: Stop, close: boolean, then: Next): void {
    this.look = { yaw: 0, pitch: 0 };
    this.anim = { kind: "fade", phase: "out", stop, close, elapsed: 0, then };
    this.publish();
  }

  /** Chaque frame : fait avancer le déplacement en cours et met à jour la pose. */
  tick(delta: number): void {
    const anim = this.anim;
    if (!anim) {
      this.pose = this.idlePose();
      return;
    }
    anim.elapsed += delta;
    if (anim.kind === "glide") this.tickGlide(anim);
    else if (anim.kind === "door") this.tickDoor(anim);
    else this.tickFade(anim);
  }

  private idlePose(): View {
    const base = viewOf(this.stop.near && this.closeUp ? this.stop.near : this.stop.eye);
    return { ...base, yaw: base.yaw + this.look.yaw, pitch: this.look.pitch };
  }

  private tickGlide(anim: Extract<Anim, { kind: "glide" }>): void {
    const k = anim.duration > 0 ? Math.min(1, anim.elapsed / anim.duration) : 1;
    const e = easeInOut(k);
    const { from, to } = anim;
    this.pose = {
      x: lerp(from.x, to.x, e),
      y: EYE_HEIGHT,
      z: lerp(from.z, to.z, e),
      yaw: lerp(from.yaw, to.yaw, e),
      pitch: lerp(from.pitch, to.pitch, e),
    };
    if (k < 1) return;
    this.anim = null;
    this.commit(anim.stop, anim.close);
    this.publish();
    anim.then?.();
  }

  private tickDoor(anim: Extract<Anim, { kind: "door" }>): void {
    const k = anim.duration > 0 ? Math.min(1, anim.elapsed / anim.duration) : 1;
    this.doorProgress[anim.roomId] = k;
    if (k < 1) return;
    this.anim = null;
    const entry = findStop(anim.entry);
    if (entry) this.fadeTo(entry.stop, false, null);
    else this.publish();
  }

  private tickFade(anim: Extract<Anim, { kind: "fade" }>): void {
    const duration = this.reduce ? 0 : FADE_SECONDS;
    const k = duration > 0 ? Math.min(1, anim.elapsed / duration) : 1;

    if (anim.phase === "out") {
      useTour.setState({ fade: k });
      if (k < 1) return;
      this.commit(anim.stop, anim.close);
      this.pose = viewOf(this.closeUp && anim.stop.near ? anim.stop.near : anim.stop.eye);
      this.look = { yaw: 0, pitch: 0 };
      anim.phase = "in";
      anim.elapsed = 0;
      this.publish({ fade: 1 });
      return;
    }

    useTour.setState({ fade: 1 - k });
    if (k < 1) return;
    this.anim = null;
    this.publish({ fade: 0 });
    anim.then?.();
  }

  /** Le point de vue atteint devient le point de vue courant. */
  private commit(stop: Stop, close: boolean): void {
    const previous = this.spaceId;
    const found = findStop(stop.id);
    if (found) {
      this.spaceId = found.space.id;
      this.index = found.index;
    }
    this.closeUp = close && stop.near !== null;
    if (this.spaceId !== previous) this.announce(this.space());
  }

  private announce(space: Space): void {
    const hud = useMuseumHud.getState();
    if (space.id === HALL_ID) {
      hud.showNotice("Hall du musée", "Choisissez la salle suivante.");
    } else {
      hud.showNotice(space.title, "Ses souvenirs s'effacent. Approchez-vous des expositions pour les faire revivre.");
    }
  }

  /** Recopie l'état logique dans le store, pour l'interface. */
  private publish(extra: Partial<TourState> = {}): void {
    const stop = this.stop;
    useTour.setState({
      spaceId: this.spaceId,
      stopId: stop.id,
      close: this.closeUp,
      busy: this.busy,
      focus: this.busy ? null : focusOf(stop),
      ...extra,
    });
  }
}

/** Le visiteur de la visite : une seule instance pour tout le musée. */
export const tour = new Tour();
