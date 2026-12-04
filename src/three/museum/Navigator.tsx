"use client";

import { useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useGuideStore } from "@/src/stores/guide";
import { useMuseumHud } from "./hudStore";
import { actionOf, input } from "./input";
import { museumTargets, useMuseumRuntime, type Target } from "./runtime";
import { tour, type View } from "./tour";

const CLICK_SLOP = 6; // pixels : au-delà, un geste est un glissement et non un clic
const UNLOCK_GRACE_MS = 250; // l'Échap qui libère la souris n'ouvre pas le menu
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const CENTER = new THREE.Vector2(0, 0);

/** Vrai tant qu'une fenêtre modale (fiche, quiz, aide, menu) est ouverte. */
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

/** Réglages de la caméra et du canvas, appliqués une fois au montage. */
function configureView(canvas: HTMLCanvasElement, camera: THREE.Camera): void {
  camera.rotation.order = "YXZ";
  canvas.style.touchAction = "none";
  canvas.style.cursor = "grab";
  canvas.style.outline = "none";
  // Le canvas reçoit le focus : le clavier marche dès l'arrivée.
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute(
    "aria-label",
    "Musée en 3D. Flèches ou W A S D pour marcher, Tab pour passer d'une œuvre à l'autre, Entrée pour ouvrir, Échap pour le menu, H pour l'aide.",
  );
}

function applyView(camera: THREE.Camera, view: View): void {
  camera.position.set(view.x, view.y, view.z);
  camera.rotation.set(view.pitch, view.yaw, 0, "YXZ");
}

type Hit = { target: Target } | { floor: { x: number; z: number } } | null;

