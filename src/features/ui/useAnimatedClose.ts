"use client";

import { useEffect, useRef, useState } from "react";

const EXIT_MS = 300;

/**
 * Joue l'animation de sortie (classe `fx-closing`) avant d'appeler `onClose`.
 * Si l'utilisateur préfère réduire les animations, ferme tout de suite.
 *
 * `openKey` identifie ce qui est ouvert (ex. l'id de l'exposition) : l'état
 * « en fermeture » ne vaut que pour cette ouverture-là, et se réinitialise
 * tout seul à la suivante.
 */
export function useAnimatedClose(onClose: () => void, openKey: unknown = true) {
  const [closingKey, setClosingKey] = useState<unknown>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const closing = closingKey !== null && closingKey === openKey;

  useEffect(() => () => clearTimeout(timer.current), []);

  function requestClose() {
    if (closing) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      onClose();
      return;
    }
    setClosingKey(openKey);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setClosingKey(null);
      onClose();
    }, EXIT_MS);
  }

  return { closing, requestClose };
}
