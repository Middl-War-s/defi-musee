"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, SyntheticEvent } from "react";
import { getHelp } from "@/src/data";
import Icon from "@/src/features/ui/Icon";
import { useAnimatedClose } from "@/src/features/ui/useAnimatedClose";
import "@/src/features/ui/effects.css";

const help = getHelp();

/** Bouton « ? » fixe en bas à droite, qui ouvre le tutoriel en 4 étapes. */
export default function HelpButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="Aide"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="fixed right-4 bottom-4 z-50 flex size-12 items-center justify-center rounded-full border border-text/15 bg-surface/95 font-display text-xl font-bold text-accent transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span aria-hidden="true">?</span>
      </button>
      {open && <HelpTutorial onClose={() => setOpen(false)} />}
    </>
  );
}

const ghostButton =
  "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-base text-muted transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const primaryButton =
  "inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 text-base font-semibold text-bg transition-colors hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const secondaryButton =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-accent px-5 text-base text-accent transition-colors hover:bg-accent hover:text-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function HelpTutorial({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const textId = useId();
  const { closing, requestClose } = useAnimatedClose(onClose);

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "back">("next");
  const steps = help.steps;
  const step = steps[index];
  const isFirst = index === 0;
  const isLast = index === steps.length - 1;

  // Ouverture en modal + retour du focus au bouton « ? » à la fermeture.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    nextRef.current?.focus(); // le focus part sur « Suivant »
    return () => {
      if (dialog.open) dialog.close();
      previouslyFocused?.focus?.();
    };
  }, []);

  // À chaque changement d'étape, le focus va sur le titre (annoncé par les
  // lecteurs d'écran). Pas à l'ouverture : le focus reste sur « Suivant ».
  const shownIndex = useRef(index);
  useEffect(() => {
    if (shownIndex.current === index) return;
    shownIndex.current = index;
    headingRef.current?.focus();
  }, [index]);

  function goTo(target: number) {
    if (target < 0 || target >= steps.length || target === index) return;
    setDirection(target > index ? "next" : "back");
    setIndex(target);
  }

  // Échap : animation de sortie, puis fermeture.
  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    requestClose();
  }

  // Clic sur le fond assombri (en dehors du contenu).
  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) requestClose();
  }

  // Flèches gauche / droite pour changer d'étape (hors champs de saisie).
  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowRight") goTo(index + 1);
    if (event.key === "ArrowLeft") goTo(index - 1);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={textId}
      onCancel={handleCancel}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`fx-modal m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-text/15 bg-surface/90 p-0 text-text backdrop:bg-bg/80 ${closing ? "fx-closing" : ""}`}
    >
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        {/* En-tête : position dans le tutoriel + « Passer ». */}
        <header className="flex items-center justify-between gap-4">
          <p className="font-display text-base tracking-widest text-muted uppercase">
            Étape {index + 1} sur {steps.length}
          </p>
          <button type="button" onClick={requestClose} className={ghostButton}>
            Passer<span className="sr-only"> le tutoriel</span>
          </button>
        </header>

        {/* Contenu de l'étape (rejoue l'animation à chaque changement). */}
        <div
          key={step.id}
          className={`flex flex-col gap-5 ${direction === "next" ? "fx-step" : "fx-step-back"}`}
        >
          <StepIllustration id={step.id} />
          <h2
            ref={headingRef}
            id={titleId}
            tabIndex={-1}
            className="text-3xl leading-tight font-bold focus:outline-none"
          >
            {step.title}
          </h2>
          {step.keys && (
            <p className="flex flex-wrap gap-2">
              <span className="sr-only">Touches :</span>
              {step.keys.map((key) => (
                <kbd
                  key={key}
                  className="flex size-10 items-center justify-center rounded-lg border border-text/25 bg-bg/85 font-sans text-base shadow-[inset_0_-2px_0] shadow-text/15"
                >
                  {key}
                </kbd>
              ))}
            </p>
          )}
          <p id={textId} className="text-base leading-relaxed text-text/90">
            {step.text}
          </p>
        </div>

        {/* Indicateur de progression : un point par étape. */}
        <ol className="flex items-center justify-center gap-1" aria-label="Étapes du tutoriel">
          {steps.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Étape ${i + 1} : ${s.title}`}
                aria-current={i === index ? "step" : undefined}
                className="flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-accent"
              >
                <span
                  aria-hidden="true"
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    i === index ? "w-8 bg-accent" : i < index ? "w-2 bg-accent/50" : "w-2 bg-text/25"
                  }`}
                />
              </button>
            </li>
          ))}
        </ol>

        {/* Navigation. */}
        <div className="flex items-center justify-between gap-3">
          {isFirst ? (
            <span />
          ) : (
            <button type="button" onClick={() => goTo(index - 1)} className={ghostButton}>
              <Icon name="arrow-left" className="size-4" /> Précédent
            </button>
          )}
          {isLast ? (
            <button type="button" onClick={requestClose} className={primaryButton}>
              Commencer la visite
            </button>
          ) : (
            <button type="button" onClick={() => goTo(index + 1)} ref={nextRef} className={primaryButton}>
              Suivant <Icon name="arrow-right" className="size-4" />
            </button>
          )}
        </div>

        {/* Toujours accessible : la version sans 3D. */}
        <div className="flex flex-col gap-3 border-t border-text/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-base text-muted">{help.noThreeD.text}</p>
          <Link href={help.noThreeD.href} onClick={onClose} className={`shrink-0 ${secondaryButton}`}>
            {help.noThreeD.label}
          </Link>
        </div>
      </div>
    </dialog>
  );
}

/** Petite illustration de chaque étape (traits, couleurs du thème). */
function StepIllustration({ id }: { id: string }) {
  const common = {
    viewBox: "0 0 64 64",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "size-12",
  };

  let icon;
  if (id === "bienvenue") {
    icon = (
      <svg {...common}>
        <circle cx="32" cy="32" r="22" />
        <path d="m40 24-5 11-11 5 5-11Z" />
        <path d="M32 6v4M32 54v4M6 32h4M54 32h4" />
      </svg>
    );
  } else if (id === "exposition") {
    icon = (
      <svg {...common}>
        <rect x="10" y="12" width="44" height="34" rx="3" />
        <path d="m14 42 12-13 9 9 6-6 9 10" />
        <circle cx="42" cy="22" r="4" />
        <path d="M24 54h16" />
      </svg>
    );
  } else if (id === "passeport") {
    icon = (
      <svg {...common}>
        <rect x="14" y="8" width="36" height="48" rx="4" />
        <circle cx="32" cy="28" r="8" />
        <path d="M22 44h20M26 50h12" />
      </svg>
    );
  } else {
    icon = (
      <svg {...common}>
        <path d="M10 14a6 6 0 0 1 6-6h32a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H28l-10 10V44h-2a6 6 0 0 1-6-6Z" />
        <path d="M27 21a5 5 0 1 1 7 4.6c-1.3.6-2 1.6-2 3V30M32 36v.5" />
      </svg>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex size-20 items-center justify-center rounded-2xl border border-accent2/40 bg-accent2/15 text-accent2 shadow-[0_0_32px_-6px] shadow-accent2/60"
    >
      {icon}
    </div>
  );
}
