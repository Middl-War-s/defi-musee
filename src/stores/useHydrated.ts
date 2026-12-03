"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * `false` pendant le rendu serveur et la première hydratation, `true` ensuite.
 * À utiliser avant d'afficher des données venant de localStorage (passeport),
 * pour éviter un décalage entre le HTML du serveur et celui du navigateur.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
