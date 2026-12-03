"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EYE_HEIGHT, PLAYER_RADIUS, museumLayout, type Box, type DoorLayout } from "./layout";
import { resolveCollisions } from "./collision";
import { KEY_ACTIONS, clearMovement, movement, subscribeActivate } from "./controls";
import { useMuseumHud } from "./hudStore";
import { museumTargets, type Target } from "./runtime";

const WALK_SPEED = 3.2;
const TURN_SPEED = 2.2;
const MOUSE_LOOK = 0.0022;
const TOUCH_LOOK = 0.0032;
const MAX_PITCH = 1.25;
const REACH = 3.4;
const DOOR_COOLDOWN = 0.6;
const CLICK_SLOP = 6;
const MAX_STEP = 0.1;
const CENTER = new THREE.Vector2(0, 0);
const raycaster = new THREE.Raycaster();

/** Réglages de la caméra et du canvas, appliqués une fois au montage. */
function configureView(canvas: HTMLCanvasElement, camera: THREE.Camera): void {
  canvas.style.touchAction = "none";
  camera.rotation.order = "YXZ";
}

/** Position et orientation du visiteur (le regard tourne en YXZ). */
function applyPose(camera: THREE.Camera, look: { x: number; z: number; yaw: number; pitch: number }): void {
  camera.position.set(look.x, EYE_HEIGHT, look.z);
  camera.rotation.set(look.pitch, look.yaw, 0, "YXZ");
}

type Look = {
  x: number;
  z: number;
  yaw: number;
  pitch: number;
  cooldown: number;
  locked: boolean;
  dragging: boolean;
  pointerId: number;
  pointerType: string;
  lastX: number;
  lastY: number;
  downX: number;
  downY: number;
  moved: boolean;
  hover: Target | null;
};

/** Vrai tant qu'une fenêtre modale (fiche, quiz, aide) est ouverte. */
const modalOpen = () => document.querySelector("dialog[open]") !== null;

const isFocusFree = () => {
  const active = document.activeElement;
  return !active || active === document.body;
};

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

function inside(box: Box, x: number, z: number): boolean {
  return x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ;
}

/** Franchir une porte : entrer dans la salle, ou revenir dans le hall. */
function crossDoor(look: Look, door: DoorLayout): void {
  const side = (look.x - door.origin.x) * door.dir.x + (look.z - door.origin.z) * door.dir.z;
  const toRoom = side < 0;
  const spawn = toRoom ? door.roomSpawn : door.hallSpawn;
  look.x = spawn.x;
  look.z = spawn.z;
  look.yaw = spawn.yaw;
  look.cooldown = DOOR_COOLDOWN;
  if (toRoom) {
    useMuseumHud
      .getState()
      .showNotice(
        `Salle ${door.room.name}`,
        "Ses souvenirs s'effacent. Approchez-vous des expositions pour les faire revivre.",
      );
  } else {
    useMuseumHud.getState().showNotice("Hall du musée", "Choisissez la salle suivante.");
  }
}

/**
 * Le visiteur : caméra à la première personne. Clavier (ZQSD ou flèches), souris
 * (verrouillée au clic, ou par glisser-déposer), doigt sur tactile. Les
 * collisions suivent le plan ; les portes déclenchent le passage. Ce qui est
 * visé au centre de l'écran est mis en évidence et s'ouvre avec E, un clic ou
 * le bouton « Ouvrir ».
 */
