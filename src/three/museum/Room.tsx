"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { Room as RoomData } from "@/src/types";
import { WALL_H, faceYaw, type ConsoleSlot, type RoomLayout } from "./layout";
import { Bench, Block, Wall, grow } from "./Block";
import { SpotRails } from "./Fixtures";
import { SurfaceBlock } from "./surfaces";
import { Vitrine } from "./Vitrine";
import { Exhibit } from "./Exhibit";
import { FocusFrame } from "./FocusFrame";
import { GALLERY } from "./gallery";
import { Guide } from "./Guide";
import { Halo } from "./Halo";
import { Plaque } from "./Plaque";
import { Portal } from "./Portal";
import { registerTarget } from "./runtime";

type Props = {
  layout: RoomLayout;
  isDiscovered: (id: string) => boolean;
  revivingId: string | null;
  onOpenExhibition: (id: string) => void;
  onOpenQuiz: (roomId: string) => void;
  onOpenGuide: (roomId: string) => void;
};

/**
 * Une salle de musée : parquet, murs de plâtre avec plinthes et corniche,
 * plafond clair et rails de spots, bancs et vitrine, les œuvres accrochées aux
 * murs, la borne de quiz au fond, le guide et la porte. La couleur du domaine
 * n'est qu'une touche : un filet lumineux au mur du fond (et au linteau de la
 * porte, voir Portal).
 */
export function Room({ layout, isDiscovered, revivingId, onOpenExhibition, onOpenQuiz, onOpenGuide }: Props) {
  const { room } = layout;

  return (
    <group>
      <SurfaceBlock box={layout.floor} y1={0.02} surface="parquet" />
      {layout.walls.map((box, index) => (
        <Wall key={index} box={box} />
      ))}
      <SurfaceBlock box={layout.floor} y0={WALL_H} y1={WALL_H + 0.1} surface="ceiling" />
      {/* Filet à la couleur du domaine, sous la corniche du mur du fond. */}
      <Block
        box={grow(layout.walls[2], 0.03)}
        y0={WALL_H - 0.34}
        y1={WALL_H - 0.3}
        color={room.color}
        emissive={room.color}
        emissiveIntensity={0.9}
        roughness={0.5}
      />
      <SpotRails layout={layout} />
      {layout.benches.map((box, index) => (
        <Bench key={index} box={box} />
      ))}
      <Vitrine room={room} slot={layout.vitrine} />
      {layout.slots.map((slot) => (
        <Exhibit
          key={slot.exhibition.id}
          slot={slot}
          color={room.color}
          discovered={isDiscovered(slot.exhibition.id)}
          reviving={revivingId === slot.exhibition.id}
          onOpen={onOpenExhibition}
        />
      ))}
      {layout.console && (
        <QuizConsole room={room} station={layout.console} onOpenQuiz={onOpenQuiz} />
      )}
      <Guide room={room} slot={layout.guide} onOpen={onOpenGuide} />
      <Portal door={layout.door} />
    </group>
  );
}

/** Borne de quiz, au fond de la salle. Cliquable comme une œuvre. */
function QuizConsole({
  room,
  station,
  onOpenQuiz,
}: {
  room: RoomData;
  station: ConsoleSlot;
  onOpenQuiz: (roomId: string) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const id = `quiz:${room.id}`;

  useEffect(
    () =>
      registerTarget(group.current, {
        id,
        label: `Quiz · ${room.name}`,
        kind: "quiz",
        stopId: `stop:quiz:${room.id}`,
        activate: () => onOpenQuiz(room.id),
      }),
    [id, room.id, room.name, onOpenQuiz],
  );

  return (
    <group ref={group}>
      <Block box={station.box} y1={2} color={GALLERY.frame} roughness={0.6} castShadow />
      {/* L'écran est à hauteur des yeux : on le vise sans avoir à regarder vers le bas. */}
      <Plaque
        kicker={room.name}
        title="Quiz"
        accent={room.color}
        x={station.screen.pos.x}
        y={1.5}
        z={station.screen.pos.z}
        yaw={faceYaw(station.screen.facing)}
        width={0.8}
        height={0.5}
      />
      <FocusFrame
        id={id}
        x={station.screen.pos.x}
        y={1.5}
        z={station.screen.pos.z}
        yaw={faceYaw(station.screen.facing)}
        width={0.8}
        height={0.5}
      />
      <Halo id={id} x={station.center.x} z={station.center.z} radius={0.85} />
    </group>
  );
}
