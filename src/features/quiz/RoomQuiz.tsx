"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { SyntheticEvent } from "react";
import { getQuizByRoom, getRoom } from "@/src/data";
import { useAnimatedClose } from "@/src/features/ui/useAnimatedClose";

type Props = { roomId: string; onClose: () => void };

/**
 * Quiz d'une salle, en fenêtre modale. Le parent l'affiche quand il veut
 * l'ouvrir, avec `key={roomId}` pour repartir de zéro si la salle change :
 * `{quizRoomId && <RoomQuiz key={quizRoomId} roomId={quizRoomId} onClose={...} />}`
 */
export default function RoomQuiz({ roomId, onClose }: Props) {
  const room = getRoom(roomId);
  const questions = getQuizByRoom(roomId);

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const { closing, requestClose } = useAnimatedClose(onClose);

  // Ouverture en modal + retour du focus à la fermeture.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      previouslyFocused?.focus?.();
    };
  }, []);

  // Après une réponse, le focus va sur « Question suivante » (le choix cliqué
  // devient inactif). À chaque nouvelle question ou au score, sur le titre.
  useEffect(() => {
    if (selected !== null) nextRef.current?.focus();
  }, [selected]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [index, finished]);

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    requestClose();
  }

  function answer(choiceIndex: number) {
    if (selected !== null) return;
    setSelected(choiceIndex);
    if (choiceIndex === questions[index].answerIndex) {
      setScore((value) => value + 1);
    }
  }

  function next() {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  }

  function restart() {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }

  const roomName = room?.name ?? roomId;
  const question = questions[index];
  const isLast = index + 1 === questions.length;
  const isCorrect = question !== undefined && selected === question.answerIndex;

  const primaryButton =
    "min-h-11 rounded-full bg-accent px-6 text-base font-semibold text-bg transition-colors hover:bg-accent/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  const secondaryButton =
    "min-h-11 rounded-full border border-accent px-6 text-base text-accent transition-colors hover:bg-accent hover:text-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      className={`fx-modal m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-text/15 bg-surface/95 p-0 text-text backdrop:bg-bg/85 ${closing ? "fx-closing" : ""}`}
    >
      <div className="flex flex-col gap-6 p-6">
        <header className="flex items-center justify-between gap-4">
          <p id={titleId} className="flex items-center gap-2 text-base text-muted">
            {room && (
              <span
                aria-hidden="true"
                className="size-3 rounded-full"
                style={{ backgroundColor: room.color }}
              />
            )}
            Quiz · {roomName}
          </p>
          <button type="button" onClick={requestClose} className={secondaryButton}>
            Fermer
          </button>
        </header>

        {questions.length === 0 ? (
          <p className="text-base">Aucune question pour cette salle.</p>
        ) : finished ? (
          <section className="flex flex-col gap-4">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-3xl font-bold focus:outline-none"
            >
              Score : {score}/{questions.length}
            </h2>
            <p className="text-base text-muted">
              {score === questions.length
                ? "Parfait ! Vous connaissez cette salle par cœur."
                : score === 0
                  ? "Ces souvenirs s'effacent… Relisez les fiches et retentez votre chance."
                  : "Bien joué ! Relisez les fiches pour faire encore mieux."}
            </p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={restart} className={primaryButton}>
                Recommencer
              </button>
              <button type="button" onClick={requestClose} className={secondaryButton}>
                Fermer
              </button>
            </div>
          </section>
        ) : (
          <section className="flex flex-col gap-4">
            <p className="text-base text-muted">
              Question {index + 1} sur {questions.length}
            </p>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-2xl font-semibold leading-snug focus:outline-none"
            >
              {question.question}
            </h2>

            <ul className="flex flex-col gap-2">
              {question.choices.map((choice, choiceIndex) => {
                const answered = selected !== null;
                const isAnswer = choiceIndex === question.answerIndex;
                const isChosen = choiceIndex === selected;

                let state = "border-text/15 hover:border-accent";
                let mark = "";
                if (answered && isAnswer) {
                  state = "border-accent2 bg-accent2/25 font-semibold";
                  mark = "✓";
                } else if (answered && isChosen) {
                  state = "border-muted text-muted line-through";
                  mark = "✗";
                } else if (answered) {
                  state = "border-text/10 text-muted";
                }

                return (
                  <li key={choice}>
                    <button
                      type="button"
                      onClick={() => answer(choiceIndex)}
                      disabled={answered}
                      className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border bg-bg/85 px-4 py-2 text-left text-base transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default ${state}`}
                    >
                      <span>{choice}</span>
                      {mark && (
                        <span aria-hidden="true" className="text-lg">
                          {mark}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div aria-live="polite">
              {selected !== null && (
                <div className="flex flex-col gap-4">
                  <p className="text-base">
                    <strong className="font-semibold">
                      {isCorrect ? "Bonne réponse !" : "Pas tout à fait."}
                    </strong>{" "}
                    {!isCorrect &&
                      `La bonne réponse était : ${question.choices[question.answerIndex]}. `}
                    {question.explanation}
                  </p>
                  <button
                    ref={nextRef}
                    type="button"
                    onClick={next}
                    className={`self-start ${primaryButton}`}
                  >
                    {isLast ? "Voir mon score" : "Question suivante"}
                  </button>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </dialog>
  );
}
