"use client";

import type { KeyboardEvent } from "react";
import { getExhibitionsByRoom, getRooms } from "@/src/data";

const rooms = getRooms();

// Repère du SVG : 2 colonnes de cases de 200 × 200, une case par salle. La
// hauteur dépend du nombre de salles ; une salle seule sur la dernière ligne
// est centrée.
const CELL = 200;
const COLUMNS = 2;
const WIDTH = COLUMNS * CELL;
const HEIGHT = Math.max(1, Math.ceil(rooms.length / COLUMNS)) * CELL;

type Point = readonly [number, number];

// Positions des étoiles dans une case (dessins un peu différents par salle),
// pour 6 étoiles au plus. Deux étoiles sont toujours à plus de 50 unités
// l'une de l'autre, pour que leurs zones cliquables ne se chevauchent pas.
const PATTERNS: Point[][] = [
  [[40, 55], [100, 35], [160, 60], [150, 125], [95, 160], [40, 130]],
  [[45, 45], [115, 40], [160, 95], [125, 155], [60, 150], [90, 95]],
  [[35, 110], [80, 50], [145, 45], [160, 115], [110, 160], [90, 105]],
  [[50, 50], [140, 40], [160, 110], [105, 100], [55, 145], [130, 165]],
];

// Au-delà de 6 étoiles : grille de 3 × 3 (9 étoiles au plus) parcourue en
// zigzag, légèrement décalée selon la salle. Pas de 65 et décalage de 7 au
// plus : les étoiles restent à plus de 50 unités les unes des autres.
const GRID = [35, 100, 165];
const JITTER = 7;

function gridPattern(r: number): Point[] {
  const points: Point[] = [];
  GRID.forEach((y, row) => {
    const xs = row % 2 === 0 ? GRID : [...GRID].reverse();
    xs.forEach((x, col) => {
      // Décalage fixe (pas de hasard : même rendu serveur et client).
      const dx = Math.round(Math.sin(r * 7 + row * 3 + col) * JITTER);
      const dy = Math.round(Math.cos(r * 5 + col * 3 + row) * JITTER);
      // Une salle sur deux : zigzag vertical plutôt qu'horizontal.
      points.push(r % 2 === 0 ? [x + dx, y + dy] : [y + dy, x + dx]);
    });
  });
  return points;
}

// Position de chaque étoile : une case par salle.
const layout = rooms.map((room, r) => {
  const exhibitions = getExhibitionsByRoom(room.id);
  const pattern =
    exhibitions.length > PATTERNS[0].length ? gridPattern(r) : PATTERNS[r % PATTERNS.length];
  const row = Math.floor(r / COLUMNS);
  const inRow = Math.min(COLUMNS, rooms.length - row * COLUMNS);
  const ox = (r % COLUMNS) * CELL + ((COLUMNS - inRow) * CELL) / 2;
  const oy = row * CELL;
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
  const ordered = layout
    .filter((group) => group.points.length > 0)
    .map((group) => {
      const cx = group.points.reduce((s, p) => s + p[0], 0) / group.points.length;
      const cy = group.points.reduce((s, p) => s + p[1], 0) / group.points.length;
      return {
        points: group.points,
        angle: Math.atan2(cy - HEIGHT / 2, cx - WIDTH / 2),
      };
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
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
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

      {/* Fines lignes qui relient les groupes (un par salle) entre eux. */}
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
