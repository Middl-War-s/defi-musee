import type { SVGProps } from "react";

/**
 * Pictogrammes de l'interface : un seul jeu, trait de 1,75 px sur une grille
 * de 20 px, couleur du texte courant. Remplace les caractères (→, ✓, ◈…)
 * qui changeaient d'aspect selon la police et le système.
 */
const paths = {
  "arrow-right": <path d="M4 10h12m-5-5 5 5-5 5" />,
  "arrow-left": <path d="M16 10H4m5-5-5 5 5 5" />,
  "arrow-up-right": <path d="M6 14 14 6m-7 0h7v7" />,
  check: <path d="m4.5 10.5 3.5 3.5 7.5-8" />,
  cross: <path d="m5.5 5.5 9 9m0-9-9 9" />,
  // Cube en perspective : la visite 3D.
  cube: (
    <>
      <path d="m10 2.5 6.5 3.75v7.5L10 17.5l-6.5-3.75v-7.5Z" />
      <path d="M3.5 6.25 10 10l6.5-3.75M10 10v7.5" />
    </>
  ),
  // Losange : le passeport (souvenirs restaurés).
  diamond: <path d="m10 3 7 7-7 7-7-7Z" />,
  play: <path d="M6.5 4.5v11l9-5.5Z" />,
  // Cercle en pointillés : une projection imaginée (pas un fait).
  projection: <circle cx="10" cy="10" r="6.5" strokeDasharray="2.6 2.6" />,
  stop: <rect x="5" y="5" width="10" height="10" rx="1.5" />,
} as const;

export type IconName = keyof typeof paths;

type Props = SVGProps<SVGSVGElement> & { name: IconName };

export default function Icon({ name, className = "size-5", ...rest }: Props) {
  const filled = name === "play" || name === "stop" || name === "diamond";
  return (
    <svg
      viewBox="0 0 20 20"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
