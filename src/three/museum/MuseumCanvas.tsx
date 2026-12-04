"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Canvas, useFrame, useStore } from "@react-three/fiber";
import { Environment, PerformanceMonitor, Stars, useProgress } from "@react-three/drei";
import * as THREE from "three";
import { EYE_HEIGHT } from "./layout";
import { GuideVoice } from "./GuideVoice";
import { Hall } from "./Hall";
import { MuseumLighting } from "./Lighting";
import { Navigator } from "./Navigator";
import { Rooms } from "./Rooms";
import { SceneStart } from "./SceneStart";
import { MuseumRuntimeContext, type MuseumRuntime } from "./runtime";
import { usePointerCoarse } from "./support";
import { palette } from "./theme";
import { home } from "@/src/data/home";
import { useViewMode } from "@/src/stores/viewMode";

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
const SPOTS = {
  desktop: { spots: 10, shadows: 5 },
  touch: { spots: 6, shadows: 2 },
  // Profil léger : moins de spots, aucune ombre.
  light: { spots: 6, shadows: 0 },
};

/**
 * Appareil modeste, repéré avant le premier rendu : peu de cœurs ou peu de
 * mémoire. Le profil léger s'applique alors d'emblée.
 */
function isWeakDevice(): boolean {
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return cores <= 4 || memory <= 4;
}

/** Sous ce nombre d'images par seconde, on propose la version simple. */
const SLOW_FPS = 30;
/** Durée d'une fenêtre de mesure. */
const FPS_WINDOW_S = 3;
/** Fenêtres lentes d'affilée avant de proposer la version simple. */
const SLOW_WINDOWS = 2;

/**
 * Mesure les images par seconde une fois le hall affiché. Deux fenêtres de 3 s
 * sous 30 images par seconde : la visite est trop lente sur cet appareil.
 * Un onglet caché (images suspendues par le navigateur) remet la mesure à zéro.
 */
function SlowWatch({ active, onSlow }: { active: boolean; onSlow: () => void }) {
  const state = useRef({ frames: 0, time: 0, slow: 0, done: false });
  useFrame((_, delta) => {
    const s = state.current;
    if (!active || s.done) return;
    if (document.hidden) {
      s.frames = 0;
      s.time = 0;
      return;
    }
    s.frames += 1;
    s.time += delta;
    if (s.time < FPS_WINDOW_S) return;
    const fps = s.frames / s.time;
    s.frames = 0;
    s.time = 0;
    s.slow = fps < SLOW_FPS ? s.slow + 1 : 0;
    if (s.slow >= SLOW_WINDOWS) {
      s.done = true;
      onSlow();
    }
  });
  return null;
}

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
  // Qualité réduite : sur écran tactile d'emblée, ou dès que les images par
  // seconde chutent (PC modeste). On baisse alors la résolution, le nombre de
  // spots et d'ombres, une seule fois (pas d'aller-retour).
  const [lowQuality, setLowQuality] = useState(false);
  const reduced = coarse || lowQuality;
  const lowerQuality = useCallback(() => setLowQuality(true), []);
  // Profil léger : appareil modeste, ou rendu qui ne tient pas la cadence.
  // Résolution 1, ni ombres ni reflets (carte d'environnement), moins de spots.
  const [weak] = useState(isWeakDevice);
  const light = weak || lowQuality;
  // Moins de 30 images par seconde : on propose la version simple (une fois).
  const [slow, setSlow] = useState(false);
  const [slowDismissed, setSlowDismissed] = useState(false);
  const setMode = useViewMode((state) => state.setMode);
  const markSlow = useCallback(() => {
    setLowQuality(true);
    setSlow(true);
  }, []);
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
          dpr={light ? 1 : sharp ? (coarse ? 1.25 : 1.5) : 1}
          gl={{ ...RENDER_OPTIONS, antialias: !coarse }}
          camera={{ fov: 68, near: 0.05, far: 120, position: [0, EYE_HEIGHT, 5] }}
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
            {/* Un seul moniteur : la résolution monte si le rendu tient la cadence, la qualité baisse sinon. */}
            <PerformanceMonitor
              factor={0}
              onChange={({ factor }) => setSharp(factor >= 0.5)}
              onDecline={lowerQuality}
            />
            {/* La clé recrée proprement le pool de spots quand la qualité baisse. */}
            <MuseumLighting
              key={light ? "light" : reduced ? "low" : "high"}
              {...(light ? SPOTS.light : reduced ? SPOTS.touch : SPOTS.desktop)}
            />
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
              {/* Carte d'environnement (HDRI d'un musée, CC0) : elle éclaire les matières par réflexion. Absente en profil léger. */}
              {!light && (
                <Environment files="/textures/hall/interieur-musee.hdr" background={false} environmentIntensity={0.4} />
              )}
              <Hall />
              <Rooms
                ready={sceneReady}
                isDiscovered={isDiscovered}
                revivingId={revivingId}
                onOpenExhibition={onOpenExhibition}
                onOpenQuiz={onOpenQuiz}
                onOpenGuide={onOpenGuide}
              />
              <Shadows enabled={!coarse && !light} />
              <Ready onReady={markReady} />
            </Suspense>
            <SlowWatch active={sceneReady} onSlow={markSlow} />
            <Navigator />
            <GuideVoice />
          </MuseumRuntimeContext.Provider>
        </Canvas>
      )}
      {!sceneReady && <SceneStart progress={shownProgress} />}
      {slow && !slowDismissed && (
        <div
          role="status"
          className="pointer-events-auto absolute inset-x-0 top-1/2 z-40 mx-auto flex w-[min(90vw,26rem)] -translate-y-1/2 flex-col items-center gap-3 rounded-2xl border border-text/15 bg-surface/95 p-4 text-center"
        >
          <p className="text-base text-text">La visite 3D est lente sur cet appareil.</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              href={home.noThreeD.href}
              onClick={() => setMode("simple")}
              className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-semibold text-bg hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Passer à la version simple
            </Link>
            <button
              type="button"
              onClick={() => setSlowDismissed(true)}
              className="min-h-11 rounded-full border border-text/15 px-5 text-text hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Rester en 3D
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
