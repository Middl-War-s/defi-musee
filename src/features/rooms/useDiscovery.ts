"use client";

import { useEffect, useRef, useState } from "react";
import { usePassport } from "@/src/stores/passport";
import { useHydrated } from "@/src/stores/useHydrated";

/**
 * État « découvert » des expositions pour l'affichage, avec la « reprise de
 * vie » : une exposition découverte pendant que sa fiche est ouverte reste
 * effacée derrière la fiche (`pendingId`), puis reprend ses couleurs avec un
 * éclat quand la fiche se ferme (`revivingId`).
 *
 * Le passeport vient de localStorage : avant l'hydratation, tout est « effacé »
 * pour que le HTML du serveur et celui du navigateur soient identiques.
 * Ne modifie pas le passeport : il ne fait que le lire.
 */
export function useDiscovery() {
  const seen = usePassport((state) => state.seen);
  const hydrated = useHydrated();

  const [pendingId, setPendingId] = useState<string | null>(null);
  const [revivingId, setRevivingId] = useState<string | null>(null);
  const reviveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const unsubscribe = usePassport.subscribe((state, previous) => {
      const added = state.seen.find((id) => !previous.seen.includes(id));
      if (added) setPendingId(added);
    });
    return () => {
      unsubscribe();
      clearTimeout(reviveTimer.current);
    };
  }, []);

  const isDiscovered = (id: string) =>
    hydrated && seen.includes(id) && id !== pendingId;

  /** À appeler quand la fiche se ferme : lance la reprise de vie. */
  function onPanelClosed() {
    if (!pendingId) return;
    setRevivingId(pendingId);
    setPendingId(null);
    clearTimeout(reviveTimer.current);
    reviveTimer.current = setTimeout(() => setRevivingId(null), 1900);
  }

  return { hydrated, isDiscovered, revivingId, onPanelClosed };
}
