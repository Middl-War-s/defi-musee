import Link from "next/link";
import type { CSSProperties } from "react";
import { getExhibitions, getHome, isMuseum3DReady } from "@/src/data";
import HomeConstellation, { IGNITION_MS } from "@/src/features/home/HomeConstellation";
import PassportBadge from "@/src/features/passport/PassportBadge";
import Starfield from "@/src/features/ui/Starfield";
import Visit3DLink from "@/src/features/viewmode/Visit3DLink";

const home = getHome();
const memoryCount = getExhibitions().length;
const museum3DReady = isMuseum3DReady();

// Le texte arrive quand la constellation est presque allumée (sauf si les
// animations sont réduites : tout est affiché d'emblée).
const appearDelay = (extra: number): CSSProperties => ({
  animationDelay: `${Math.round(IGNITION_MS * 0.6) + extra}ms`,
});

/**
 * Accueil : écran plein écran sombre, la Terre au centre et une étoile par
 * souvenir autour, qui s'allument une à une. Une phrase, un compteur et un
 * seul appel à l'action vers le hall (plus la visite 3D si possible).
 */
export default function Home() {
  return (
    <main className="relative isolate flex min-h-dvh flex-1 flex-col items-center justify-center gap-4 overflow-hidden px-4 pt-20 pb-20 sm:gap-6">
      <Starfield />

      {/* Taille réglée sur la hauteur de l'écran : tout tient sans défiler. */}
      <div className="w-[clamp(16rem,calc((100dvh-24rem)*5/3),48rem)] max-w-full">
        <HomeConstellation />
      </div>

      <div className="flex max-w-2xl flex-col items-center gap-4 text-center">
        <h1
          className="home-appear font-display text-base font-semibold tracking-[0.35em] text-muted uppercase"
          style={appearDelay(0)}
        >
          {home.title}
        </h1>

        <p
          className="home-appear font-display text-[clamp(2rem,6vw,3.75rem)] leading-[1.05] font-bold tracking-tight text-balance"
          style={appearDelay(150)}
        >
          {home.tagline}
        </p>

        <p className="home-appear text-lg text-text/90" style={appearDelay(300)}>
          <span className="font-display text-2xl font-bold text-accent">
            {memoryCount}
          </span>{" "}
          souvenirs à restaurer
        </p>

        <div
          className="home-appear mt-2 flex flex-col items-center gap-4 sm:flex-row"
          style={appearDelay(450)}
        >
          {/* Appel à l'action principal : le hall. */}
          <Link
            href={home.enter.href}
            className="fx-halo inline-flex min-h-14 items-center gap-3 rounded-full bg-accent px-8 font-display text-lg font-semibold text-bg transition-colors hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            {home.enter.label}
            <span aria-hidden="true">→</span>
          </Link>

          {/* Visite 3D : cachée si l'appareil ne sait pas l'afficher. */}
          {museum3DReady && home.visit3d && (
            <Visit3DLink
              href={home.visit3d.href}
              ariaLabel={home.visit3d.ariaLabel}
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-base text-accent underline-offset-4 transition-colors hover:text-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <span aria-hidden="true">◈</span>
              {home.visit3d.label}
            </Visit3DLink>
          )}
        </div>
      </div>

      <PassportBadge />
    </main>
  );
}
