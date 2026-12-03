import type { CSSProperties } from "react";
import "./effects.css";

/**
 * Fond vivant et discret : étoiles qui dérivent lentement et lueur qui
 * respire. CSS seulement, fixé derrière le contenu, immobile si
 * l'utilisateur préfère réduire les animations.
 *
 * `color` (facultatif) : couleur d'une salle. Les particules et la lueur
 * prennent cette couleur, qui s'installe en fondu à l'arrivée sur la page.
 */
export default function Starfield({ color }: { color?: string }) {
  return (
    <div
      aria-hidden="true"
      className="fx-starfield"
      style={color ? ({ "--star": color } as CSSProperties) : undefined}
    >
      <div className="fx-nebula" />
      {color && <div className="fx-room-tint fx-tint" />}
      <div className="fx-starsFar" />
      <div className="fx-stars" />
    </div>
  );
}
