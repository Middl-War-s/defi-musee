"use client";

import { useGuideStore } from "@/src/stores/guide";
import ListenButton from "./ListenButton";
import MuteButton from "./MuteButton";

type Props = {
  text: string;
  label: string;
  srDetail?: string;
};

/**
 * Contrôles du guide à placer dans une fenêtre modale (<dialog>), où le
 * bandeau global de sous-titres est masqué : bouton « Écouter », bouton
 * muet/son et sous-titre affiché sur place. Pendant la lecture de `text`,
 * c'est à la fenêtre de mettre ce texte en évidence (useIsSpeaking).
 */
export default function GuideControls({ text, label, srDetail }: Props) {
  // Le texte lu est déjà affiché dans la fenêtre (mis en évidence par elle) :
  // on n'affiche ici que les autres sous-titres.
  const subtitle = useGuideStore((state) =>
    state.subtitle === text ? null : state.subtitle,
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <ListenButton text={text} label={label} srDetail={srDetail} />
        <MuteButton />
      </div>
      <div aria-live="polite">
        {subtitle && (
          <p className="rounded-2xl border border-accent/40 bg-bg/85 px-4 py-3 text-base leading-relaxed text-text">
            <span className="sr-only">Le guide : </span>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
