"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { Room as RoomData } from "@/src/types";
import { faceYaw, type ConsoleSlot, type RoomLayout } from "./layout";
import { Block, Wall } from "./Block";
import { Exhibit } from "./Exhibit";
import { FocusFrame } from "./FocusFrame";
import { Halo } from "./Halo";
import { Plaque } from "./Plaque";
import { Portal } from "./Portal";
import { registerTarget } from "./runtime";
import { palette } from "./theme";

type Props = {
  layout: RoomLayout;
  isDiscovered: (id: string) => boolean;
  revivingId: string | null;
  onOpenExhibition: (id: string) => void;
  onOpenQuiz: (roomId: string) => void;
};

/** Une salle : sol, murs, expositions, borne de quiz et porte. */
export function Room({ layout, isDiscovered, revivingId, onOpenExhibition, onOpenQuiz }: Props) {
  const { room } = layout;
  const surface = palette().surface;

  return (
    <group>
      <Block box={layout.floor} y1={0.02} color={surface} roughness={0.95} />
      <Block
        box={layout.strip}
        y0={0.02}
        y1={0.035}
        color={room.color}
        emissive={room.color}
        emissiveIntensity={0.35}
      />
      {layout.walls.map((box, index) => (
        <Wall key={index} box={box} color={surface} trim={room.color} />
      ))}
      <pointLight
        position={[layout.light.x, 2.9, layout.light.z]}
        color={room.color}
        intensity={7}
        distance={18}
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
      <Portal door={layout.door} />
    </group>
  );
}

/** Borne de quiz, au fond de la salle. Cliquable comme une exposition. */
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
  const surface = palette().surface;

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
      <Block box={station.box} y1={2} color={surface} roughness={0.6} emissive={palette().accent2} emissiveIntensity={0.12} />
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
