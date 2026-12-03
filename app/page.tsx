import Image from "next/image";
import Link from "next/link";
import {
  getAmbiance,
  getExhibitions,
  getHome,
  getRooms,
  isMuseum3DReady,
} from "@/src/data";
import PassportBadge from "@/src/features/passport/PassportBadge";
import Starfield from "@/src/features/ui/Starfield";
import Visit3DLink from "@/src/features/viewmode/Visit3DLink";

const home = getHome();
const ambiance = getAmbiance("accueil");
const rooms = getRooms();
const exhibitionCount = getExhibitions().length;
const museum3DReady = isMuseum3DReady();

// « HUMANITY 2046 » → « HUMANITY » plein, « 2046 » en contour.
const titleWords = home.title.split(" ");
const titleEnd = titleWords.pop();
const titleStart = titleWords.join(" ");

// Apparition en fondu, l'un après l'autre (désactivée si animations réduites).
const appear =
  "motion-safe:transition-[opacity,translate] motion-safe:duration-1000 motion-safe:ease-out motion-safe:starting:translate-y-6 motion-safe:starting:opacity-0";

export default function Home() {
  return (
    <main className="relative isolate flex min-h-dvh flex-1 flex-col overflow-hidden">
      <Starfield />

      {/* Image d'ambiance plein écran, voilée pour la lisibilité. */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <Image
          src={ambiance.image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="fx-kenburns opacity-70"
        />
        <div className="absolute inset-0 bg-linear-to-t from-bg via-bg/55 to-bg/20" />
        <div className="absolute inset-0 bg-linear-to-r from-bg/85 via-bg/40 to-transparent" />
        <div className="fx-grain" />
      </div>

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end gap-8 px-4 pt-28 pb-10 sm:justify-center sm:px-8 sm:pb-16">
        {home.eyebrow && (
          <p
            className={`font-display text-base tracking-[0.3em] text-muted uppercase ${appear}`}
          >
            {home.eyebrow}
          </p>
        )}

        <h1
          className={`font-display text-[clamp(3.25rem,13vw,10rem)] leading-[0.9] font-bold tracking-tight motion-safe:delay-150 ${appear}`}
        >
          <span className="block">{titleStart}</span>
          <span className="fx-outline block">{titleEnd}</span>
        </h1>

        <p
          className={`max-w-xl text-lg leading-relaxed text-text/90 motion-safe:delay-300 ${appear}`}
        >
          {home.tagline}
        </p>

        <div
          className={`flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6 motion-safe:delay-500 ${appear}`}
        >
          {/* Entrée principale : la visite sans 3D, qui marche partout. */}
          <Link
            href={home.enter.href}
            className="fx-halo inline-flex min-h-14 items-center gap-3 rounded-full bg-accent px-8 font-display text-lg font-semibold text-bg transition-colors hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            {home.enter.label}
            <span aria-hidden="true">→</span>
          </Link>
          {/* Visite 3D, si elle est prête (src/data/site.ts). */}
          {/* Caché si l'appareil ne sait pas afficher la 3D. */}
          {museum3DReady && home.visit3d && (
            <Visit3DLink
              href={home.visit3d.href}
              ariaLabel={home.visit3d.ariaLabel}
              className="inline-flex min-h-14 items-center gap-3 rounded-full border-2 border-accent bg-bg/60 px-7 font-display text-lg font-semibold text-accent transition-colors hover:bg-accent hover:text-bg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <span aria-hidden="true">◈</span>
              {home.visit3d.label}
            </Visit3DLink>
          )}
        </div>

        {/* Le contexte « 2046 », en second plan sous l'appel principal. */}
        {home.story && (
          <p
            className={`max-w-lg border-l-2 border-accent2/50 pl-4 text-base leading-relaxed text-muted motion-safe:delay-700 ${appear}`}
          >
            {home.story}
          </p>
        )}

        {/* Les domaines du musée. */}
        <ul
          aria-label={`${rooms.length} salles, ${exhibitionCount} expositions`}
          className={`mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-text/15 pt-6 motion-safe:delay-700 ${appear}`}
        >
          {rooms.map((room) => (
            <li key={room.id} className="flex items-center gap-2 text-base">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full"
                style={{
                  backgroundColor: room.color,
                  boxShadow: `0 0 12px ${room.color}`,
                }}
              />
              {room.name}
              <span className="text-muted">
                · {room.exhibitionIds.length} expositions
              </span>
            </li>
          ))}
        </ul>

        <p className="text-sm text-muted">
          Image :{" "}
          <a
            href={ambiance.imageCredit.source}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent"
          >
            {ambiance.imageAlt.split(",")[0]}
          </a>{" "}
          — {ambiance.imageCredit.author}, {ambiance.imageCredit.license}
        </p>
      </div>

      <PassportBadge />
    </main>
  );
}
