"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useViewMode, useViewNotice } from "@/src/stores/viewMode";
import { useCapabilities } from "./useCapabilities";

type Props = {
  href: string;
  ariaLabel?: string;
  className?: string;
  children: ReactNode;
};

/**
 * Lien « Visite 3D ». Caché si l'appareil ne sait pas afficher la 3D.
 * Le cliquer est un choix du visiteur : le mode passe à « 3d ».
 *
 * La visite 3D est lourde : elle n'est pas préchargée quand le lien apparaît,
 * seulement quand on le survole, le touche ou le sélectionne au clavier.
 */
export default function Visit3DLink({ href, ariaLabel, className, children }: Props) {
  const { ready, webgl } = useCapabilities();
  const setMode = useViewMode((state) => state.setMode);
  const setNotice = useViewNotice((state) => state.setNotice);
  const router = useRouter();

  if (!ready || !webgl) return null;

  const prefetch = () => router.prefetch(href);

  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      prefetch={false}
      onMouseEnter={prefetch}
      onTouchStart={prefetch}
      onFocus={prefetch}
      onClick={() => {
        setMode("3d");
        setNotice(null);
      }}
      className={className}
    >
      {children}
    </Link>
  );
}
