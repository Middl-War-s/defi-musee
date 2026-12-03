"use client";

import type { CSSProperties } from "react";
import type { Exhibition } from "@/src/types";
import { getArchiveLabel } from "@/src/data";
import MemoryImage from "@/src/features/ui/MemoryImage";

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
 */
export default function ExhibitionCard({
  exhibition,
  color,
  discovered,
  reviving,
  onOpen,
}: Props) {
  return (
    <article
      className={`fx-lift relative flex h-full flex-col overflow-hidden rounded-3xl border bg-surface/95 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-accent ${
        discovered ? "border-text/20" : "border-text/10"
      } ${reviving ? "fx-revive-card" : ""}`}
      style={{ "--domain": color } as CSSProperties}
    >
      <div className="relative aspect-[16/10]">
        <MemoryImage
          src={exhibition.image}
          alt={exhibition.imageAlt ?? exhibition.title}
          color={color}
          roomId={exhibition.roomId}
          discovered={discovered}
          revive={reviving}
          sizes="(min-width: 1152px) 560px, (min-width: 640px) 50vw, 100vw"
          className="absolute! inset-0"
        />
        <p
          aria-hidden="true"
          className={`absolute bottom-2 left-5 font-display text-[clamp(3.5rem,9vw,5.5rem)] leading-none font-bold tracking-tight motion-safe:transition-colors motion-safe:duration-1000 ${
            discovered ? "" : "text-text/60"
          }`}
          style={discovered ? { color } : undefined}
        >
          {exhibition.year}
        </p>
        <span
          aria-hidden="true"
          className={`absolute top-4 left-4 rounded-full border px-3 py-1 text-base ${
            discovered
              ? "border-text/30 bg-bg/85 text-text"
              : "border-text/15 bg-bg/85 text-muted italic"
          }`}
        >
          {discovered ? "✓ Souvenir restauré" : "Souvenir effacé"}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <p className="font-display text-base tracking-[0.2em] text-muted">
          {getArchiveLabel(exhibition.id)}
        </p>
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
          className="mt-auto inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-accent px-5 text-base text-accent transition-colors after:absolute after:inset-0 after:content-[''] hover:bg-accent hover:text-bg focus-visible:outline-none"
        >
          {discovered ? "Revoir" : "Restaurer ce souvenir"}
          <span className="sr-only">
            {" "}
            : {exhibition.title} ({exhibition.year})
            {discovered ? ", souvenir restauré" : ", souvenir effacé"}
          </span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  );
}
