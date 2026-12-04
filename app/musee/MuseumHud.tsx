"use client";

import { useRef, type ReactNode } from "react";
import { useMuseumHud } from "@/src/three/museum/hudStore";
import { input, type Action } from "@/src/three/museum/input";
import { usePointerCoarse } from "@/src/three/museum/support";
import { tour, useTour } from "@/src/three/museum/tour";
import { HALL_ID } from "@/src/three/museum/views";
import { guideFirstHint } from "@/src/data/guide";
import { useGuideStore } from "@/src/stores/guide";
import { usePassport } from "@/src/stores/passport";
import type { TargetKind } from "@/src/three/museum/runtime";
import Joystick, { capture } from "./Joystick";
import "./museum.css";

type Current = { id: string; label: string; kind: TargetKind };

/** Le verbe de la pastille dépend de ce qu'on vise. */
function verbFor(current: Current, seen: string[], inHall: boolean): string {
  switch (current.kind) {
    case "guide":
      return "Parler au guide";
    case "quiz":
      return "Lancer le quiz";
    case "door":
      return inHall ? "Entrer dans" : "Revenir au";
    case "exhibit":
      return seen.includes(current.id) ? "Revoir ce souvenir" : "Restaurer ce souvenir";
    default:
      return "Ouvrir";
  }
}

const KEYS: { keys: string; text: string }[] = [
  { keys: "↑ ou W (Z en AZERTY)", text: "Avancer" },
  { keys: "↓ ou S", text: "Reculer" },
  { keys: "← →", text: "Tourner" },
  { keys: "A (Q en AZERTY) et D", text: "Pas de côté" },
  { keys: "Maj", text: "Marcher plus vite" },
  { keys: "Glisser la souris", text: "Regarder autour" },
  { keys: "Double-clic", text: "Verrouiller la souris (Échap la libère)" },
  { keys: "Tab, Maj+Tab", text: "Œuvre ou porte suivante, précédente" },
  { keys: "Entrée, Espace ou E", text: "Ouvrir ce qui est visé" },
  { keys: "Clic", text: "S'approcher, ou ouvrir si l'on est près" },
  { keys: "Échap", text: "Fermer la fiche, puis ouvrir le menu" },
  { keys: "M", text: "Couper ou rétablir la voix du guide" },
  { keys: "H ou ?", text: "Afficher ou masquer cette aide" },
];

const panel = "rounded-2xl border border-text/15 bg-surface/95 text-center";
const primaryButton =
  "min-h-11 rounded-full bg-accent px-5 font-semibold text-bg hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/**
 * Interface au-dessus de la scène : pastille de la cible visée, annonces de
 * salle, aide, boutons de déplacement, joystick tactile et fondu.
 */
