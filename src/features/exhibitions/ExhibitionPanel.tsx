"use client";

import { useEffect, useId, useRef } from "react";
import type { MouseEvent, SyntheticEvent } from "react";
import { getArchiveNumber, getExhibition, getExhibitionKind, getRoom } from "@/src/data";
import { useIsSpeaking } from "@/src/stores/guide";
import { usePassport } from "@/src/stores/passport";
import GuideControls from "@/src/features/guide/GuideControls";
import Icon from "@/src/features/ui/Icon";
import MemoryImage from "@/src/features/ui/MemoryImage";
import ProjectionLabel, {
  PROJECTION_CREDIT,
  PROJECTION_LABEL,
} from "@/src/features/ui/ProjectionLabel";
import { useAnimatedClose } from "@/src/features/ui/useAnimatedClose";

type Props = { exhibitionId: string | null; onClose: () => void };

/**
 * Fiche d'une exposition, en panneau à droite (plein écran sur téléphone).
 * Ne rend rien si `exhibitionId` est `null` ou inconnu.
 *
 * Utilise un <dialog> modal natif : le focus entre dans le panneau, Tab y reste
 * enfermé, et le focus revient à l'élément d'origine à la fermeture.
 * Ouverture et fermeture animées (sauf si les animations sont réduites).
 */
