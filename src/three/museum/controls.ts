/*
 * Commandes de la visite, partagées entre le clavier (Player) et les boutons
 * tactiles (app/musee/TouchControls). Pas de three ici : ce module reste léger.
 */

export type MoveAction = "forward" | "back" | "turnLeft" | "turnRight";

/** Actions en cours. Le clavier et les boutons tactiles les écrivent. */
export const movement: Record<MoveAction, boolean> = {
  forward: false,
  back: false,
  turnLeft: false,
  turnRight: false,
};

/** Touches (en minuscules) : ZQSD, avec Z/S/↑/↓ pour avancer et reculer, Q/D/←/→ pour tourner. */
export const KEY_ACTIONS: Readonly<Record<string, MoveAction>> = {
  z: "forward",
  w: "forward",
  arrowup: "forward",
  s: "back",
  arrowdown: "back",
  q: "turnLeft",
  a: "turnLeft",
  arrowleft: "turnLeft",
  d: "turnRight",
  arrowright: "turnRight",
};

export function clearMovement(): void {
  for (const action of Object.keys(movement) as MoveAction[]) {
    movement[action] = false;
  }
}

const activateBus = new EventTarget();

/** Demande d'ouvrir ce qui est visé au centre de l'écran (bouton « Ouvrir »). */
export function requestActivate(): void {
  activateBus.dispatchEvent(new Event("activate"));
}

export function subscribeActivate(listener: () => void): () => void {
  activateBus.addEventListener("activate", listener);
  return () => activateBus.removeEventListener("activate", listener);
}