/**
 * Les commandes du visiteur : clavier (position physique des touches), souris,
 * tactile. Elles sont traduites en appels à `tour`, qui fait marcher le
 * visiteur ; la caméra recopie sa pose à chaque frame.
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
    tour.setCanvas(canvas);
    tour.mount();
    if (!modalOpen()) canvas.focus({ preventScroll: true });

    let unlockedAt = -Infinity;

    /** La scène a le clavier si le canvas (ou rien) a le focus, hors fenêtre modale. */
    const sceneHasKeys = () => {
      const active = document.activeElement;
      return !active || active === canvas || active === document.body;
    };
    const syncActive = () => tour.setSceneActive(sceneHasKeys());

    /** Ce qu'il y a sous un point de l'écran (coordonnées normalisées) : une cible, ou le sol. */
    const pickAt = (ndc: THREE.Vector2): Hit => {
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(scene.children, true)[0];
      if (!hit) return null;
      let node: THREE.Object3D | null = hit.object;
      while (node && !museumTargets.has(node)) node = node.parent;
      const target = node ? museumTargets.get(node) : undefined;
      if (target) return { target };
      if (hit.point.y < 0.06 && (hit.face?.normal.y ?? 0) > 0.5) return { floor: { x: hit.point.x, z: hit.point.z } };
      return null;
    };

    const pickEvent = (event: PointerEvent): Hit => {
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      return pickAt(pointer);
    };

    const setHover = (target: Target | null) => {
      const current = useMuseumHud.getState().hover;
      if ((current?.id ?? null) !== (target?.id ?? null)) {
        useMuseumHud
          .getState()
          .setHover(target ? { id: target.id, label: target.label, kind: target.kind } : null);
      }
      if (!document.pointerLockElement) canvas.style.cursor = target ? "pointer" : "grab";
    };

    const act = (hit: Hit) => {
      if (!hit) return;
      if ("target" in hit) tour.pick(hit.target.id);
      else tour.walkTo(hit.floor);
    };

    let drag: { id: number; x: number; y: number; startX: number; startY: number; moved: boolean } | null =
      null;

    const onPointerDown = (event: PointerEvent) => {
      if (modalOpen()) return;
      canvas.focus({ preventScroll: true });
      tour.dismissHelp();
      if (document.pointerLockElement === canvas) {
        // Souris verrouillée : le clic vise le centre de l'écran.
        if (event.button === 0) act(pickAt(CENTER));
        return;
      }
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
      if (document.pointerLockElement === canvas) {
        if (!modalOpen()) tour.look(event.movementX, event.movementY, true);
        return;
      }
      if (!drag || drag.id !== event.pointerId) {
        if (event.pointerType === "mouse" && event.target === canvas && !modalOpen()) {
          const hit = pickEvent(event);
          setHover(hit && "target" in hit ? hit.target : null);
        }
        return;
      }
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > CLICK_SLOP) {
        drag.moved = true;
        canvas.style.cursor = "grabbing";
      }
      if (drag.moved) tour.look(dx, dy);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      const moved = drag.moved;
      drag = null;
      canvas.style.cursor = "grab";
      if (moved || modalOpen()) return;
      act(pickEvent(event));
    };

    const onPointerCancel = (event: PointerEvent) => {
      if (drag?.id === event.pointerId) drag = null;
    };

    // Double-clic : verrouiller la souris pour regarder sans maintenir le bouton.
    const onDoubleClick = (event: MouseEvent) => {
      if (modalOpen() || document.pointerLockElement) return;
      event.preventDefault();
      const request = canvas.requestPointerLock?.();
      if (request instanceof Promise) request.catch(() => undefined);
    };

    const onLockChange = () => {
      const locked = document.pointerLockElement === canvas;
      if (!locked) unlockedAt = performance.now();
      canvas.style.cursor = locked ? "none" : "grab";
      tour.setPointerLocked(locked);
      setHover(null);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      // Les fenêtres modales (fiche, quiz, menu) gèrent leurs touches, Échap compris.
      if (modalOpen() || isTyping(event.target)) return;
      // Raccourcis du navigateur (Ctrl+R, Ctrl+C…) : jamais bloqués.
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (!sceneHasKeys()) return;
      syncActive();

      if (actionOf(event.code)) {
        input.press(event.code);
        event.preventDefault();
        tour.dismissHelp();
        return;
      }

      switch (event.code) {
        case "Tab":
          // En bout de liste, Tab sort de la scène vers les boutons de la page.
          if (tour.focusStep(event.shiftKey ? -1 : 1)) event.preventDefault();
          return;
        case "Enter":
        case "NumpadEnter":
        case "Space":
        case "KeyE":
          event.preventDefault();
          if (!event.repeat) tour.activate();
          return;
        case "Escape":
          if (document.pointerLockElement || performance.now() - unlockedAt < UNLOCK_GRACE_MS) return;
          event.preventDefault();
          tour.openMenu();
          return;
        case "KeyH":
          event.preventDefault();
          tour.toggleKeys();
          return;
        default:
          if (event.key === "?") {
            event.preventDefault();
            tour.toggleKeys();
          } else if (event.code === "KeyM" || event.key.toLowerCase() === "m") {
            // M : couper ou rétablir la voix du guide (raccourci, le bouton reste à l'écran).
            event.preventDefault();
            const guide = useGuideStore.getState();
            guide.setMuted(!guide.muted);
          }
      }
    };

    // Toujours relâcher, même si le focus a bougé entre-temps.
    const onKeyUp = (event: KeyboardEvent) => input.release(event.code);
    const releaseAll = () => input.reset();
    const onVisibility = () => {
      if (document.hidden) input.reset();
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("dblclick", onDoubleClick);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", releaseAll);
    window.addEventListener("focusin", syncActive);
    window.addEventListener("focusout", syncActive);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("pointerlockchange", onLockChange);

    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("dblclick", onDoubleClick);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", releaseAll);
      window.removeEventListener("focusin", syncActive);
      window.removeEventListener("focusout", syncActive);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("pointerlockchange", onLockChange);
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      input.reset();
      tour.setCanvas(null);
      useMuseumHud.getState().setHover(null);
    };
  }, [camera, gl, scene]);

  useFrame((rootState, delta) => {
    tour.tick(delta);
    applyView(rootState.camera, tour.pose);
  });

  return null;
}
