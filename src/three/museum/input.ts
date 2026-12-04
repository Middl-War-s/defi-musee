/*
 * Entrées du visiteur : touches maintenues, boutons à l'écran, joystick tactile.
 * Les touches sont lues par leur position physique (event.code) et non par le
 * caractère produit (event.key) : W/Z, A/Q, S, D sont au même endroit en
 * QWERTY, en AZERTY et sur un clavier arabe.
 */

export type Action = "forward" | "back" | "left" | "right" | "turnLeft" | "turnRight" | "run";

const CODE_ACTIONS: Record<string, Action> = {
  ArrowUp: "forward",
  KeyW: "forward", // Z en AZERTY
  ArrowDown: "back",
  KeyS: "back",
  KeyA: "left", // Q en AZERTY
  KeyD: "right",
  ArrowLeft: "turnLeft",
  ArrowRight: "turnRight",
  ShiftLeft: "run",
  ShiftRight: "run",
};

/** L'action liée à une touche physique, ou null. */
export function actionOf(code: string): Action | null {
  return CODE_ACTIONS[code] ?? null;
}

const pressed = new Set<string>();
const virtual = new Map<Action, number>();
const timers = new Set<number>();
/** Joystick tactile : x vers la droite, y vers l'avant, entre -1 et 1. */
const joystick = { x: 0, y: 0 };

export const input = {
  press(code: string): void {
    pressed.add(code);
  },

  release(code: string): void {
    pressed.delete(code);
  },

  /** Maintien d'une action par un bouton à l'écran (appui / relâchement). */
  hold(action: Action, on: boolean): void {
    const count = (virtual.get(action) ?? 0) + (on ? 1 : -1);
    if (count > 0) virtual.set(action, count);
    else virtual.delete(action);
  },

  /** Un court maintien, pour un bouton activé au clavier (Entrée sur le bouton). */
  nudge(action: Action, ms = 450): void {
    input.hold(action, true);
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      input.hold(action, false);
    }, ms);
    timers.add(timer);
  },

  setJoystick(x: number, y: number): void {
    joystick.x = x;
    joystick.y = y;
  },

  get joystick(): Readonly<{ x: number; y: number }> {
    return joystick;
  },

  isDown(action: Action): boolean {
    if ((virtual.get(action) ?? 0) > 0) return true;
    for (const code of pressed) if (CODE_ACTIONS[code] === action) return true;
    return false;
  },

  /** Tout relâcher : perte du focus, fiche ouverte, menu, changement d'onglet. */
  reset(): void {
    pressed.clear();
    virtual.clear();
    for (const timer of timers) window.clearTimeout(timer);
    timers.clear();
    joystick.x = 0;
    joystick.y = 0;
  },
};
