"use client";

import type { CSSProperties } from "react";
import type { Room } from "@/src/types";
import { useGuideStore } from "@/src/stores/guide";
import ListenButton from "./ListenButton";
import "./guide.css";

/**
 * Le guide d'une salle (version sans 3D) : une sphère lumineuse à la couleur
 * de la salle, son nom, et un bouton qui lit sa présentation (guideIntro).
 */
export default function RoomGuide({ room }: { room: Room }) {
  const speaking = useGuideStore((state) => state.subtitle === room.guideIntro);

  return (
    <div className="flex flex-wrap items-center gap-4">
      <span
        aria-hidden="true"
        className={`guide-orb ${speaking ? "guide-orb-speaking" : ""}`}
        style={{ "--guide": room.color } as CSSProperties}
      />
      <div className="flex flex-col gap-2">
        <p className="text-base text-text/90">
          Votre guide :{" "}
          {/* Gras et ≥ 20 px : texte « grand », lisible pour toutes les
              couleurs de salle (le violet n'atteint pas 4,5:1 en petit). */}
          <span className="font-display text-xl font-bold" style={{ color: room.color }}>
            {room.guideName}
          </span>
        </p>
        <ListenButton
          text={room.guideIntro}
          label="Écouter le guide"
          srDetail={` ${room.guideName}, présentation de la salle ${room.name}`}
          className="self-start"
        />
      </div>
    </div>
  );
}
