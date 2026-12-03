"use client";

// Guide vocal : synthèse vocale du navigateur (window.speechSynthesis) +
// sous-titres dans useGuideStore. À appeler uniquement après une action du
// visiteur (clic sur une porte, sur une fiche…), jamais au chargement.

import { useGuideStore } from "@/src/stores/guide";

/** Durée d'affichage des sous-titres quand le guide ne parle pas (muet). */
function readingTime(text: string): number {
  return Math.max(3000, text.length * 65);
}

// Chaque appel à speak() reçoit un numéro : une fin de lecture qui arrive
// après un nouveau speak() ne doit pas effacer le nouveau sous-titre.
let current = 0;
// Numéro de la lecture dont la voix joue encore (0 = aucune). Une voix coupée
// par « muet » peut encore envoyer `end` : on l'ignore alors.
let voiced = 0;
let timer: ReturnType<typeof setTimeout> | null = null;

function synth(): SpeechSynthesis | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  return window.speechSynthesis;
}

function clearTimer() {
  if (timer !== null) {
    clearTimeout(timer);
    timer = null;
  }
}

/** Efface le sous-titre de la lecture `id` si c'est toujours la lecture en cours. */
function finish(id: number) {
  if (id !== current) return;
  clearTimer();
  useGuideStore.getState().setSubtitle(null);
}

/** Garde le sous-titre affiché le temps de le lire, puis l'efface. */
function showSilently(id: number, text: string) {
  clearTimer();
  timer = setTimeout(() => finish(id), readingTime(text));
}

/** Voix française si le navigateur en a une, sinon `undefined` (voix par défaut). */
function frenchVoice(speech: SpeechSynthesis): SpeechSynthesisVoice | undefined {
  const voices = speech.getVoices();
  return (
    voices.find((voice) => voice.lang.toLowerCase() === "fr-fr") ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("fr"))
  );
}

/**
 * Fait parler le guide. Le sous-titre s'affiche toujours ; la voix n'est
 * jouée que si le son n'est pas coupé et que le navigateur sait parler.
 */
export function speak(text: string): void {
  if (typeof window === "undefined") return;
  const id = ++current;
  voiced = 0;
  const speech = synth();

  try {
    speech?.cancel();
  } catch {
    // Rien à faire : on continue avec les sous-titres.
  }
  clearTimer();

  const { muted, setSubtitle } = useGuideStore.getState();
  setSubtitle(text);

  if (muted || !speech || typeof SpeechSynthesisUtterance === "undefined") {
    showSilently(id, text);
    return;
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "fr-FR";
    const voice = frenchVoice(speech);
    if (voice) utterance.voice = voice;
    utterance.onend = () => {
      if (voiced === id) finish(id);
    };
    // Voix en erreur : on garde le texte à l'écran le temps de le lire.
    utterance.onerror = () => {
      if (voiced === id) showSilently(id, text);
    };
    voiced = id;
    speech.speak(utterance);
  } catch {
    showSilently(id, text);
  }
}

/** Arrête le guide : coupe la voix et efface le sous-titre. */
export function stop(): void {
  if (typeof window === "undefined") return;
  current++;
  voiced = 0;
  clearTimer();
  try {
    synth()?.cancel();
  } catch {
    // Pas de synthèse vocale : rien à couper.
  }
  useGuideStore.getState().setSubtitle(null);
}

// Quand le visiteur coupe le son pendant une lecture : la voix s'arrête,
// le sous-titre reste le temps d'être lu.
if (typeof window !== "undefined") {
  useGuideStore.subscribe((state, previous) => {
    if (!state.muted || previous.muted) return;
    const id = current;
    const text = state.subtitle;
    if (!text) return;
    voiced = 0;
    try {
      synth()?.cancel();
    } catch {
      // Ignoré.
    }
    showSilently(id, text);
  });
}
