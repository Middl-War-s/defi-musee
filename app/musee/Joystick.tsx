"use client";

import { useEffect, useRef, useState } from "react";
import { input } from "@/src/three/museum/input";

const RADIUS = 48; // course du bouton, en pixels
const DEAD_ZONE = 0.12;

/** Garde le doigt sur l'élément même s'il en sort (sans erreur si le pointeur a disparu). */
export function capture(element: Element, pointerId: number): void {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // Pointeur déjà relâché : rien à capturer.
  }
}

/**
 * Joystick tactile, en bas à gauche : vers le haut pour avancer, vers le bas
 * pour reculer, sur les côtés pour un pas de côté. Le reste de l'écran sert à
 * regarder autour (glisser) et à toucher les œuvres.
 */
export default function Joystick() {
  const base = useRef<HTMLDivElement>(null);
  const pointer = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  useEffect(() => () => input.setJoystick(0, 0), []);

  function update(clientX: number, clientY: number) {
    const rect = base.current?.getBoundingClientRect();
    if (!rect) return;
    let dx = clientX - (rect.left + rect.width / 2);
    let dy = clientY - (rect.top + rect.height / 2);
    const length = Math.hypot(dx, dy);
    if (length > RADIUS) {
      dx = (dx / length) * RADIUS;
      dy = (dy / length) * RADIUS;
    }
    setKnob({ x: dx, y: dy });
    const x = dx / RADIUS;
    const y = -dy / RADIUS;
    input.setJoystick(Math.abs(x) < DEAD_ZONE ? 0 : x, Math.abs(y) < DEAD_ZONE ? 0 : y);
  }

  function release() {
    pointer.current = null;
    setKnob({ x: 0, y: 0 });
    input.setJoystick(0, 0);
  }

  return (
    <div
      ref={base}
      role="presentation"
      className="pointer-events-auto absolute bottom-24 left-6 size-32 touch-none rounded-full border-2 border-text/25 bg-surface/60 select-none"
      onPointerDown={(event) => {
        if (pointer.current !== null) return;
        pointer.current = event.pointerId;
        capture(event.currentTarget, event.pointerId);
        update(event.clientX, event.clientY);
      }}
      onPointerMove={(event) => {
        if (event.pointerId === pointer.current) update(event.clientX, event.clientY);
      }}
      onPointerUp={(event) => {
        if (event.pointerId === pointer.current) release();
      }}
      onPointerCancel={(event) => {
        if (event.pointerId === pointer.current) release();
      }}
    >
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 size-14 rounded-full border-2 border-accent bg-accent/30"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}
