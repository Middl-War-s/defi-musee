"use client";

import Image from "next/image";
import { useState } from "react";
import type { CSSProperties } from "react";
import "./effects.css";

type Props = {
  /** Chemin dans public/. Sans image : visuel en code (dégradé + pictogramme). */
  src?: string;
  alt: string;
  /** Couleur du domaine (salle), utilisée pour le duotone. */
  color: string;
  /** Pictogramme du visuel de secours. */
  roomId: string;
  /** Découverte : vraies couleurs. Sinon : duotone flou, « souvenir effacé ». */
  discovered: boolean;
  /** Joue l'éclat de « reprise de vie » (au moment de la découverte). */
  revive?: boolean;
  /** Projection imaginée : effacement plus marqué tant qu'elle est effacée. */
  projection?: boolean;
  /** Attribut `sizes` de next/image (largeur affichée selon l'écran). */
  sizes: string;
  priority?: boolean;
  className?: string;
};

/**
 * Image avec le traitement commun du musée : duotone bleu nuit + couleur du
 * domaine, flou et voile pâle tant que l'exposition n'est pas découverte ;
 * vraies couleurs ensuite. Grain léger et dégradé vers le bas dans tous les
 * cas. Le parent fixe la taille (hauteur ou ratio) via `className`.
 * Si l'image ne se charge pas, le visuel de secours (dégradé + pictogramme)
 * prend sa place.
 */
export default function MemoryImage({
  src,
  alt,
  color,
  roomId,
  discovered,
  revive = false,
  projection = false,
  sizes,
  priority = false,
  className,
}: Props) {
  // Chemin de l'image qui n'a pas pu se charger (fichier absent, réseau…).
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageSrc = src !== failedSrc ? src : undefined;

  const classes = [
    "fx-memory",
    discovered && "fx-discovered",
    revive && "fx-revive",
    projection && "fx-projection",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} style={{ "--domain": color } as CSSProperties}>
      {imageSrc ? (
        <>
          <Image
            src={imageSrc}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            onError={() => setFailedSrc(imageSrc)}
            className="fx-colorImg"
          />
          <div aria-hidden="true" className="fx-duotone">
            <Image
              src={imageSrc}
              alt=""
              fill
              sizes={sizes}
              priority={priority}
              className="fx-duotoneImg"
            />
          </div>
        </>
      ) : (
        <div role="img" aria-label={alt} className="fx-fallback">
          <RoomIcon roomId={roomId} />
        </div>
      )}
      <div aria-hidden="true" className="fx-veil" />
    </div>
  );
}

/** Pictogramme de chaque domaine (trait de la couleur courante). */
function RoomIcon({ roomId }: { roomId: string }) {
  const common = {
    viewBox: "0 0 64 64",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (roomId === "environnement") {
    return (
      <svg {...common}>
        <path d="M14 50C14 26 30 14 52 12c0 24-12 40-36 40" />
        <path d="M14 50 36 28" />
      </svg>
    );
  }
  if (roomId === "sante") {
    return (
      <svg {...common}>
        <path d="M32 52S10 39 10 24a11 11 0 0 1 22-4 11 11 0 0 1 22 4c0 15-22 28-22 28Z" />
        <path d="M16 32h10l4-7 5 13 4-6h9" />
      </svg>
    );
  }
  if (roomId === "espace") {
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="11" />
        <ellipse cx="32" cy="32" rx="26" ry="8" transform="rotate(-20 32 32)" />
        <path d="M50 10v6M47 13h6M12 46v4M10 48h4" />
      </svg>
    );
  }
  if (roomId === "societe") {
    // Trois silhouettes : ce que le monde a vécu ensemble.
    return (
      <svg {...common}>
        <circle cx="32" cy="20" r="7" />
        <path d="M20 46c0-8 5-13 12-13s12 5 12 13" />
        <circle cx="14" cy="27" r="5" />
        <path d="M5 46c0-6 4-10 9-10 2 0 4 .6 5.5 1.7" />
        <circle cx="50" cy="27" r="5" />
        <path d="M59 46c0-6-4-10-9-10-2 0-4 .6-5.5 1.7" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="32" cy="32" r="4" />
      <ellipse cx="32" cy="32" rx="24" ry="9" />
      <ellipse cx="32" cy="32" rx="24" ry="9" transform="rotate(60 32 32)" />
      <ellipse cx="32" cy="32" rx="24" ry="9" transform="rotate(120 32 32)" />
    </svg>
  );
}
