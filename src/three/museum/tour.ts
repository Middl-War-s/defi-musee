import { create } from "zustand";
import { EYE_HEIGHT, lookYaw, museumLayout, type Box, type Vec2 } from "./layout";
import { useMuseumHud } from "./hudStore";
import { input } from "./input";
import { museumTargetsById, type TargetKind } from "./runtime";
import {
  HALL_ID,
  HALL_OVERVIEW_ID,
  doorSides,
  findStop,
  spaceOf,
  targetsOf,
  type FocusTarget,
  type Stop,
} from "./views";

/*
 * Le visiteur : il marche librement dans le musée, à hauteur d'yeux fixe.
 * - Clavier, boutons et joystick donnent une direction ; la vitesse monte et
 *   descend en douceur, indépendamment du nombre d'images par seconde.
 * - Les murs, piliers, socles et bornes l'arrêtent : il glisse le long d'eux.
 * - Un clic sur une œuvre, Tab ou la visite guidée le font marcher seul
 *   jusqu'à un point de vue, en passant par les portes.
 * L'état utile à l'interface est recopié dans le store `useTour`.
 */

export type Focus = { id: string; label: string; kind: TargetKind } | null;

export type TourState = {
  /** Espace où se tient le visiteur : "hall" ou l'id d'une salle. */
  spaceId: string;
  /** Point de vue où l'on se tient (après une marche automatique), ou "". */
  stopId: string;
  /** Vrai pendant une marche automatique ou un fondu. */
  busy: boolean;
  /** Écran éteint (0 = visible, 1 = noir), pour « Retour au hall ». */
  fade: number;
  /** Cible visée (regard à moins de 3 m, ou Tab). */
  focus: Focus;
  /** Aide courte de la première visite. */
  helpVisible: boolean;
  /** Liste des touches (H ou ?). */
  keysVisible: boolean;
  /** Menu Échap : Retour au hall, Quitter la 3D. */
  menuOpen: boolean;
  /** Vrai quand la scène reçoit le clavier (le canvas, ou rien, a le focus). */
  sceneActive: boolean;
  /** Souris verrouillée (pointer lock). */
  pointerLocked: boolean;
};

export const useTour = create<TourState>()(() => ({
  spaceId: HALL_ID,
  stopId: HALL_OVERVIEW_ID,
  busy: false,
  fade: 0,
  focus: null,
  helpVisible: false,
  keysVisible: false,
  menuOpen: false,
  sceneActive: true,
  pointerLocked: false,
}));

/** Pose de la caméra : position, lacet et tangage. */
export type View = { x: number; y: number; z: number; yaw: number; pitch: number };

const WALK_SPEED = 1.4; // m/s, pas de visiteur de musée
const RUN_FACTOR = 1.6; // Maj
const AUTO_SPEED = 2; // m/s, marche automatique (clic, Tab, visite guidée)
const ACCEL = 6; // réactivité au démarrage (1/s)
const BRAKE = 9; // réactivité au freinage (1/s)
const TURN_SPEED = 1.9; // rad/s, flèches gauche et droite
const TURN_ACCEL = 10;
const LOOK_SPEED = 0.0035; // rad par pixel de glissement
const LOCKED_LOOK_SPEED = 0.0022; // rad par pixel, souris verrouillée
const MAX_PITCH = 1.2;
const RADIUS = 0.3; // le visiteur est un cercle de 30 cm de rayon
const FOCUS_DISTANCE = 3; // on vise une œuvre à moins de 3 m
const FOCUS_COS = Math.cos((28 * Math.PI) / 180); // dans un cône de 28°
const DOOR_OPEN_DISTANCE = 3.5;
const FADE_SECONDS = 0.35;
const MAX_STEP = 0.05; // pas de simulation (s) : collisions et lissages restent stables
const MAX_FRAME = 0.25; // au-delà (onglet en pause), on ne rattrape pas
const HELP_KEY = "musee-aide-vue";
/** Obstacles ronds contournés par la marche automatique (centre, rayon). */
const DETOURS: { c: Vec2; r: number }[] = [
  { c: { x: 0, z: 0 }, r: 2.2 },
  ...museumLayout.rooms.flatMap((room) => [
    { c: room.guide.pos, r: 0.8 },
    ...(room.console ? [{ c: room.console.center, r: 1.2 }] : []),
  ]),
];

