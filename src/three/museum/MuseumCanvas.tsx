"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, PerformanceMonitor, Stars, useProgress } from "@react-three/drei";
import * as THREE from "three";
import { EYE_HEIGHT, museumLayout } from "./layout";
import { GuideVoice } from "./GuideVoice";
import { Hall } from "./Hall";
import { MuseumLighting } from "./Lighting";
import { Navigator } from "./Navigator";
import { Room } from "./Room";
import { MuseumRuntimeContext, type MuseumRuntime } from "./runtime";
import { SurfacesProvider } from "./surfaces";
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
  // Tone mapping filmique : les zones très éclairées gardent leurs nuances.
  toneMapping: THREE.ACESFilmicToneMapping,
  toneMappingExposure: 1,
  outputColorSpace: THREE.SRGBColorSpace,
} as const;

/** Spots du pool d'éclairage, et ceux qui portent une ombre (voir Lighting.tsx). */
const SPOTS = { desktop: { spots: 10, shadows: 5 }, touch: { spots: 6, shadows: 2 } };

/** Signale la fin du premier rendu, une fois les textures chargées (Suspense résolu). */
function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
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
  const { progress } = useProgress();
  // Affichage monotone : la barre ne revient pas en arrière entre deux lots, et ne montre 100 % qu'à l'ouverture.
  const [peak, setPeak] = useState(0);
  const current = Math.min(99, Math.round(progress));
  if (current > peak) setPeak(current); // mis à jour pendant le rendu, sans effet
  const shownProgress = Math.max(peak, current);
  const [fontsReady, setFontsReady] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  // Qualité réduite : sur écran tactile d'emblée, ou dès que les images par
  // seconde chutent (PC modeste). On baisse alors la résolution, le nombre de
  // spots et d'ombres, une seule fois (pas d'aller-retour).
  const [lowQuality, setLowQuality] = useState(false);
  const reduced = coarse || lowQuality;
  const lowerQuality = useCallback(() => setLowQuality(true), []);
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
          dpr={lowQuality ? 1 : coarse ? [1, 1.25] : [1, 1.5]}
          gl={{ ...RENDER_OPTIONS, antialias: !coarse }}
          camera={{ fov: 68, near: 0.05, far: 120, position: [0, EYE_HEIGHT, 5] }}
          shadows="percentage"
          performance={{ min: 0.6 }}
          onCreated={({ gl }) => {
            // La scène ne bouge pas : les ombres sont recalculées à la demande.
            gl.shadowMap.autoUpdate = false;
            gl.shadowMap.needsUpdate = true;
            gl.domElement.style.touchAction = "none";
            gl.domElement.addEventListener("webglcontextlost", (event: Event) => {
              event.preventDefault();
              onWebGLLost();
            });
          }}
        >
          <MuseumRuntimeContext.Provider value={runtime}>
            <color attach="background" args={[colors.bg]} />
            <fog attach="fog" args={[colors.bg, 14, 48]} />
            <PerformanceMonitor onDecline={lowerQuality} />
            {/* La clé recrée proprement le pool de spots quand la qualité baisse. */}
            <MuseumLighting key={reduced ? "low" : "high"} {...(reduced ? SPOTS.touch : SPOTS.desktop)} />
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
              <SurfacesProvider>
                <Hall />
                {museumLayout.rooms.map((layout) => (
                  <Room
                    key={layout.room.id}
                    layout={layout}
                    isDiscovered={isDiscovered}
                    revivingId={revivingId}
                    onOpenExhibition={onOpenExhibition}
                    onOpenQuiz={onOpenQuiz}
                    onOpenGuide={onOpenGuide}
                  />
                ))}
              </SurfacesProvider>
              <Ready onReady={markReady} />
            </Suspense>
            <Navigator />
            <GuideVoice />
          </MuseumRuntimeContext.Provider>
        </Canvas>
      )}
      {!sceneReady && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-bg"
        >
          <p className="font-display text-lg text-muted">Chargement du musée…</p>
          <div
            role="progressbar"
            aria-label="Chargement du musée"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={shownProgress}
            className="h-1 w-56 overflow-hidden rounded-full bg-surface"
          >
            <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${shownProgress}%` }} />
          </div>
          <p aria-hidden="true" className="font-display text-sm text-muted tabular-nums">
            {shownProgress} %
          </p>
        </div>
      )}
    </div>
  );
}