export default function MuseumHud() {
  const hover = useMuseumHud((state) => state.hover);
  const notice = useMuseumHud((state) => state.notice);
  const focus = useTour((state) => state.focus);
  const fade = useTour((state) => state.fade);
  const spaceId = useTour((state) => state.spaceId);
  const helpVisible = useTour((state) => state.helpVisible);
  const keysVisible = useTour((state) => state.keysVisible);
  const sceneActive = useTour((state) => state.sceneActive);
  const menuOpen = useTour((state) => state.menuOpen);
  const pointerLocked = useTour((state) => state.pointerLocked);
  const seen = usePassport((state) => state.seen);
  const coarse = usePointerCoarse();
  const guideHintSeen = useMuseumHud((state) => state.guideHintSeen);
  // Pendant que le guide parle, ses sous-titres occupent le bas de l'écran :
  // la pastille et les boutons remontent au-dessus.
  const guideSpeaking = useGuideStore((state) => state.subtitle !== null);

  const current: Current | null = hover ?? focus;

  function backToScene(action: () => void) {
    action();
    tour.focusScene();
  }

  let hint: string;
  if (!sceneActive && !menuOpen) hint = "Cliquez dans la scène pour activer le clavier";
  else if (pointerLocked) hint = "Échap pour libérer la souris";
  else if (coarse) hint = "Joystick pour marcher, glissez pour regarder, touchez une œuvre pour l'ouvrir";
  else hint = "Flèches pour marcher, glissez pour regarder, double-clic pour verrouiller la souris";

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      {notice && (
        <div
          key={notice.key}
          role="status"
          className={`museum-notice absolute inset-x-0 top-20 mx-auto w-[min(90vw,28rem)] px-5 py-4 ${panel}`}
        >
          <p className="font-display text-2xl font-bold">{notice.title}</p>
          <p className="mt-1 text-base text-muted">{notice.text}</p>
        </div>
      )}

      {helpVisible && !keysVisible && (
        <div
          role="note"
          className={`pointer-events-auto absolute inset-x-0 top-36 mx-auto flex w-[min(90vw,28rem)] flex-col items-center gap-2 p-4 ${panel}`}
        >
          <p className="font-display text-lg font-semibold">
            {coarse
              ? "Joystick pour marcher, glisser pour regarder, toucher pour ouvrir"
              : "Flèches pour marcher, glisser pour regarder, Entrée pour ouvrir"}
          </p>
          {!coarse && (
            <p className="text-sm text-muted">
              Tab : œuvre suivante · Échap : menu · M : voix du guide · H : toutes les touches
            </p>
          )}
          <button type="button" onClick={() => backToScene(() => tour.dismissHelp())} className={primaryButton}>
            Compris
          </button>
        </div>
      )}

      {keysVisible && (
        <section
          aria-label="Touches de la visite"
          className={`pointer-events-auto absolute inset-x-0 top-20 mx-auto max-h-[70dvh] w-[min(92vw,32rem)] overflow-y-auto p-5 text-left ${panel}`}
        >
          <h2 className="text-center text-xl font-bold">Se déplacer dans le musée</h2>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-base">
            {KEYS.map((item) => (
              <div key={item.keys} className="contents">
                <dt className="font-semibold text-accent">{item.keys}</dt>
                <dd className="text-text">{item.text}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 text-center">
            <button type="button" onClick={() => backToScene(() => tour.toggleKeys())} className={primaryButton}>
              Fermer l&apos;aide
            </button>
          </div>
        </section>
      )}

      {pointerLocked && (
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
        />
      )}

      {/* Sur tactile, au-dessus du joystick. */}
      <div
        className={`absolute inset-x-0 mx-auto w-[min(90vw,34rem)] text-center transition-[bottom] duration-200 motion-reduce:transition-none ${
          guideSpeaking ? "bottom-[28rem] sm:bottom-60" : coarse ? "bottom-60" : "bottom-24"
        }`}
        aria-live="polite"
      >
        {current ? (
          <p className="inline-block rounded-2xl bg-surface/95 px-5 py-2 text-base text-text">
            <span className="text-muted">{verbFor(current, seen, spaceId === HALL_ID)} : </span>
            <strong className="font-semibold">{current.label}</strong>
            <span className="block text-sm text-muted">
              {current.kind === "guide"
                ? "Entrée, E ou clic : écouter le guide et ouvrir son menu"
                : coarse
                  ? "Touchez pour ouvrir"
                  : "Entrée, E ou clic pour ouvrir"}
            </span>
            {current.kind === "guide" && !guideHintSeen && (
              <span className="block text-sm text-accent">{guideFirstHint}</span>
            )}
          </p>
        ) : (
          <p
            className={`inline-block rounded-2xl px-4 py-1.5 text-sm ${
              !sceneActive && !menuOpen ? "bg-surface/95 text-text" : "text-muted"
            }`}
          >
            {hint}
          </p>
        )}
      </div>

      <nav
        aria-label="Déplacements dans le musée"
        className={`pointer-events-auto absolute inset-x-0 mx-auto flex w-fit gap-2 transition-[bottom] duration-200 motion-reduce:transition-none ${
          guideSpeaking ? "bottom-96 sm:bottom-44" : "bottom-4"
        }`}
      >
        {!coarse && (
          <>
            <HoldButton label="Tourner à gauche" action="turnLeft">
              ↺
            </HoldButton>
            <HoldButton label="Avancer" action="forward">
              ↑
            </HoldButton>
            <HoldButton label="Reculer" action="back">
              ↓
            </HoldButton>
            <HoldButton label="Tourner à droite" action="turnRight">
              ↻
            </HoldButton>
          </>
        )}
        <button
          type="button"
          disabled={!focus}
          onClick={() => backToScene(() => tour.activate())}
          className="flex min-h-12 min-w-12 items-center justify-center rounded-2xl border border-accent bg-accent px-4 font-display text-lg font-semibold text-bg transition-colors hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40"
        >
          Ouvrir
        </button>
      </nav>

      {coarse && <Joystick />}

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 bg-bg" style={{ opacity: fade }} />
    </div>
  );
}

/**
 * Bouton de déplacement : maintenu à la souris ou au doigt, il agit tant qu'on
 * appuie ; activé au clavier (Entrée), il fait un petit pas.
 */
function HoldButton({ label, action, children }: { label: string; action: Action; children: ReactNode }) {
  const held = useRef(false);

  const release = () => {
    if (!held.current) return;
    held.current = false;
    input.hold(action, false);
  };

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onPointerDown={(event) => {
        capture(event.currentTarget, event.pointerId);
        if (held.current) return;
        held.current = true;
        input.hold(action, true);
      }}
      // La souris ne prend pas le focus : le clavier reste à la scène.
      onMouseDown={(event) => event.preventDefault()}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onClick={(event) => {
        // detail = 0 : bouton activé au clavier, pas à la souris.
        if (event.detail === 0) input.nudge(action);
      }}
      className="flex min-h-12 min-w-12 touch-none items-center justify-center rounded-2xl border border-text/15 bg-surface/95 px-3 font-display text-lg text-text transition-colors select-none hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}
