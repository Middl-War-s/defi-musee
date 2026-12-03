"use client";

import type { KeyboardEvent } from "react";
import { getExhibitionsByRoom, getRooms } from "@/src/data";

const rooms = getRooms();

// Repère du SVG : un carré de 400 × 400, une case de 200 × 200 par salle.
const SIZE = 400;
const CELL = 200;

// Positions des étoiles dans une case (dessins un peu différents par salle),
// jusqu'à 6 étoiles par salle. Deux étoiles sont toujours à plus de 50 unités
// l'une de l'autre, pour que leurs zones cliquables ne se chevauchent pas.
const PATTERNS: [number, number][][] = [
  [[40, 55], [100, 35], [160, 60], [150, 125], [95, 160], [40, 130]],
  [[45, 45], [115, 40], [160, 95], [125, 155], [60, 150], [90, 95]],
  [[35, 110], [80, 50], [145, 45], [160, 115], [110, 160], [90, 105]],
  [[50, 50], [140, 40], [160, 110], [105, 100], [55, 145], [130, 165]],
];

type Point = readonly [number, number];

// Position de chaque étoile : une case par salle (2 colonnes).
const layout = rooms.map((room, r) => {
  const exhibitions = getExhibitionsByRoom(room.id);
  const pattern = PATTERNS[r % PATTERNS.length];
  const ox = (r % 2) * CELL;
  const oy = Math.floor(r / 2) * CELL;
  const points: Point[] = exhibitions.map((_, i) => {
    const [x, y] = pattern[i % pattern.length];
    return [ox + x, oy + y];
  });
  return { room, exhibitions, points };
});

/**
 * Fines lignes qui relient les groupes entre eux : les groupes sont rangés en
 * cercle autour du centre, et chaque groupe est relié au suivant par ses deux
 * étoiles les plus proches.
 */
const groupLinks: [Point, Point][] = (() => {
  const center = SIZE / 2;
  const ordered = layout
    .filter((group) => group.points.length > 0)
    .map((group) => {
      const cx = group.points.reduce((s, p) => s + p[0], 0) / group.points.length;
      const cy = group.points.reduce((s, p) => s + p[1], 0) / group.points.length;
      return { points: group.points, angle: Math.atan2(cy - center, cx - center) };
    })
    .sort((a, b) => a.angle - b.angle);
  if (ordered.length < 2) return [];

  const nearest = (a: Point[], b: Point[]): [Point, Point] => {
    let best: [Point, Point] = [a[0], b[0]];
    let bestDist = Infinity;
    for (const p of a)
      for (const q of b) {
        const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
        if (d < bestDist) {
          bestDist = d;
          best = [p, q];
        }
      }
    return best;
  };

  const count = ordered.length === 2 ? 1 : ordered.length;
  return Array.from({ length: count }, (_, i) =>
    nearest(ordered[i].points, ordered[(i + 1) % ordered.length].points),
  );
})();

type Props = {
  isDiscovered: (id: string) => boolean;
  /** Exposition qui vient d'être découverte : son étoile joue l'allumage. */
  revivingId: string | null;
  onOpen: (id: string) => void;
};

/**
 * Constellation des expositions : une étoile par exposition, reliée aux autres
 * de sa salle par de fines lignes, à la couleur de la salle. Étoile éteinte et
 * floue = pas encore découverte ; allumée = découverte. Un clic (ou Entrée /
 * Espace au clavier) ouvre la fiche. Généré à partir de src/data ; lit le
 * passeport sans le modifier.
 */
export default function Constellation({ isDiscovered, revivingId, onOpen }: Props) {
  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="mx-auto block w-full max-w-xl"
      role="group"
      aria-label="Constellation des expositions"
    >
      <defs>
        {/* Flou léger des étoiles éteintes. */}
        <filter id="fx-star-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>

      {/* Fines lignes qui relient les 4 groupes entre eux. */}
      <g aria-hidden="true">
        {groupLinks.map(([a, b], i) => (
          <line
            key={i}
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            stroke="var(--color-muted)"
            strokeOpacity={0.3}
            strokeWidth={0.8}
            strokeDasharray="2 5"
          />
        ))}
      </g>

      {layout.map(({ room, exhibitions, points }) => {
        return (
          <g key={room.id} aria-label={`Salle ${room.name}`} role="group">
            {/* Fines lignes reliant les étoiles de la salle. */}
            <polyline
              points={points.map(([x, y]) => `${x},${y}`).join(" ")}
              fill="none"
              stroke={room.color}
              strokeOpacity={0.35}
              strokeWidth={1.2}
              aria-hidden="true"
            />

            {exhibitions.map((exhibition, i) => {
              const [cx, cy] = points[i];
              const on = isDiscovered(exhibition.id);
              const igniting = revivingId === exhibition.id;
              const label = `${exhibition.title} (${exhibition.year}), salle ${room.name}, ${
                on ? "souvenir restauré" : "souvenir effacé"
              }. Ouvrir la fiche.`;

              function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onOpen(exhibition.id);
                }
              }

              return (
                <g
                  key={exhibition.id}
                  role="button"
                  tabIndex={0}
                  aria-label={label}
                  onClick={() => onOpen(exhibition.id)}
                  onKeyDown={handleKeyDown}
                  className={`fx-star ${on ? "fx-star-on" : "fx-star-off"} ${
                    igniting ? "fx-star-igniting" : ""
                  }`}
                >
                  <title>{`${exhibition.title} (${exhibition.year})`}</title>
                  {/* Zone cliquable assez grande pour le doigt. */}
                  <circle cx={cx} cy={cy} r={26} fill="transparent" />
                  <circle className="fx-star-glow" cx={cx} cy={cy} r={16} fill={room.color} />
                  <circle
                    className="fx-star-core"
                    cx={cx}
                    cy={cy}
                    r={on ? 8 : 7}
                    fill={room.color}
                    filter={on ? undefined : "url(#fx-star-blur)"}
                  />
                  <circle className="fx-star-ring" cx={cx} cy={cy} r={10} stroke={room.color} />
                  <circle className="fx-star-focus" cx={cx} cy={cy} r={18} />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
