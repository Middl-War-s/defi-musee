"use client";

import { useMuseumHud } from "@/src/three/museum/hudStore";
import { tour, useTour } from "@/src/three/museum/tour";
import { guideFirstHint } from "@/src/data/guide";
import { useGuideStore } from "@/src/stores/guide";
import { usePassport } from "@/src/stores/passport";
import type { TargetKind } from "@/src/three/museum/runtime";
import "./museum.css";

type Current = { id: string; label: string; kind: TargetKind };

/** Le verbe de la pastille dépend de ce qu'on vise. */
function verbFor(current: Current, seen: string[]): string {
  switch (current.kind) {
    case "guide":
      return "Parler au guide";
    case "quiz":
      return "Lancer le quiz";
    case "door":
      return "Entrer dans";
    case "point":
      return "Aller ici";
    case "exhibit":
      return seen.includes(current.id) ? "Revoir ce souvenir" : "Restaurer ce souvenir";
  }
}

function hintFor(kind: TargetKind): string {
  switch (kind) {
    case "guide":
      return "Entrée, E ou clic : écouter le guide et ouvrir son menu";
    case "point":
      return "Cliquez pour vous placer ici";
    case "door":
      return "Entrée ou E pour franchir la porte";
    default:
      return "Entrée, E ou clic pour ouvrir";
  }
}

/**
 * Interface au-dessus de la scène : pastille de la cible (survolée ou visée),
 * annonces de salle, aide de la première visite, boutons de déplacement et
 * fondu entre les salles.
 */
export default function MuseumHud() {
  const hover = useMuseumHud((state) => state.hover);
  const notice = useMuseumHud((state) => state.notice);
  const focus = useTour((state) => state.focus);
  const busy = useTour((state) => state.busy);
  const fade = useTour((state) => state.fade);
  const helpVisible = useTour((state) => state.helpVisible);
  const seen = usePassport((state) => state.seen);
  const guideHintSeen = useMuseumHud((state) => state.guideHintSeen);
  // Pendant que le guide parle, son bandeau de sous-titres occupe le bas de l'écran :
  // la pastille et les boutons remontent au-dessus.
  const guideSpeaking = useGuideStore((state) => state.subtitle !== null);

  const current: Current | null = hover ?? focus;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {notice && (
        <div
          key={notice.key}
          role="status"
          className="museum-notice absolute inset-x-0 top-20 mx-auto w-[min(90vw,28rem)] rounded-2xl border border-text/15 bg-surface/95 px-5 py-4 text-center"
        >
          <p className="font-display text-2xl font-bold">{notice.title}</p>
          <p className="mt-1 text-base text-muted">{notice.text}</p>
        </div>
      )}

      {helpVisible && (
        <div
          role="note"
          className="pointer-events-auto absolute inset-x-0 top-36 mx-auto flex w-[min(90vw,28rem)] flex-col items-center gap-2 rounded-2xl border border-text/15 bg-surface/95 p-4 text-center"
        >
          <p className="font-display text-lg font-semibold">Flèches pour changer de point de vue, Entrée pour ouvrir</p>
          <p className="text-sm text-muted">
            Tab passe d&apos;une œuvre ou d&apos;une porte à l&apos;autre. M coupe ou rétablit la voix du guide. Glissez
            pour regarder autour de vous.
          </p>
          <button
            type="button"
            onClick={() => tour.dismissHelp()}
            className="min-h-11 rounded-full bg-accent px-5 font-semibold text-bg hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Compris
          </button>
        </div>
      )}

      <div
        className={`absolute inset-x-0 mx-auto w-[min(90vw,34rem)] text-center transition-[bottom] duration-200 motion-reduce:transition-none ${
          guideSpeaking ? "bottom-[28rem] sm:bottom-60" : "bottom-24"
        }`}
      >
        {current ? (
          <p className="inline-block rounded-2xl bg-surface/95 px-5 py-2 text-base text-text">
            <span className="text-muted">{verbFor(current, seen)} : </span>
            <strong className="font-semibold">{current.label}</strong>
            <span className="block text-sm text-muted">{hintFor(current.kind)}</span>
            {current.kind === "guide" && !guideHintSeen && (
              <span className="block text-sm text-accent">{guideFirstHint}</span>
            )}
          </p>
        ) : (
          <p className="text-sm text-muted">Flèches ou boutons pour changer de point de vue</p>
        )}
      </div>

      <nav
        aria-label="Déplacements dans le musée"
        className={`pointer-events-auto absolute inset-x-0 mx-auto flex w-fit gap-2 transition-[bottom] duration-200 motion-reduce:transition-none ${
          guideSpeaking ? "bottom-96 sm:bottom-44" : "bottom-4"
        }`}
      >
        <NavButton label="Point de vue précédent" onClick={() => tour.prev()}>
          ←
        </NavButton>
        <NavButton label="Reculer" onClick={() => tour.back()}>
          ↓
        </NavButton>
        <NavButton label="Avancer" onClick={() => tour.forward()}>
          ↑
        </NavButton>
        <NavButton label="Point de vue suivant" onClick={() => tour.next()}>
          →
        </NavButton>
        <NavButton label="Ouvrir ce qui est visé" primary disabled={!focus || busy} onClick={() => tour.activate()}>
          Ouvrir
        </NavButton>
      </nav>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 bg-bg" style={{ opacity: fade }} />
    </div>
  );
}

function NavButton({
  label,
  onClick,
  disabled = false,
  primary = false,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
  children: string;
}) {
  const tone = primary
    ? "border-accent bg-accent font-semibold text-bg hover:bg-accent/85"
    : "border-text/15 bg-surface/95 text-text hover:border-accent";
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex min-h-12 min-w-12 items-center justify-center rounded-2xl border px-3 font-display text-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40 ${tone}`}
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}