export default function ExhibitionPanel({ exhibitionId, onClose }: Props) {
  const exhibition = exhibitionId ? getExhibition(exhibitionId) : undefined;
  const room = exhibition ? getRoom(exhibition.roomId) : undefined;
  const isOpen = exhibition !== undefined;

  const dialogRef = useRef<HTMLDialogElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const markAsSeen = usePassport((state) => state.markAsSeen);
  const { closing, requestClose } = useAnimatedClose(onClose, exhibitionId);
  // Résumé mis en évidence pendant que le guide le lit.
  const summarySpoken = useIsSpeaking(exhibition?.summary ?? "");

  // Compte l'exposition dans le passeport à chaque ouverture. Si le souvenir
  // n'était pas encore restauré, l'image joue la restauration (effacée puis
  // en couleurs, avec un balayage de lumière). Le passeport n'est que lu ici,
  // puis mis à jour comme avant par markAsSeen.
  useEffect(() => {
    if (!exhibition) return;
    const wasRestored = usePassport.getState().isDiscovered(exhibition.id);
    const image = imageRef.current;
    if (!wasRestored && image) {
      image.classList.remove("fx-restoring");
      void image.offsetWidth; // relance l'animation si on rouvre
      image.classList.add("fx-restoring");
    }
    markAsSeen(exhibition.id);
  }, [exhibition, markAsSeen]);

  // Ouverture en modal + retour du focus à la fermeture.
  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  if (!exhibition) return null;

  // Échap : on joue l'animation de sortie, puis le parent ferme.
  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    requestClose();
  }

  // Un clic sur le fond assombri a pour cible le <dialog> lui-même.
  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) requestClose();
  }

  const hasSource = exhibition.source.startsWith("http");
  const color = room?.color ?? "currentColor";
  const archive = getArchiveNumber(exhibition.id);
  // Projection imaginée : étiquette, crédit « Illustration imaginée » et
  // `impact` présenté comme la tendance réelle qui la fonde.
  const projection = getExhibitionKind(exhibition) === "projection";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleClick}
      className={`fx-sheet fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-text backdrop:bg-bg/80 sm:left-auto sm:w-[30rem] ${closing ? "fx-closing" : ""}`}
    >
      <article
        key={exhibition.id}
        className="flex h-full flex-col overflow-y-auto border-text/15 bg-surface/90 sm:border-l"
      >
        {/* Image en vraies couleurs : ouvrir la fiche restaure le souvenir. */}
        <figure>
          <div
            ref={imageRef}
            className={`relative overflow-hidden ${projection ? "border-b-2 border-dashed" : ""}`}
            style={projection ? { borderColor: color } : undefined}
          >
          <MemoryImage
            src={exhibition.image}
            alt={exhibition.imageAlt ?? exhibition.title}
            color={color}
            roomId={exhibition.roomId}
            discovered
            sizes="(min-width: 640px) 480px, 100vw"
            priority
            className="aspect-[16/10]"
          />
          {/* Balayage de lumière pendant la restauration. */}
          <div aria-hidden="true" className="fx-sweep" />

          <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-4">
            {room && (
              <span className="flex items-center gap-2 rounded-full bg-bg/85 px-3 py-1 text-base text-text">
                <span
                  aria-hidden="true"
                  className="size-3 rounded-full"
                  style={{ backgroundColor: room.color }}
                />
                {room.name}
              </span>
            )}
            <button
              type="button"
              onClick={requestClose}
              className="ml-auto min-h-11 rounded-full border border-accent bg-bg/85 px-5 text-base text-accent transition-colors hover:bg-accent hover:text-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Fermer
            </button>
          </div>

          <p
            aria-hidden="true"
            className="absolute bottom-1 left-6 font-display text-7xl leading-none font-bold tracking-tight"
            style={{ color }}
          >
            {exhibition.year}
          </p>
          </div>

          {projection ? (
            <figcaption className="px-6 pt-2 text-sm text-muted">
              Image : {PROJECTION_CREDIT}, dessinée pour le musée
            </figcaption>
          ) : exhibition.imageCredit && (
            <figcaption className="px-6 pt-2 text-sm text-muted">
              Image : {exhibition.imageCredit.author} ·{" "}
              {exhibition.imageCredit.license} ·{" "}
              <a
                href={exhibition.imageCredit.source}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent"
              >
                source<span className="sr-only"> de l&apos;image (nouvel onglet)</span>
              </a>
            </figcaption>
          )}
        </figure>

        <div className="flex flex-1 flex-col p-6">
          <p className="sr-only">{exhibition.year}</p>
          {/* Numéro d'archive et état de conservation : ouvrir la fiche
              restaure le souvenir. */}
          <p className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted tabular-nums">
            <span>
              Archive {archive.number}/{archive.total}
            </span>
            <span aria-hidden="true" className="text-text/30">
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-text">
              <Icon name="check" className="size-4" style={{ color }} />
              Souvenir restauré
            </span>
          </p>
          {projection && <ProjectionLabel color={color} className="mb-3" />}
          <h2 id={titleId} className="text-3xl leading-tight font-bold">
            {exhibition.title}
            {/* Nom de la fenêtre : la mention fait partie de ce qui est annoncé. */}
            {projection && <span className="sr-only"> ({PROJECTION_LABEL.toLowerCase()})</span>}
          </h2>

          {/* Le guide lit le résumé (au clic seulement). Le bandeau global de
              sous-titres est caché par la fenêtre : contrôles sur place. */}
          <div className="mt-5">
            <GuideControls
              text={exhibition.summary}
              label="Écouter le résumé"
              srDetail={` de « ${exhibition.title} »`}
            />
          </div>

          <p
            className={`mt-5 -mx-3 rounded-lg px-3 py-2 text-base leading-relaxed transition-colors ${
              summarySpoken ? "bg-accent/10" : ""
            }`}
          >
            {exhibition.summary}
          </p>

          <h3 className="mt-8 text-lg font-semibold">
            {projection ? "Sur quoi repose cette projection" : "Pourquoi c'est important"}
          </h3>
          <p className="mt-2 text-base leading-relaxed text-muted">
            {exhibition.impact}
          </p>

          <div className="mt-auto pt-8">
            {hasSource ? (
              <a
                href={exhibition.source}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-base text-accent underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {projection ? "Source de la tendance" : "Source"}
                <Icon name="arrow-up-right" className="size-4" />
                <span className="sr-only">(s&apos;ouvre dans un nouvel onglet)</span>
              </a>
            ) : (
              <p className="text-base text-muted">Source : {exhibition.source}</p>
            )}
          </div>
        </div>
      </article>
    </dialog>
  );
}
