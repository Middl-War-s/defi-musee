"use client";

import { useEffect } from "react";
import { speak, stop } from "@/src/lib/guide";
import { useGuideStore } from "@/src/stores/guide";
import Icon from "@/src/features/ui/Icon";

type Props = {
  /** Texte lu par le guide (et affiché en sous-titre). */
  text: string;
  /** Libellé du bouton, ex. « Écouter le guide ». */
  label: string;
  /** Précision pour les lecteurs d'écran, ex. « : présentation de la salle Santé ». */
  srDetail?: string;
  className?: string;
};

/**
 * Bouton qui fait lire `text` par le guide, puis devient « Arrêter » pendant
 * la lecture. Le son ne part qu'au clic du visiteur, jamais tout seul.
 */
export default function ListenButton({ text, label, srDetail, className = "" }: Props) {
  const speaking = useGuideStore((state) => state.subtitle === text);

  // En quittant la page (ou la fiche), on coupe ce texte s'il est en cours.
  useEffect(() => {
    return () => {
      if (useGuideStore.getState().subtitle === text) stop();
    };
  }, [text]);

  return (
    <button
      type="button"
      onClick={() => (speaking ? stop() : speak(text))}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-accent bg-bg/85 px-5 text-base font-semibold text-accent transition-colors hover:bg-accent hover:text-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
    >
      <Icon name={speaking ? "stop" : "play"} className="size-4" />
      {speaking ? "Arrêter" : label}
      {speaking ? (
        <span className="sr-only"> la lecture</span>
      ) : (
        srDetail && <span className="sr-only">{srDetail}</span>
      )}
    </button>
  );
}
