"use client";

import { useEffect, useRef } from "react";
import type { Group } from "three";
import { registerTarget } from "./runtime";
import { palette } from "./theme";
import { tour, useTour } from "./tour";
import { spaceOf, type Stop } from "./views";

/**
 * Points au sol : un par point de vue de l'espace courant, sauf celui où l'on
 * se tient. Un clic dessus fait glisser la caméra jusqu'à lui.
 */
export function Waypoints() {
  const spaceId = useTour((state) => state.spaceId);
  const stopId = useTour((state) => state.stopId);
  const space = spaceOf(spaceId);
  if (!space) return null;

  return (
    <group>
      {space.stops
        .filter((stop) => stop.id !== stopId)
        .map((stop) => (
          <Waypoint key={stop.id} stop={stop} />
        ))}
    </group>
  );
}

function Waypoint({ stop }: { stop: Stop }) {
  const group = useRef<Group>(null);
  const accent = palette().accent;

  useEffect(
    () =>
      registerTarget(group.current, {
        id: `point:${stop.id}`,
        label: stop.label,
        kind: "point",
        stopId: stop.id,
        activate: () => tour.goToStop(stop.id),
      }),
    [stop],
  );

  return (
    <group ref={group} position={[stop.eye.x, 0, stop.eye.z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.26, 0.32, 40]} />
        <meshBasicMaterial color={accent} transparent opacity={0.8} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <circleGeometry args={[0.26, 32]} />
        <meshBasicMaterial color={accent} transparent opacity={0.12} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}
