"use client";

import { useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useGuideStore } from "@/src/stores/guide";
import { useMuseumHud } from "./hudStore";
import { museumTargets, useMuseumRuntime, type Target } from "./runtime";
import { tour, type View } from "./tour";

const CLICK_SLOP = 6; // pixels : au-delà, un geste est un glissement et non un clic
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

/** Vrai tant qu'une fenêtre modale (fiche, quiz, aide du tutoriel) est ouverte. */
const modalOpen = () => document.querySelector("dialog[open]") !== null;

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

/** Vrai si aucun bouton n'a le focus : Entrée et Espace ne doivent pas se doubler. */
const isFocusFree = () => {
  const active = document.activeElement;
  return !active || active === document.body || active.tagName === "CANVAS";
};

/** Réglages de la caméra et du canvas, appliqués une fois au montage. */
function configureView(canvas: HTMLCanvasElement, camera: THREE.Camera): void {
  camera.rotation.order = "YXZ";
  canvas.style.touchAction = "none";
  canvas.style.cursor = "grab";
}

function applyView(camera: THREE.Camera, view: View): void {
  camera.position.set(view.x, view.y, view.z);
  camera.rotation.set(view.pitch, view.yaw, 0, "YXZ");
}

/** Touches : flèches, ZQSD (AZERTY), Tab, M (voix du guide). Renvoie vrai si la touche est gérée. */
function runKey(event: KeyboardEvent): boolean {
  const key = event.key.toLowerCase();
  switch (key) {
    case "m": {
      const guide = useGuideStore.getState();
      guide.setMuted(!guide.muted);
      return true;
    }
    case "arrowright":
    case "d":
      tour.next();
      return true;
    case "arrowleft":
    case "q":
    case "a":
      tour.prev();
      return true;
    case "arrowup":
    case "w":
    case "z":
      tour.forward();
      return true;
    case "arrowdown":
    case "s":
      tour.back();
      return true;
    case "tab":
      tour.focusStep(event.shiftKey ? -1 : 1);
      return true;
    case "escape":
      tour.home();
      return true;
    case "enter":
    case " ":
    case "e":
      if (!isFocusFree() || event.repeat) return true;
      tour.activate();
      return true;
    default:
      return false;
  }
}

/**
 * Le regard et les commandes du visiteur. La caméra suit la pose calculée par
 * tour.ts ; ce composant ne fait que traduire le clavier, la souris et le
 * tactile en commandes (suivant, avancer, ouvrir, glisser pour regarder).
 */
export function Navigator() {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const { reduceMotion } = useMuseumRuntime();

  useEffect(() => {
    tour.setReduceMotion(reduceMotion);
  }, [reduceMotion]);

  useEffect(() => {
    tour.showHelpIfNew();
  }, []);

  useEffect(() => {
    const canvas = gl.domElement;
    configureView(canvas, camera);

    /** Cible sous le pointeur : le premier objet touché, s'il appartient à une cible. */
    const pick = (event: PointerEvent): Target | null => {
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(scene.children, true)[0];
      let node: THREE.Object3D | null = hit?.object ?? null;
      while (node && !museumTargets.has(node)) node = node.parent;
      return node ? (museumTargets.get(node) ?? null) : null;
    };

    const setHover = (target: Target | null) => {
      const current = useMuseumHud.getState().hover;
      if ((current?.id ?? null) !== (target?.id ?? null)) {
        useMuseumHud
          .getState()
          .setHover(target ? { id: target.id, label: target.label, kind: target.kind } : null);
      }
      canvas.style.cursor = target ? "pointer" : "grab";
    };

    /** Un clic : se placer devant une cible, ou l'ouvrir si l'on s'y trouve déjà. */
    const activate = (target: Target) => {
      if (target.kind === "point") tour.goToStop(target.stopId);
      else if (tour.stopId === target.stopId) tour.activate();
      else tour.goToStop(target.stopId, target.id);
    };

    let drag: { id: number; x: number; y: number; startX: number; startY: number; moved: boolean } | null =
      null;

    const onPointerDown = (event: PointerEvent) => {
      if (modalOpen()) return;
      tour.dismissHelp();
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        startX: event.clientX,
        startY: event.clientY,
        moved: false,
      };
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) {
        if (event.pointerType === "mouse" && !modalOpen()) setHover(pick(event));
        return;
      }
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > CLICK_SLOP) {
        drag.moved = true;
      }
      if (drag.moved) tour.drag(dx, dy);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      const moved = drag.moved;
      drag = null;
      if (moved || modalOpen()) return;
      const target = pick(event);
      if (target) activate(target);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target) || modalOpen()) return;
      if (runKey(event)) {
        event.preventDefault();
        tour.dismissHelp();
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      useMuseumHud.getState().setHover(null);
    };
  }, [camera, gl, scene]);

  useFrame((rootState, delta) => {
    tour.tick(Math.min(delta, 0.1));
    applyView(rootState.camera, tour.pose);
  });

  return null;
}
