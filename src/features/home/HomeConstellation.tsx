import Image from "next/image";
import type { CSSProperties } from "react";
import { getExhibitions, getRoom, getRooms } from "@/src/data";
import "@/src/features/ui/effects.css";
import "./home.css";

/** Durée totale de l'allumage des étoiles (entre 2 et 3 secondes). */
export const IGNITION_MS = 2400;

// Repère du dessin : 1000 × 600, la Terre au centre.
const WIDTH = 1000;
const HEIGHT = 600;
const CX = WIDTH / 2;
const CY = HEIGHT / 2;
const RX = 470;
const RY = 280;

/** Nombre pseudo-aléatoire stable entre 0 et 1 (même dessin à chaque rendu). */
function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

type Star = { id: string; roomId: string; color: string; x: number; y: number };

/** Une étoile par exposition, rangées par salle, en anneau autour de la Terre. */
function buildStars(): Star[] {
  const rooms = getRooms();
  const order = (roomId: string, id: string) => {
    const roomIndex = rooms.findIndex((room) => room.id === roomId);
    const inRoom = rooms[roomIndex]?.exhibitionIds.indexOf(id) ?? 0;
    return roomIndex * 1000 + inRoom;
  };
  const items = [...getExhibitions()]
    .sort((a, b) => order(a.roomId, a.id) - order(b.roomId, b.id))
    .map((exhibition) => ({
      id: exhibition.id,
      roomId: exhibition.roomId,
      color: getRoom(exhibition.roomId)?.color ?? "#00D9FF",
    }));
  const count = items.length;
  return items.map((item, i) => {
    const angle = -Math.PI / 2 + (i / count) * Math.PI * 2 + (noise(i + 1) - 0.5) * 0.18;
    const radius = 0.72 + 0.26 * noise(i + 7);
    return {
      ...item,
      x: CX + Math.cos(angle) * RX * radius,
      y: CY + Math.sin(angle) * RY * radius,
    };
  });
}

const stars = buildStars();
const step = stars.length > 1 ? IGNITION_MS / stars.length : 0;
const earth = getRoom("environnement");

/**
 * La Terre au centre et la constellation des souvenirs autour : une étoile
 * par exposition (nombre lu dans les données), reliées par salle, qui
 * s'allument une à une. Immobile si le visiteur réduit les animations.
 */
export default function HomeConstellation() {
  return (
    <div aria-hidden="true" className="relative aspect-[5/3] w-full">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="absolute inset-0 size-full overflow-visible"
      >
        {/* Liens entre les étoiles d'une même salle. */}
        {stars.map((star, i) => {
          const previous = stars[i - 1];
          if (!previous || previous.roomId !== star.roomId) return null;
          return (
            <line
              key={`lien-${star.id}`}
              x1={previous.x}
              y1={previous.y}
              x2={star.x}
              y2={star.y}
              className="home-link"
              style={
                {
                  "--star": star.color,
                  animationDelay: `${Math.round(i * step)}ms`,
                } as CSSProperties
              }
            />
          );
        })}

        {stars.map((star, i) => (
          <g
            key={star.id}
            className="home-star"
            style={
              {
                "--star": star.color,
                animationDelay: `${Math.round(i * step)}ms`,
              } as CSSProperties
            }
          >
            <circle cx={star.x} cy={star.y} r={14} className="home-star-glow" />
            <circle cx={star.x} cy={star.y} r={5} className="home-star-core" />
          </g>
        ))}
      </svg>

      {/* La Terre, au centre. */}
      <div className="absolute top-1/2 left-1/2 w-[32%] -translate-x-1/2 -translate-y-1/2">
        <div className="fx-sphere-halo" />
        <div className="fx-sphere">
          {earth?.image && (
            <Image
              src={earth.image}
              alt=""
              fill
              priority
              sizes="(min-width: 768px) 260px, 32vw"
              className="object-cover"
            />
          )}
        </div>
      </div>
    </div>
  );
}
