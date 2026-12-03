import type { ComponentPropsWithoutRef, ElementType } from "react";
import "./effects.css";

type Props<T extends ElementType> = {
  as?: T;
} & ComponentPropsWithoutRef<T>;

/**
 * Fait apparaître son contenu au défilement (fondu + légère montée), en CSS
 * seul (`animation-timeline: view()`). Sans prise en charge du navigateur,
 * ou si l'utilisateur réduit les animations, le contenu s'affiche normalement.
 */
export default function Reveal<T extends ElementType = "div">({
  as,
  className,
  ...props
}: Props<T>) {
  const Tag: ElementType = as ?? "div";
  return (
    <Tag
      className={className ? `fx-reveal ${className}` : "fx-reveal"}
      {...props}
    />
  );
}
