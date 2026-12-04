"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Canvas, useStore } from "@react-three/fiber";
import { Environment, PerformanceMonitor, Stars, useProgress } from "@react-three/drei";
import * as THREE from "three";
import { EYE_HEIGHT } from "./layout";
import { GuideVoice } from "./GuideVoice";
import { Hall } from "./Hall";
import { Navigator } from "./Navigator";
import { Rooms } from "./Rooms";
import { SceneStart } from "./SceneStart";
import { Waypoints } from "./Waypoints";
import { MuseumRuntimeContext, type MuseumRuntime } from "./runtime";
import { usePointerCoarse } from "./support";
import { palette } from "./theme";

type Props = {
  isDiscovered: (id: string) => boolean;
  revivingId: string | null;
  onOpenExhibition: (id: string) => void;
  onOpenQuiz: (roomId: string) => void;
  onOpenGuide: (roomId: string) => void;
  onWebGLLost: () => void;
};

const RENDER_OPTIONS = {
  powerPreference: "high-performance",
  toneMapping: THREE.ACESFilmicToneMapping,
  toneMappingExposure: 1,
} as const;

/** Signale la fin du premier rendu, une fois les textures chargées (Suspense résolu). */
function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return null;
}

/** Délai entre le premier rendu et l'allumage des ombres (appareils qui le permettent). */
const SHADOW_DELAY_MS = 1500;

/**
 * Ombres : les programmes de shaders avec ombres sont compilés tout de suite, pendant l'écran de démarrage.
 * Les ombres s'allument ensuite après SHADOW_DELAY_MS : rien n'est recompilé en cours de visite.
 */
function Shadows({ enabled }: { enabled: boolean }) {
  const store = useStore();

  useEffect(() => {
    const { gl, scene, camera } = store.getState();
    gl.shadowMap.type = THREE.PCFShadowMap;
    if (!enabled) return;
    // Décor fixe : l'ombre est recalculée une fois à l'allumage, puis non à chaque image.
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.enabled = true;
    gl.compile(scene, camera);
    gl.shadowMap.enabled = false;
    const timer = window.setTimeout(() => {
      gl.shadowMap.enabled = true;
      gl.shadowMap.needsUpdate = true;
    }, SHADOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [enabled, store]);

  return null;
}

/**
 * La scène 3D du musée : éclairage, ciel étoilé, hall, salles et visiteur.
 * Chargée côté client uniquement (voir MuseumExperience).
 */
export default function MuseumCanvas({
  isDiscovered,
  revivingId,
  onOpenExhibition,
  onOpenQuiz,
  onOpenGuide,
  onWebGLLost,
}: Props) {
  const coarse = usePointerCoarse();
  // Résolution : 1 au départ, puis le maximum si le rendu tient la cadence (voir PerformanceMonitor).
  const [sharp, setSharp] = useState(false);
  const { progress } = useProgress();
  // Affichage monotone : la barre ne revient pas en arrière entre deux lots, et ne montre 100 % qu'à l'ouverture.
  const [peak, setPeak] = useState(0);
  const current = Math.min(99, Math.round(progress));
  if (current > peak) setPeak(current); // mis à jour pendant le rendu, sans effet
  const shownProgress = Math.max(peak, current);
  const [fontsReady, setFontsReady] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const markReady = useCallback(() => setSceneReady(true), []);

  // Préférence « réduire les animations » : suivie en direct, si le système la change pendant la visite.
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const runtime = useMemo<MuseumRuntime>(() => ({ reduceMotion }), [reduceMotion]);

  // Les textures des plaques sont dessinées sur canvas : on attend les polices.
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => {
      if (alive) setFontsReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const colors = palette();

  return (
    <div role="region" aria-label="Visite 3D du musée" className="absolute inset-0">
      {fontsReady && (
        <Canvas
          dpr={sharp ? (coarse ? 1.25 : 1.5) : 1}
          gl={{ ...RENDER_OPTIONS, antialias: !coarse }}
          camera={{ fov: 68, near: 0.05, far: 120, position: [0, EYE_HEIGHT, 5] }}
          onCreated={({ gl }) => {
            gl.domElement.style.touchAction = "none";
            gl.domElement.addEventListener("webglcontextlost", (event: Event) => {
              event.preventDefault();
              onWebGLLost();
            });
          }}
        >
          <MuseumRuntimeContext.Provider value={runtime}>
            <color attach="background" args={[colors.bg]} />
            <fog attach="fog" args={[colors.bg, 22, 62]} />
            <ambientLight intensity={0.3} />
            <hemisphereLight args={[colors.muted, colors.bg, 0.5]} />
            <Stars
              radius={80}
              depth={40}
              count={1200}
              factor={3}
              saturation={0}
              fade
              speed={runtime.reduceMotion ? 0 : 0.4}
            />
            <Suspense fallback={null}>
              {/* Carte d'environnement (HDRI d'un musée, CC0) : elle éclaire les matières par réflexion. */}
              <Environment files="/textures/hall/interieur-musee.hdr" background={false} environmentIntensity={0.4} />
              <Hall />
              <Rooms
                ready={sceneReady}
                isDiscovered={isDiscovered}
                revivingId={revivingId}
                onOpenExhibition={onOpenExhibition}
                onOpenQuiz={onOpenQuiz}
                onOpenGuide={onOpenGuide}
              />
              <Waypoints />
              <Shadows enabled={!coarse} />
              <Ready onReady={markReady} />
            </Suspense>
            <PerformanceMonitor factor={0} onChange={({ factor }) => setSharp(factor >= 0.5)} />
            <Navigator />
            <GuideVoice />
          </MuseumRuntimeContext.Provider>
        </Canvas>
      )}
      {!sceneReady && <SceneStart progress={shownProgress} />}
    </div>
  );
}
