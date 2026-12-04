"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import ExhibitionPanel from "@/src/features/exhibitions/ExhibitionPanel";
import HelpButton from "@/src/features/help/HelpButton";
import PassportBadge from "@/src/features/passport/PassportBadge";
import RoomQuiz from "@/src/features/quiz/RoomQuiz";
import { useDiscovery } from "@/src/features/rooms/useDiscovery";
import { home } from "@/src/data/home";
import { useEffectiveViewMode } from "@/src/features/viewmode/useCapabilities";
import { useViewMode, useViewNotice } from "@/src/stores/viewMode";
import { speakExhibitionOnce } from "@/src/three/museum/GuideVoice";
import { startGuidedTour } from "@/src/three/museum/guidedTour";
import { tour } from "@/src/three/museum/tour";
import GuideMenu from "./GuideMenu";
import MuseumHud from "./MuseumHud";
import MuseumMenu from "./MuseumMenu";

const NOTICE_NO_WEBGL =
  "La visite 3D n'est pas disponible sur cet appareil. Toutes les expositions sont ici, dans la version sans 3D.";
const NOTICE_SIMPLE =
  "Vous êtes en mode simple, sans 3D. Pour la visite 3D, choisissez « 3D » en haut à droite.";
const NOTICE_LOST =
  "La visite 3D s'est interrompue. Vous continuez dans la version sans 3D, votre progression est gardée.";

// La 3D n'existe que dans le navigateur : pas de rendu serveur pour la scène.
const MuseumCanvas = dynamic(() => import("@/src/three/museum/MuseumCanvas"), {
  ssr: false,
  // Affiché le temps que le code de la scène arrive ; ensuite MuseumCanvas
  // prend le relais avec la barre de progression des textures.
  loading: () => (
    <div role="status" className="absolute inset-0 flex items-center justify-center bg-bg">
      <p className="font-display text-lg text-muted">Chargement du musée…</p>
    </div>
  ),
});

/** Sortie de la 3D, vers la version sans 3D. */
const EXIT_3D = { label: "Quitter la 3D", href: home.noThreeD.href };

const navLink =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-text/15 bg-surface/95 px-3 text-sm sm:px-4 sm:text-base text-text transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/**
 * Page de la visite 3D. La scène reste dans src/three ; ici on branche les
 * fenêtres existantes (fiche, quiz, aide, passeport) et l'interface.
 * Sans WebGL, on renvoie vers la version sans 3D.
 */
export default function MuseumExperience() {
  const router = useRouter();
  const discovery = useDiscovery();
  const [exhibitionId, setExhibitionId] = useState<string | null>(null);
  const [quizRoomId, setQuizRoomId] = useState<string | null>(null);
  const [guideRoomId, setGuideRoomId] = useState<string | null>(null);

  // Mode 3D / Simple (src/features/viewmode) : en mode simple ou sans WebGL,
  // on renvoie vers la version sans 3D avec un message clair.
  const { ready, webgl, mode } = useEffectiveViewMode();
  const setMode = useViewMode((state) => state.setMode);
  const setNotice = useViewNotice((state) => state.setNotice);
  const show3D = ready && mode === "3d";

  useEffect(() => {
    if (!ready || mode === "3d") return;
    setNotice(webgl ? NOTICE_SIMPLE : NOTICE_NO_WEBGL);
    router.replace("/liste");
  }, [ready, webgl, mode, router, setNotice]);

  const openExhibition = useCallback((id: string) => {
    // Ouvrir la fiche fait lire le résumé (une seule fois par visite).
    speakExhibitionOnce(id);
    setExhibitionId(id);
  }, []);
  const openQuiz = useCallback((roomId: string) => setQuizRoomId(roomId), []);
  const openGuide = useCallback((roomId: string) => setGuideRoomId(roomId), []);
  const startGuide = useCallback((roomId: string) => {
    setGuideRoomId(null);
    startGuidedTour(roomId);
  }, []);
  const onWebGLLost = useCallback(() => {
    setNotice(NOTICE_LOST);
    router.replace("/liste");
  }, [router, setNotice]);

  function closeExhibition() {
    setExhibitionId(null);
    // Le souvenir reprend ses couleurs seulement à la fermeture de la fiche.
    discovery.onPanelClosed();
  }

  return (
    <>
      <div className="fixed inset-0 overflow-hidden bg-bg">
        {/* La scène ne démarre qu'une fois le mode 3D confirmé. */}
        {show3D && (
          <>
            <MuseumCanvas
              isDiscovered={discovery.isDiscovered}
              revivingId={discovery.revivingId}
              onOpenExhibition={openExhibition}
              onOpenQuiz={openQuiz}
              onOpenGuide={openGuide}
              onWebGLLost={onWebGLLost}
            />
            <MuseumMenu exit={EXIT_3D} onExit={() => setMode("simple")} />
          </>
        )}
      </div>

      <nav aria-label="Navigation de la visite" className="fixed top-4 left-4 z-40 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            tour.home();
            tour.focusScene();
          }}
          aria-label="Retour au hall"
          className={navLink}
        >
          {/* Libellé court sur téléphone, pour ne pas passer sous le sélecteur 3D / Simple. */}
          <span className="sm:hidden">Hall</span>
          <span className="hidden sm:inline">Retour au hall</span>
        </button>
        <Link href={EXIT_3D.href} onClick={() => setMode("simple")} className={navLink}>
          {EXIT_3D.label}
        </Link>
      </nav>

      {/* Après la navigation : Tab sort de la scène d'abord vers « Retour au hall ». */}
      {show3D && <MuseumHud />}

      <PassportBadge />
      <HelpButton />
      <ExhibitionPanel exhibitionId={exhibitionId} onClose={closeExhibition} />
      {quizRoomId && (
        <RoomQuiz key={quizRoomId} roomId={quizRoomId} onClose={() => setQuizRoomId(null)} />
      )}
      <GuideMenu roomId={guideRoomId} onClose={() => setGuideRoomId(null)} onGuide={startGuide} />
    </>
  );
}
