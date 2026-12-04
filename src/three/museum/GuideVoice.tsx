"use client";

import { useEffect } from "react";
import { getExhibition, getRoom } from "@/src/data";
import { speak, stop } from "@/src/lib/guide";
import { onGuidedStop } from "./guidedTour";
import { findStop, HALL_ID } from "./views";
import { useTour } from "./tour";

/** Œuvres dont le résumé a déjà été lu pendant cette visite. */
const spokenExhibitions = new Set<string>();

/**
 * Lit le résumé d'une œuvre, une seule fois par visite : la fiche a son propre
 * bouton « Écouter » pour le relire. Appelé après une action du visiteur.
 */
export function speakExhibitionOnce(exhibitionId: string): void {
  if (spokenExhibitions.has(exhibitionId)) return;
  const exhibition = getExhibition(exhibitionId);
  if (!exhibition) return;
  spokenExhibitions.add(exhibitionId);
  speak(exhibition.summary);
}

/**
 * La voix du guide au fil de la visite. Le guide parle quand le visiteur
 * change de salle ou arrive devant une œuvre, jamais au chargement : la visite
 * ne déclenche un changement qu'après une commande. Ne rend rien.
 */
export function GuideVoice() {
  useEffect(
    () =>
      useTour.subscribe((state, previous) => {
        if (state.spaceId !== previous.spaceId) {
          if (state.spaceId === HALL_ID) {
            // Retour au hall : le guide de la salle quittée se tait.
            stop();
          } else {
            const room = getRoom(state.spaceId);
            if (room) speak(room.guideIntro);
          }
        }

        if (state.stopId !== previous.stopId) {
          // Arrivée devant une œuvre : on est à moins de 3 m, face au cadre.
          const found = findStop(state.stopId);
          const exhibitionId = found?.stop.kind === "exhibit" ? found.stop.focus : null;
          // Pendant une visite guidée, c'est elle qui lit le résumé.
          if (exhibitionId && !onGuidedStop(exhibitionId)) speakExhibitionOnce(exhibitionId);
        }
      }),
    [],
  );

  return null;
}
