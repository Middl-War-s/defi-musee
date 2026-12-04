"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { museumLayout } from "./layout";
import { Portal } from "./Portal";
import { Room } from "./Room";
import { roomTheme } from "./roomTheme";
import { useTour } from "./tour";

type Props = {
  /** Vrai une fois le hall affiché : les salles se chargent alors, en arrière-plan. */
  ready: boolean;
  isDiscovered: (id: string) => boolean;
  revivingId: string | null;
  onOpenExhibition: (id: string) => void;
  onOpenQuiz: (roomId: string) => void;
  onOpenGuide: (roomId: string) => void;
};

const DOOR_PREFIX = "door:";
/** Délai entre deux salles préchargées : le hall reste fluide pendant le chargement. */
const PRELOAD_STEP_MS = 400;
/** Les salles attendent les premières images du hall : elles ne se chargent pas pendant son premier rendu. */
const PRELOAD_DELAY_MS = 1500;
/** Une salle visitée puis quittée est déchargée après ce délai (images, géométries). */
const LEAVE_MS = 20000;

const rooms = museumLayout.rooms;

/**
 * Les salles. Au départ, seul le hall est chargé. Ensuite :
 * - les salles se chargent une à une, en arrière-plan ;
 * - une salle se charge tout de suite si le visiteur entre dedans ou vise sa porte ;
 * - une salle visitée puis quittée est déchargée après LEAVE_MS.
 * Les portes et les lumières restent montées : la navigation et le nombre de lumières ne changent pas.
 */
export function Rooms({ ready, isDiscovered, revivingId, onOpenExhibition, onOpenQuiz, onOpenGuide }: Props) {
  const [mounted, setMounted] = useState<Set<string>>(() => new Set());
  const spaceId = useTour((state) => state.spaceId);
  const focusId = useTour((state) => state.focus?.id ?? null);
  const focusRoom = focusId?.startsWith(DOOR_PREFIX) ? focusId.slice(DOOR_PREFIX.length) : null;
  const visited = useRef(new Set<string>());
  const leaveTimers = useRef(new Map<string, number>());

  const mount = useCallback((id: string) => {
    setMounted((current) => (current.has(id) ? current : new Set(current).add(id)));
  }, []);

  const unmount = useCallback((id: string) => {
    setMounted((current) => {
      if (!current.has(id)) return current;
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  }, []);

  // Hall affiché : les salles se chargent une à une, en arrière-plan.
  useEffect(() => {
    if (!ready) return;
    let next = 0;
    let timer = 0;
    const step = () => {
      if (next >= rooms.length) return;
      mount(rooms[next++].room.id);
      timer = window.setTimeout(step, PRELOAD_STEP_MS);
    };
    timer = window.setTimeout(step, PRELOAD_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [ready, mount]);

  // Le visiteur est dans une salle, ou vise sa porte : elle se charge tout de suite.
  useEffect(() => {
    const inRoom = rooms.some((layout) => layout.room.id === spaceId);
    if (inRoom) visited.current.add(spaceId);
    const timer = window.setTimeout(() => {
      if (inRoom) mount(spaceId);
      if (focusRoom) mount(focusRoom);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [spaceId, focusRoom, mount]);

  // Une salle visitée puis quittée est déchargée après un délai, sauf si on y revient.
  useEffect(() => {
    const timers = leaveTimers.current;
    for (const { room } of rooms) {
      const id = room.id;
      const keep = id === spaceId || id === focusRoom || !visited.current.has(id) || !mounted.has(id);
      const pending = timers.get(id);
      if (keep) {
        if (pending !== undefined) {
          window.clearTimeout(pending);
          timers.delete(id);
        }
      } else if (pending === undefined) {
        timers.set(
          id,
          window.setTimeout(() => {
            timers.delete(id);
            unmount(id);
          }, LEAVE_MS),
        );
      }
    }
  }, [spaceId, focusRoom, mounted, unmount]);

  useEffect(() => {
    const timers = leaveTimers.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return (
    <>
      {rooms.map((layout) => (
        <group key={layout.room.id}>
          {/* Lampe d'ambiance du thème et porte toujours montées : le nombre de lumières ne change pas, pas de recompilation. */}
          <RoomLamp layout={layout} />
          <Portal door={layout.door} />
          <Suspense fallback={null}>
            {mounted.has(layout.room.id) && (
              <Room
                layout={layout}
                isDiscovered={isDiscovered}
                revivingId={revivingId}
                onOpenExhibition={onOpenExhibition}
                onOpenQuiz={onOpenQuiz}
                onOpenGuide={onOpenGuide}
              />
            )}
          </Suspense>
        </group>
      ))}
    </>
  );
}

/** Lampe d'ambiance d'une salle, aux couleurs de son thème (roomTheme.ts). */
function RoomLamp({ layout }: { layout: (typeof rooms)[number] }) {
  const { lighting } = roomTheme(layout.room);
  return (
    <pointLight
      position={[layout.light.x, lighting.height, layout.light.z]}
      color={lighting.color}
      intensity={lighting.intensity}
      distance={lighting.distance}
      decay={2}
    />
  );
}