export function Player() {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const look = useRef<Look>({
    x: museumLayout.start.x,
    z: museumLayout.start.z,
    yaw: museumLayout.start.yaw,
    pitch: 0,
    cooldown: 0,
    locked: false,
    dragging: false,
    pointerId: -1,
    pointerType: "mouse",
    lastX: 0,
    lastY: 0,
    downX: 0,
    downY: 0,
    moved: false,
    hover: null,
  });

  useEffect(() => {
    const canvas = gl.domElement;
    const state = look.current;
    configureView(canvas, camera);

    const activate = () => {
      if (!modalOpen()) state.hover?.activate();
    };

    const requestLock = () => {
      if (modalOpen() || document.pointerLockElement) return;
      const result: unknown = canvas.requestPointerLock();
      if (result instanceof Promise) result.catch(() => undefined);
    };

    const applyLook = (dx: number, dy: number, sensitivity: number) => {
      state.yaw -= dx * sensitivity;
      state.pitch = Math.min(MAX_PITCH, Math.max(-MAX_PITCH, state.pitch - dy * sensitivity));
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      const key = event.key.toLowerCase();
      const action = KEY_ACTIONS[key];
      if (action) {
        if (modalOpen()) return;
        movement[action] = true;
        event.preventDefault();
        return;
      }
      if ((key === "e" || key === "enter") && !event.repeat && !modalOpen() && isFocusFree()) {
        event.preventDefault();
        activate();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const action = KEY_ACTIONS[event.key.toLowerCase()];
      if (action) movement[action] = false;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (modalOpen()) return;
      state.dragging = true;
      state.pointerId = event.pointerId;
      state.pointerType = event.pointerType;
      state.downX = event.clientX;
      state.downY = event.clientY;
      state.lastX = event.clientX;
      state.lastY = event.clientY;
      state.moved = false;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!state.dragging || event.pointerId !== state.pointerId) return;
      const dx = event.clientX - state.lastX;
      const dy = event.clientY - state.lastY;
      state.lastX = event.clientX;
      state.lastY = event.clientY;
      if (Math.hypot(event.clientX - state.downX, event.clientY - state.downY) > CLICK_SLOP) {
        state.moved = true;
      }
      if (state.moved && !state.locked) {
        applyLook(dx, dy, state.pointerType === "touch" ? TOUCH_LOOK : MOUSE_LOOK);
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!state.dragging || event.pointerId !== state.pointerId) return;
      state.dragging = false;
      if (state.moved) return;
      // Un simple clic (ou une tape) : ouvrir ce qui est visé, sinon capturer la souris.
      if (state.hover) activate();
      else if (event.pointerType === "mouse") requestLock();
    };

    const onPointerCancel = () => {
      state.dragging = false;
    };

    const onMouseMove = (event: MouseEvent) => {
      if (state.locked && !modalOpen()) applyLook(event.movementX, event.movementY, MOUSE_LOOK);
    };

    const onLockChange = () => {
      state.locked = document.pointerLockElement === canvas;
    };

    const onBlur = () => {
      clearMovement();
      state.dragging = false;
    };

    const onVisibility = () => {
      if (document.hidden) onBlur();
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("pointerlockchange", onLockChange);
    const offActivate = subscribeActivate(activate);

    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("pointerlockchange", onLockChange);
      offActivate();
      clearMovement();
    };
  }, [camera, gl]);

  useFrame((rootState, delta) => {
    const { camera, scene } = rootState;
    const state = look.current;
    // Pas plafonné : à faible fréquence d'images, on ne traverse pas les murs (épais de 0,4 m).
    const step = Math.min(delta, MAX_STEP);
    const blocked = modalOpen();

    if (blocked) {
      if (document.pointerLockElement) document.exitPointerLock();
      clearMovement();
      state.dragging = false;
    } else {
      const turn = (movement.turnRight ? 1 : 0) - (movement.turnLeft ? 1 : 0);
      const walk = (movement.forward ? 1 : 0) - (movement.back ? 1 : 0);
      state.yaw -= turn * TURN_SPEED * step;
      if (walk !== 0) {
        const distance = walk * WALK_SPEED * step;
        state.x -= Math.sin(state.yaw) * distance;
        state.z -= Math.cos(state.yaw) * distance;
      }

      const free = resolveCollisions(state.x, state.z, PLAYER_RADIUS, museumLayout.colliders);
      state.x = free.x;
      state.z = free.z;

      if (state.cooldown > 0) {
        state.cooldown -= step;
      } else {
        const door = museumLayout.doors.find((d) => inside(d.trigger, state.x, state.z));
        if (door) crossDoor(state, door);
      }
    }

    applyPose(camera, state);

    // Cible visée : le premier objet touché par le rayon du centre de l'écran.
    // Les murs et les socles comptent, donc un objet derrière un mur n'est pas visé.
    let next: Target | null = null;
    if (!blocked) {
      raycaster.setFromCamera(CENTER, camera);
      raycaster.far = REACH;
      const hit = raycaster.intersectObjects(scene.children, true)[0];
      let node: THREE.Object3D | null = hit?.object ?? null;
      while (node && !museumTargets.has(node)) node = node.parent;
      next = node ? (museumTargets.get(node) ?? null) : null;
    }
    if (next !== state.hover) {
      state.hover = next;
      useMuseumHud
        .getState()
        .setHover(next ? { id: next.id, label: next.label, kind: next.kind } : null);
    }
  });

  return null;
}
