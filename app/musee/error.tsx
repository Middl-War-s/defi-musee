"use client";

import Link from "next/link";
import { useEffect } from "react";

// Secours de /musee : si la visite 3D plante (chargement, WebGL…), on affiche
// un message clair et un lien vers la version sans 3D, au lieu d'un écran vide.
export default function MuseeError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center bg-bg px-4 py-16">
      <div
        role="alert"
        className="flex w-full max-w-lg flex-col gap-6 rounded-2xl border border-text/15 bg-surface p-6 sm:p-8"
      >
        <p className="font-display text-base tracking-[0.3em] text-muted uppercase">
          Visite 3D
        </p>
        <h1 className="font-display text-3xl font-bold text-text">
          La visite 3D n&apos;a pas pu se charger
        </h1>
        <p className="text-lg leading-relaxed text-text/90">
          Votre appareil ou votre navigateur n&apos;arrive pas à afficher la
          3D. Toutes les expositions restent accessibles dans la version sans
          3D.
        </p>
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <Link
            href="/liste"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 font-display text-base font-semibold text-bg transition-colors hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Version sans 3D
            <span aria-hidden="true">→</span>
          </Link>
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex min-h-11 items-center rounded-full border border-text/25 px-6 text-base text-text transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Réessayer
          </button>
        </div>
      </div>
    </main>
  );
}
