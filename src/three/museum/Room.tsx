"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { Room as RoomData } from "@/src/types";
import { WALL_H, faceYaw, type ConsoleSlot, type RoomLayout } from "./layout";
import { Block, Wall } from "./Block";
import { Exhibit } from "./Exhibit";
import { FocusFrame } from "./FocusFrame";
import { GALLERY, mixHex } from "./gallery";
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
 * Une salle de musée : sol de bois, tapis de la couleur du domaine, murs clairs
 * et plafond sombre, une lampe au centre, les œuvres accrochées aux murs, la
 * borne de quiz au fond, le guide et la porte.
 */
export function Room({ layout, isDiscovered, revivingId, onOpenExhibition, onOpenQuiz, onOpenGuide }: Props) {
  const { room } = layout;

  return (
    <group>
      <Block box={layout.floor} y1={0.02} color={GALLERY.floor} roughness={0.35} />
      <Block
        box={layout.runner}
        y0={0.02}
        y1={0.03}
        color={mixHex(room.color, GALLERY.floor, 0.6)}
        roughness={0.95}
      />
      {layout.walls.map((box, index) => (
        <Wall key={index} box={box} color={GALLERY.wall} />
      ))}
      <Block box={layout.floor} y0={WALL_H} y1={WALL_H + 0.05} color={GALLERY.ceiling} roughness={0.9} />
      <pointLight
        position={[layout.light.x, 3.4, layout.light.z]}
        color={GALLERY.light}
        intensity={5}
        distance={16}
        decay={2}
      />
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
      <Block box={station.box} y1={2} color={GALLERY.frame} roughness={0.6} />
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
