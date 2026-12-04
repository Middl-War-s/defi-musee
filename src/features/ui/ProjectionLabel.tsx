import Icon from "@/src/features/ui/Icon";

/** Mention affichée sur toute projection : l'avenir imaginé n'est pas un fait. */
export const PROJECTION_LABEL = "Projection imaginée, pas un fait";

/** Crédit des illustrations des projections, dessinées pour le musée. */
export const PROJECTION_CREDIT = "Illustration imaginée";

type Props = { color: string; className?: string };

/**
 * Étiquette « Projection imaginée, pas un fait », bordure en pointillés à la
 * couleur de la salle. Lue par les lecteurs d'écran (texte visible).
 */
export default function ProjectionLabel({ color, className = "" }: Props) {
  return (
    <p
      className={`inline-flex items-center gap-1.5 self-start rounded-md border border-dashed px-2 py-0.5 text-sm font-medium text-text ${className}`}
      style={{ borderColor: color }}
    >
      <Icon name="projection" className="size-4" style={{ color }} />
      {PROJECTION_LABEL}
    </p>
  );
}