type Auto = {
  path: Vec2[];
  /** Orientation à l'arrivée, ou null pour garder celle de la marche. */
  yaw: number | null;
  stop: Stop | null;
  then: (() => void) | null;
  watch: { x: number; z: number; time: number };
};

type Fade = { phase: "out" | "in"; elapsed: number; to: Stop };

const TAU = Math.PI * 2;

/** Écart d'angle le plus court de `a` vers `b`. */
function angleGap(a: number, b: number): number {
  let delta = (b - a) % TAU;
  if (delta > Math.PI) delta -= TAU;
  if (delta < -Math.PI) delta += TAU;
  return delta;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
/** Facteur de lissage exponentiel, indépendant du framerate. */
const smoothing = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
const dist = (a: Vec2, b: Vec2) => Math.hypot(a.x - b.x, a.z - b.z);

const inside = (box: Box, p: Vec2, margin = 0) =>
  p.x >= box.minX - margin && p.x <= box.maxX + margin && p.z >= box.minZ - margin && p.z <= box.maxZ + margin;

/** Repousse le cercle du visiteur hors des volumes : il glisse le long des murs. */
function collide(p: Vec2): Vec2 {
  const out = { ...p };
  for (let pass = 0; pass < 3; pass++) {
    let pushed = false;
    for (const box of museumLayout.colliders) {
      if (!inside(box, out, RADIUS)) continue;
      const qx = clamp(out.x, box.minX, box.maxX);
      const qz = clamp(out.z, box.minZ, box.maxZ);
      const dx = out.x - qx;
      const dz = out.z - qz;
      const d = Math.hypot(dx, dz);
      if (d >= RADIUS) continue;
      pushed = true;
      if (d > 1e-6) {
        out.x = qx + (dx / d) * RADIUS;
        out.z = qz + (dz / d) * RADIUS;
      } else {
        // Centre dans la boîte : on sort par le côté le plus proche.
        const exits = [
          { x: box.minX - RADIUS - out.x, z: 0 },
          { x: box.maxX + RADIUS - out.x, z: 0 },
          { x: 0, z: box.minZ - RADIUS - out.z },
          { x: 0, z: box.maxZ + RADIUS - out.z },
        ].sort((a, b) => Math.abs(a.x + a.z) - Math.abs(b.x + b.z));
        out.x += exits[0].x;
        out.z += exits[0].z;
      }
    }
    if (!pushed) break;
  }
  return out;
}

/** Vrai si le point est sur un sol (hall ou salle) : on ne sort jamais du musée. */
function walkable(p: Vec2): boolean {
  if (inside(museumLayout.hallFloor, p, 0.01)) return true;
  return museumLayout.rooms.some((room) => inside(room.floor, p, 0.01));
}

/** L'espace qui contient le point : une salle, sinon le hall. */
function spaceAt(p: Vec2): string {
  return museumLayout.rooms.find((room) => inside(room.floor, p))?.room.id ?? HALL_ID;
}

/** Ajoute un détour si le segment a→b frôle un obstacle rond. */
function avoid(a: Vec2, b: Vec2): Vec2[] {
  for (const { c, r } of DETOURS) {
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const len2 = abx * abx + abz * abz;
    if (len2 < 1e-6) continue;
    const t = clamp(((c.x - a.x) * abx + (c.z - a.z) * abz) / len2, 0, 1);
    if (t <= 0 || t >= 1) continue;
    const q = { x: a.x + abx * t, z: a.z + abz * t };
    const d = dist(q, c);
    if (d >= r) continue;
    // Contourne par le côté où passe déjà le segment.
    let nx = q.x - c.x;
    let nz = q.z - c.z;
    if (Math.hypot(nx, nz) < 1e-3) {
      nx = -abz;
      nz = abx;
    }
    const n = Math.hypot(nx, nz);
    return [{ x: c.x + (nx / n) * (r + 0.4), z: c.z + (nz / n) * (r + 0.4) }];
  }
  return [];
}

/** Chemin de `from` à `to` : par les portes si l'on change d'espace, en contournant les obstacles. */
function planPath(from: Vec2, to: Vec2): Vec2[] {
  const fromSpace = spaceAt(from);
  const toSpace = spaceAt(to);
  const points: Vec2[] = [];
  if (fromSpace !== toSpace) {
    const leave = fromSpace === HALL_ID ? null : doorSides(fromSpace);
    const enter = toSpace === HALL_ID ? null : doorSides(toSpace);
    if (leave) points.push(leave.room, leave.hall);
    if (enter) points.push(enter.hall, enter.room);
  }
  points.push(to);
  const path: Vec2[] = [];
  let last = from;
  for (const point of points) {
    path.push(...avoid(last, point), point);
    last = point;
  }
  return path;
}

function modalOpen(): boolean {
  return typeof document !== "undefined" && document.querySelector("dialog[open]") !== null;
}

class Tour {
  private pos: Vec2;
  private yaw: number;
  private pitch = 0;
  private vel = { x: 0, z: 0 };
  private yawVel = 0;
  private reduce = false;
  private auto: Auto | null = null;
  private fadeAnim: Fade | null = null;
  /** Orientation visée après Tab ou à l'arrivée d'une marche. */
  private aim: { yaw: number; pitch: number; then: (() => void) | null } | null = null;
  private tabFocus: FocusTarget | null = null;
  private gazeFocus: FocusTarget | null = null;
  private spaceId = HALL_ID;
  private lastStop: Stop | null = null;
  private canvas: HTMLElement | null = null;

  /** Pose courante de la caméra, lue à chaque frame par le Navigator. */
  pose: View;
  /** Ouverture de chaque porte (0 fermée, 1 ouverte), lue par les portes. */
  doorProgress: Record<string, number> = {};

  constructor() {
    const start = findStop(HALL_OVERVIEW_ID)?.stop ?? null;
    this.pos = start ? { x: start.eye.x, z: start.eye.z } : { x: 0, z: 5 };
    this.yaw = start?.eye.yaw ?? 0;
    this.lastStop = start;
    this.pose = this.view();
  }

  get stopId(): string {
    return this.currentStop()?.id ?? "";
  }

  /** Position du visiteur au sol (lecture seule, pour l'éclairage). */
  get position(): Readonly<Vec2> {
    return this.pos;
  }

  /** Espace où se tient le visiteur : "hall" ou l'id d'une salle. */
  get space(): string {
    return this.spaceId;
  }

  get busy(): boolean {
    return this.auto !== null || this.fadeAnim !== null;
  }

  setReduceMotion(value: boolean): void {
    this.reduce = value;
  }

  setCanvas(canvas: HTMLElement | null): void {
    this.canvas = canvas;
  }

  /** Rend le clavier à la scène (après un bouton de l'interface). */
  focusScene(): void {
    this.canvas?.focus({ preventScroll: true });
  }

  setSceneActive(active: boolean): void {
    if (useTour.getState().sceneActive !== active) useTour.setState({ sceneActive: active });
    if (!active) input.reset();
  }

  setPointerLocked(locked: boolean): void {
    useTour.setState({ pointerLocked: locked });
  }

  // ── Aide et menu ─────────────────────────────────────────────────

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

  toggleKeys(): void {
    this.dismissHelp();
    useTour.setState((state) => ({ keysVisible: !state.keysVisible }));
  }

  openMenu(): void {
    input.reset();
    this.cancelAuto();
    if (document.pointerLockElement) document.exitPointerLock();
    useTour.setState({ menuOpen: true, keysVisible: false });
  }

  closeMenu(): void {
    useTour.setState({ menuOpen: false });
  }

  // ── Commandes ────────────────────────────────────────────────────

  /** Regarder autour (glisser, souris verrouillée, doigt). */
  look(dx: number, dy: number, locked = false): void {
    if (this.fadeAnim) return;
    const speed = locked ? LOCKED_LOOK_SPEED : LOOK_SPEED;
    this.cancelAuto();
    this.aim = null;
    this.clearTabFocus();
    this.yaw -= dx * speed;
    this.pitch = clamp(this.pitch - dy * speed, -MAX_PITCH, MAX_PITCH);
  }

  /**
   * Tab (1) ou Maj+Tab (-1) : cible suivante de l'espace, et la caméra se
   * tourne vers elle. Renvoie faux en bout de liste, pour laisser Tab sortir
   * de la scène vers les boutons de la page.
   */
  focusStep(direction: 1 | -1): boolean {
    if (this.fadeAnim) return false;
    const list = targetsOf(this.spaceId);
    const at = this.tabFocus ? list.findIndex((item) => item.id === this.tabFocus?.id) : -1;
    const next = at === -1 ? (direction === 1 ? 0 : list.length - 1) : at + direction;
    const target = list[next];
    if (!target) {
      this.clearTabFocus();
      return false;
    }
    this.cancelAuto();
    this.tabFocus = target;
    this.aimAt(target.point);
    this.publishFocus();
    return true;
  }

  /** Ouvrir ce qui est visé : œuvre, quiz ou porte (Entrée, Espace, E, bouton « Ouvrir »). */
  activate(): void {
    if (this.fadeAnim) return;
    const target = this.tabFocus ?? this.gazeFocus;
    if (!target) return;
    input.reset();
    museumTargetsById.get(target.id)?.activate();
  }

  /** Clic ou toucher sur une cible : l'ouvrir si elle est proche, sinon s'en approcher. */
  pick(id: string): void {
    if (this.fadeAnim) return;
    const target = targetsOf(this.spaceId).find((item) => item.id === id);
    const near = target ? this.distanceTo(target) <= FOCUS_DISTANCE : false;
    if (near || id.startsWith("door:")) {
      museumTargetsById.get(id)?.activate();
      return;
    }
    const registered = museumTargetsById.get(id);
    if (registered) this.goToStop(registered.stopId);
  }

  /** Clic sur le sol : marcher jusque-là. */
  walkTo(point: Vec2): void {
    if (this.fadeAnim || !walkable(point)) return;
    const free = collide(point);
    this.startAuto(free, null, null, null);
  }

  /** Passer la porte d'une salle : y entrer depuis le hall, ou en sortir vers le hall. */
  passDoor(roomId: string): void {
    if (this.fadeAnim) return;
    const door = museumLayout.doors.find((item) => item.room.id === roomId);
    if (!door) return;
    if (this.spaceId === roomId) {
      const out = doorSides(roomId, 3);
      if (out) this.startAuto(out.hall, lookYaw({ x: -door.dir.x, z: -door.dir.z }), null, null);
      return;
    }
    const entry = findStop(`stop:entry:${roomId}`);
    if (entry) this.startAuto(entry.stop.eye, entry.stop.eye.yaw, entry.stop, null);
  }

  /**
   * Marcher jusqu'à un point de vue (clic, visite guidée). Avec `openAfter`,
   * la cible est ouverte à l'arrivée.
   */
  goToStop(id: string, openAfter: string | null = null): void {
    if (this.fadeAnim) return;
    const found = findStop(id);
    if (!found) return;
    const then = openAfter ? () => museumTargetsById.get(openAfter)?.activate() : null;
    this.startAuto(found.stop.eye, found.stop.eye.yaw, found.stop, then);
  }

  /** Retour au centre du hall (bouton, menu) : un court fondu au noir. */
  home(): void {
    if (this.fadeAnim) return;
    const overview = findStop(HALL_OVERVIEW_ID)?.stop;
    if (!overview) return;
    this.cancelAuto();
    this.clearTabFocus();
    input.reset();
    if (this.spaceId === HALL_ID) {
      this.startAuto(overview.eye, overview.eye.yaw, overview, null);
      return;
    }
    this.fadeAnim = { phase: "out", elapsed: 0, to: overview };
    this.publish();
  }

  // ── Chaque frame ─────────────────────────────────────────────────

  /** À l'arrivée sur la page : touches relâchées, menus fermés. */
  mount(): void {
    input.reset();
    this.vel = { x: 0, z: 0 };
    this.yawVel = 0;
    useTour.setState({ menuOpen: false, keysVisible: false, sceneActive: true, pointerLocked: false });
    this.publish();
  }

  /**
   * Une image : le temps écoulé est découpé en petits pas, pour que la vitesse
   * reste la même sur un ordinateur lent (peu d'images par seconde).
   */
  tick(delta: number): void {
    let remaining = Math.min(Math.max(delta, 0), MAX_FRAME);
    do {
      const dt = Math.min(remaining, MAX_STEP);
      this.step(dt);
      remaining -= dt;
    } while (remaining > 1e-6);
    this.pose = this.view();
  }

  private step(dt: number): void {
    if (this.fadeAnim) {
      this.tickFade(dt);
      this.pose = this.view();
      return;
    }

    const blocked = modalOpen() || useTour.getState().menuOpen;
    if (blocked) input.reset();

    // Direction voulue, d'après le clavier, les boutons et le joystick.
    const joy = input.joystick;
    const ahead = clamp((input.isDown("forward") ? 1 : 0) - (input.isDown("back") ? 1 : 0) + joy.y, -1, 1);
    const side = clamp((input.isDown("right") ? 1 : 0) - (input.isDown("left") ? 1 : 0) + joy.x, -1, 1);
    const turn = (input.isDown("turnLeft") ? 1 : 0) - (input.isDown("turnRight") ? 1 : 0);
    const manual = ahead !== 0 || side !== 0 || turn !== 0;
    if (manual) {
      this.cancelAuto();
      this.aim = null;
      this.clearTabFocus();
      this.dismissHelp();
    }

    // Vitesse voulue (m/s, repère du monde).
    let want = { x: 0, z: 0 };
    if (this.auto) {
      want = this.autoVelocity();
    } else if (!blocked && (ahead !== 0 || side !== 0)) {
      const speed = WALK_SPEED * (input.isDown("run") ? RUN_FACTOR : 1);
      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      const rx = Math.cos(this.yaw);
      const rz = -Math.sin(this.yaw);
      const mx = fx * ahead + rx * side;
      const mz = fz * ahead + rz * side;
      const m = Math.max(1, Math.hypot(mx, mz));
      want = { x: (mx / m) * speed, z: (mz / m) * speed };
    }
    const moving = want.x !== 0 || want.z !== 0;
    const k = smoothing(moving ? ACCEL : BRAKE, dt);
    this.vel.x += (want.x - this.vel.x) * k;
    this.vel.z += (want.z - this.vel.z) * k;
    if (!moving && Math.hypot(this.vel.x, this.vel.z) < 0.01) this.vel = { x: 0, z: 0 };

    // Rotation : flèches, ou orientation automatique.
    this.yawVel += (turn * TURN_SPEED - this.yawVel) * smoothing(TURN_ACCEL, dt);
    if (Math.abs(this.yawVel) < 1e-3) this.yawVel = 0;
    this.yaw += this.yawVel * dt;
    if (this.auto) this.steerAuto(dt);
    else if (this.aim) this.tickAim(dt);

    // Déplacement avec collisions.
    if (this.vel.x !== 0 || this.vel.z !== 0) {
      const next = collide({ x: this.pos.x + this.vel.x * dt, z: this.pos.z + this.vel.z * dt });
      if (walkable(next)) {
        // Contre un mur, la vitesse garde seulement sa part le long du mur.
        this.vel = { x: (next.x - this.pos.x) / dt, z: (next.z - this.pos.z) / dt };
        this.pos = next;
      } else {
        this.vel = { x: 0, z: 0 };
      }
    }
    if (this.auto) this.checkAuto(dt);

    this.updateSpace();
    this.updateDoors(dt);
    this.pose = this.view();
    this.updateGaze();
  }

  // ── Marche automatique ───────────────────────────────────────────

  private startAuto(to: Vec2, yaw: number | null, stop: Stop | null, then: (() => void) | null): void {
    this.cancelAuto();
    this.aim = null;
    this.clearTabFocus();
    input.reset();
    if (this.reduce) {
      // Animations réduites : on arrive tout de suite.
      this.pos = collide({ x: to.x, z: to.z });
      if (yaw !== null) this.yaw = yaw;
      this.pitch = 0;
      this.vel = { x: 0, z: 0 };
      this.lastStop = stop;
      this.updateSpace();
      this.publish();
      then?.();
      return;
    }
    this.auto = {
      path: planPath(this.pos, to),
      yaw,
      stop,
      then,
      watch: { x: this.pos.x, z: this.pos.z, time: 0 },
    };
    this.publish();
  }

  private cancelAuto(): void {
    if (!this.auto) return;
    this.auto = null;
    this.publish();
  }

  private autoVelocity(): { x: number; z: number } {
    const auto = this.auto;
    if (!auto) return { x: 0, z: 0 };
    let point = auto.path[0];
    // Points intermédiaires : on passe au suivant dès qu'on s'en approche.
    while (point && auto.path.length > 1 && dist(this.pos, point) < 0.5) {
      auto.path.shift();
      point = auto.path[0];
    }
    if (!point) return { x: 0, z: 0 };
    const d = dist(this.pos, point);
    if (auto.path.length === 1 && d < 0.05) return { x: 0, z: 0 };
    const speed = auto.path.length === 1 ? AUTO_SPEED * Math.min(1, d / 0.9) : AUTO_SPEED;
    return { x: ((point.x - this.pos.x) / d) * speed, z: ((point.z - this.pos.z) / d) * speed };
  }

  /** En marchant, on regarde où l'on va ; à l'arrivée, vers la cible. */
  private steerAuto(dt: number): void {
    const auto = this.auto;
    if (!auto) return;
    const speed = Math.hypot(this.vel.x, this.vel.z);
    const arriving = auto.path.length === 1 && dist(this.pos, auto.path[0]) < 0.9;
    let goal: number | null = null;
    if (arriving && auto.yaw !== null) goal = auto.yaw;
    else if (speed > 0.3) goal = lookYaw({ x: this.vel.x, z: this.vel.z });
    if (goal !== null) this.yaw += angleGap(this.yaw, goal) * smoothing(4, dt);
    this.pitch += (0 - this.pitch) * smoothing(4, dt);
  }

  private checkAuto(dt: number): void {
    const auto = this.auto;
    if (!auto) return;
    const last = auto.path[auto.path.length - 1];
    if (auto.path.length === 1 && last && dist(this.pos, last) < 0.08) {
      this.auto = null;
      this.lastStop = auto.stop;
      if (auto.yaw !== null) this.aim = { yaw: auto.yaw, pitch: 0, then: auto.then };
      else auto.then?.();
      this.publish();
      return;
    }
    // Bloqué (obstacle imprévu) : on abandonne plutôt que de pousser le mur.
    auto.watch.time += dt;
    if (auto.watch.time >= 1) {
      if (dist(this.pos, auto.watch) < 0.1) {
        this.auto = null;
        this.publish();
        return;
      }
      auto.watch = { x: this.pos.x, z: this.pos.z, time: 0 };
    }
  }

  // ── Orientation ──────────────────────────────────────────────────

  private aimAt(point: { x: number; y: number; z: number }): void {
    const dx = point.x - this.pos.x;
    const dz = point.z - this.pos.z;
    const yaw = lookYaw({ x: dx, z: dz });
    const pitch = clamp(Math.atan2(point.y - EYE_HEIGHT, Math.hypot(dx, dz)), -0.6, 0.6);
    if (this.reduce) {
      this.yaw = yaw;
      this.pitch = pitch;
      this.aim = null;
      return;
    }
    this.aim = { yaw, pitch, then: null };
  }

  private tickAim(dt: number): void {
    const aim = this.aim;
    if (!aim) return;
    const k = smoothing(6, dt);
    const gap = angleGap(this.yaw, aim.yaw);
    this.yaw += gap * k;
    this.pitch += (aim.pitch - this.pitch) * k;
    if (Math.abs(gap) < 0.01 && Math.abs(aim.pitch - this.pitch) < 0.01) {
      this.aim = null;
      aim.then?.();
    }
  }

  // ── Fondu (Retour au hall) ───────────────────────────────────────

  private tickFade(dt: number): void {
    const anim = this.fadeAnim;
    if (!anim) return;
    anim.elapsed += dt;
    const k = this.reduce ? 1 : Math.min(1, anim.elapsed / FADE_SECONDS);
    if (anim.phase === "out") {
      useTour.setState({ fade: k });
      if (k < 1) return;
      this.pos = { x: anim.to.eye.x, z: anim.to.eye.z };
      this.yaw = anim.to.eye.yaw;
      this.pitch = 0;
      this.vel = { x: 0, z: 0 };
      this.yawVel = 0;
      this.lastStop = anim.to;
      this.updateSpace();
      this.fadeAnim = { phase: "in", elapsed: 0, to: anim.to };
      return;
    }
    useTour.setState({ fade: 1 - k });
    if (k < 1) return;
    this.fadeAnim = null;
    this.publish({ fade: 0 });
  }

  // ── État ─────────────────────────────────────────────────────────

  private view(): View {
    return { x: this.pos.x, y: EYE_HEIGHT, z: this.pos.z, yaw: this.yaw, pitch: this.pitch };
  }

  private currentStop(): Stop | null {
    const stop = this.lastStop;
    return stop && dist(this.pos, stop.eye) < 0.8 ? stop : null;
  }

  private distanceTo(target: FocusTarget): number {
    return Math.hypot(target.point.x - this.pos.x, target.point.z - this.pos.z);
  }

  private updateSpace(): void {
    const space = spaceAt(this.pos);
    if (space === this.spaceId) {
      const stopId = this.stopId;
      if (useTour.getState().stopId !== stopId) useTour.setState({ stopId });
      return;
    }
    this.spaceId = space;
    this.clearTabFocus();
    this.gazeFocus = null;
    this.publish();
    const hud = useMuseumHud.getState();
    if (space === HALL_ID) {
      hud.showNotice("Hall du musée", "Choisissez la salle suivante.");
    } else {
      const title = spaceOf(space)?.title ?? space;
      hud.showNotice(title, "Ses souvenirs s'effacent. Approchez-vous des expositions pour les faire revivre.");
    }
  }

  private updateDoors(dt: number): void {
    for (const door of museumLayout.doors) {
      const id = door.room.id;
      const open = dist(this.pos, door.origin) < DOOR_OPEN_DISTANCE ? 1 : 0;
      const current = this.doorProgress[id] ?? 0;
      this.doorProgress[id] = this.reduce ? open : current + (open - current) * smoothing(5, dt);
    }
  }

  /** Œuvre, borne ou porte regardée à moins de 3 m, dans un cône étroit. */
  private updateGaze(): void {
    const cos = Math.cos(this.pitch);
    const forward = { x: -Math.sin(this.yaw) * cos, y: Math.sin(this.pitch), z: -Math.cos(this.yaw) * cos };
    let best: FocusTarget | null = null;
    let bestDot = FOCUS_COS;
    for (const target of targetsOf(this.spaceId)) {
      const dx = target.point.x - this.pos.x;
      const dy = target.point.y - EYE_HEIGHT;
      const dz = target.point.z - this.pos.z;
      if (Math.hypot(dx, dz) > FOCUS_DISTANCE) continue;
      const d = Math.hypot(dx, dy, dz) || 1;
      const dot = (dx * forward.x + dy * forward.y + dz * forward.z) / d;
      if (dot > bestDot) {
        bestDot = dot;
        best = target;
      }
    }
    if (best?.id === this.gazeFocus?.id) return;
    this.gazeFocus = best;
    this.publishFocus();
  }

  private clearTabFocus(): void {
    if (!this.tabFocus) return;
    this.tabFocus = null;
    this.publishFocus();
  }

  private publishFocus(): void {
    const target = this.tabFocus ?? this.gazeFocus;
    const focus: Focus = target ? { id: target.id, label: target.label, kind: target.kind } : null;
    if (useTour.getState().focus?.id !== focus?.id) useTour.setState({ focus });
  }

  /** Recopie l'état logique dans le store, pour l'interface. */
  private publish(extra: Partial<TourState> = {}): void {
    useTour.setState({
      spaceId: this.spaceId,
      stopId: this.stopId,
      busy: this.busy,
      ...extra,
    });
  }
}

/** Le visiteur : une seule instance pour tout le musée. */
export const tour = new Tour();
