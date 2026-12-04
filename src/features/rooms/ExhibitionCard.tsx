"use client";

import type { CSSProperties } from "react";
import type { Exhibition } from "@/src/types";
import { getArchiveNumber, getExhibitionKind } from "@/src/data";
import Icon from "@/src/features/ui/Icon";
import MemoryImage from "@/src/features/ui/MemoryImage";
import ProjectionLabel, { PROJECTION_LABEL } from "@/src/features/ui/ProjectionLabel";

type Props = {
  exhibition: Exhibition;
  color: string;
  discovered: boolean;
  reviving: boolean;
  onOpen: () => void;
};

/**
 * Carte d'exposition, présentée comme une archive : image (duotone « effacée »
 * ou en couleurs), année en très grand, numéro d'archive, état de
 * conservation, titre, résumé court et bouton « Restaurer ce souvenir »
 * (« Revoir » une fois restaurée). Toute la carte est
 * cliquable (le bouton s'étend sur la carte avec `after:inset-0`).
 * Une projection imaginée a une bordure en pointillés, l'étiquette
 * « Projection imaginée, pas un fait » et s'efface davantage.
 */
export default function ExhibitionCard({
  exhibition,
  color,
  discovered,
  reviving,
  onOpen,
}: Props) {
  const archive = getArchiveNumber(exhibition.id);
  const projection = getExhibitionKind(exhibition) === "projection";
  return (
    <article
      className={`fx-lift relative flex h-full flex-col overflow-hidden rounded-2xl bg-surface/95 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-accent ${
        projection
          ? "border-2 border-dashed"
          : `border ${discovered ? "border-text/20" : "border-text/10"}`
      } ${reviving ? "fx-revive-card" : ""}`}
      style={
        {
          "--domain": color,
          // Pointillés à la couleur de la salle, plus pâles tant que c'est effacé.
          ...(projection && {
            borderColor: `color-mix(in oklab, ${color} ${discovered ? 80 : 55}%, transparent)`,
          }),
        } as CSSProperties
      }
    >
      <div className="relative aspect-[16/10]">
        <MemoryImage
          src={exhibition.image}
          alt={exhibition.imageAlt ?? exhibition.title}
          color={color}
          roomId={exhibition.roomId}
          discovered={discovered}
          revive={reviving}
          projection={projection}
          sizes="(min-width: 1152px) 560px, (min-width: 640px) 50vw, 100vw"
          className="absolute! inset-0"
        />
        <p
          aria-hidden="true"
          className={`absolute bottom-2 left-5 font-display text-[clamp(3.5rem,9vw,5.5rem)] leading-none font-bold tracking-tight tabular-nums motion-safe:transition-colors motion-safe:duration-1000 ${
            discovered ? "" : projection ? "text-text/40" : "text-text/60"
          }`}
          style={discovered ? { color } : undefined}
        >
          {exhibition.year}
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        {/* Fiche d'archive : numéro et état de conservation, sur une ligne. */}
        <p aria-hidden="true" className="flex items-center gap-2 text-sm text-muted tabular-nums">
          Archive {archive.number}/{archive.total}
          <span className="text-text/30">·</span>
          {discovered ? (
            <span className="inline-flex items-center gap-1 text-text">
              <Icon name="check" className="size-4" style={{ color }} />
              Restauré
            </span>
          ) : (
            <span className="italic">Effacé</span>
          )}
        </p>
        {projection && <ProjectionLabel color={color} />}
        <h3
          className={`text-2xl leading-snug font-semibold ${discovered ? "" : "text-text/80"}`}
        >
          {exhibition.title}
        </h3>
        <p className="line-clamp-2 text-base leading-relaxed text-muted">
          {exhibition.summary}
        </p>
        <button
          type="button"
          onClick={onOpen}
          className="mt-auto inline-flex min-h-11 items-center gap-2 self-start rounded-lg border border-accent px-4 text-base text-accent transition-colors after:absolute after:inset-0 after:content-[''] hover:bg-accent hover:text-bg focus-visible:outline-none"
        >
          {discovered ? "Revoir" : "Restaurer ce souvenir"}
          <span className="sr-only">
            {" "}
            : {exhibition.title} ({exhibition.year})
            {projection && `, ${PROJECTION_LABEL.toLowerCase()}`}
            {discovered ? ", souvenir restauré" : ", souvenir effacé"}
          </span>
          <Icon name="arrow-right" className="size-4" />
        </button>
      </div>
    </article>
  );
}
