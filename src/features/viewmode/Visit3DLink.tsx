"use client";

import Link from "next/link";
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
 */
export default function Visit3DLink({ href, ariaLabel, className, children }: Props) {
  const { ready, webgl } = useCapabilities();
  const setMode = useViewMode((state) => state.setMode);
  const setNotice = useViewNotice((state) => state.setNotice);

  if (!ready || !webgl) return null;

  return (
    <Link
      href={href}
      aria-label={ariaLabel}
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
