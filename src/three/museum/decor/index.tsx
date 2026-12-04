"use client";

import { useEffect, useMemo } from "react";
import type { DecorKind } from "../roomTheme";
import { museumLayout, type RoomLayout } from "../layout";
import { placeDecor, type DecorFootprint, type DecorPlacement } from "./placement";
import { IvStand, Lightbox, MedicalSign, Sink, Vitrine } from "./medical";
import { RingedPlanet, Rocket, Satellite, Telescope } from "./space";
import { ServerRack, Workstation } from "./tech";
import { Bench, InfoPanel, Plant, Planter } from "./nature";
import { Bleachers, CinemaScreen, Seats, StageLight, TrophyCase } from "./stage";

/** Emprise de chaque objet de décor (voir placement.ts). */
const FOOTPRINTS: Record<DecorKind, DecorFootprint> = {
  lightbox: { zone: "wall", width: 1.1, depth: 0.08 },
  vitrine: { zone: "wall", width: 1.2, depth: 0.5 },
  ivStand: { zone: "wall", width: 0.5, depth: 0.5 },
  sink: { zone: "back", width: 1.8, depth: 0.62 },
  medicalSign: { zone: "backTop", width: 0.7, depth: 0.06 },
  rocket: { zone: "back", width: 0.9, depth: 0.9 },
  telescope: { zone: "back", width: 0.7, depth: 0.7 },
  satellite: { zone: "wall", width: 1.4, depth: 0.6 },
  ringedPlanet: { zone: "aerial", width: 0, depth: 0 },
  serverRack: { zone: "wall", width: 0.7, depth: 0.72 },
  workstation: { zone: "back", width: 1.6, depth: 0.9 },
  planter: { zone: "back", width: 1.1, depth: 0.85 },
  plant: { zone: "wall", width: 0.6, depth: 0.6 },
  bench: { zone: "wall", width: 1.5, depth: 0.5 },
  infoPanel: { zone: "wall", width: 0.8, depth: 0.08 },
  cinemaScreen: { zone: "backTop", width: 2.5, depth: 0.06 },
  bleachers: { zone: "back", width: 1.8, depth: 0.9 },
  trophyCase: { zone: "wall", width: 1.0, depth: 0.45 },
  seats: { zone: "wall", width: 1.3, depth: 0.6 },
  stageLight: { zone: "wall", width: 0.5, depth: 0.5 },
};

function DecorItem({
  kind,
  placement,
  index,
  accent,
}: {
  kind: DecorKind;
  placement: DecorPlacement;
  index: number;
  accent: string;
}) {
  switch (kind) {
    case "lightbox":
      return <Lightbox placement={placement} variant={index} />;
    case "vitrine":
      return <Vitrine placement={placement} accent={accent} />;
    case "ivStand":
      return <IvStand placement={placement} />;
    case "sink":
      return <Sink placement={placement} />;
    case "medicalSign":
      return <MedicalSign placement={placement} />;
    case "rocket":
      return <Rocket placement={placement} accent={accent} />;
    case "telescope":
      return <Telescope placement={placement} />;
    case "satellite":
      return <Satellite placement={placement} />;
    case "ringedPlanet":
      return <RingedPlanet placement={placement} />;
    case "serverRack":
      return <ServerRack placement={placement} accent={accent} />;
    case "workstation":
      return <Workstation placement={placement} variant={index} />;
    case "planter":
      return <Planter placement={placement} />;
    case "plant":
      return <Plant placement={placement} variant={index} />;
    case "bench":
      return <Bench placement={placement} />;
    case "infoPanel":
      return <InfoPanel placement={placement} />;
    case "cinemaScreen":
      return <CinemaScreen placement={placement} accent={accent} />;
    case "bleachers":
      return <Bleachers placement={placement} />;
    case "trophyCase":
      return <TrophyCase placement={placement} />;
    case "seats":
      return <Seats placement={placement} />;
    case "stageLight":
      return <StageLight placement={placement} />;
  }
}

/**
 * Le décor d'une salle, rangé dans les espaces libres le long des murs : il
 * ne coupe jamais le trajet de la caméra et ne cache aucune œuvre.
 */
export function RoomDecor({ layout, decor }: { layout: RoomLayout; decor: DecorKind[] }) {
  const placements = useMemo(
    () => placeDecor(layout, decor.map((kind) => FOOTPRINTS[kind])),
    [layout, decor],
  );

  // Les objets posés au sol font obstacle, comme les murs : le visiteur les contourne.
  // (Les objets plats ou accrochés en hauteur ne gênent pas le passage.)
  useEffect(() => {
    const obstacles = placements.flatMap((placement, index) => {
      const footprint = FOOTPRINTS[decor[index]];
      const onFloor = footprint.zone === "wall" || footprint.zone === "back";
      return placement?.box && onFloor && footprint.depth >= 0.2 ? [placement.box] : [];
    });
    museumLayout.colliders.push(...obstacles);
    return () => {
      for (const box of obstacles) {
        const at = museumLayout.colliders.indexOf(box);
        if (at >= 0) museumLayout.colliders.splice(at, 1);
      }
    };
  }, [placements, decor]);

  return (
    <group>
      {decor.map((kind, index) => {
        const placement = placements[index];
        return placement ? (
          <DecorItem key={index} kind={kind} placement={placement} index={index} accent={layout.room.color} />
        ) : null;
      })}
    </group>
  );
}
