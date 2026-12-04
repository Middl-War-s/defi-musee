"use client";

// Écran récapitulatif de fin de visite : progression par salle et accès aux
// quiz. Généré à partir de getRooms() : une nouvelle salle y apparaît seule.

import Link from "next/link";
import { useState } from "react";
import {
  getExhibitionKind,
  getExhibitions,
  getExhibitionsByRoom,
  getListe,
  getQuizByRoom,
  getRooms,
} from "@/src/data";
import HelpButton from "@/src/features/help/HelpButton";
import PassportBadge from "@/src/features/passport/PassportBadge";
import RoomQuiz from "@/src/features/quiz/RoomQuiz";
import Icon from "@/src/features/ui/Icon";
import { PROJECTION_LABEL } from "@/src/features/ui/ProjectionLabel";
import { useDiscovery } from "@/src/features/rooms/useDiscovery";
import Starfield from "@/src/features/ui/Starfield";

const rooms = getRooms();
const total = getExhibitions().length;
const text = getListe();

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function BilanPage() {
  const { hydrated, isDiscovered } = useDiscovery();
  const [quizRoomId, setQuizRoomId] = useState<string | null>(null);

  const count = getExhibitions().filter((e) => isDiscovered(e.id)).length;
  const complete = hydrated && count === total;

  return (
    <main className="relative isolate flex w-full flex-col pb-28">
      <Starfield />

      <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 pt-28 sm:px-8">
        <header className="flex flex-col gap-5">
          <Link
            href="/liste"
            className={`inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-text/25 bg-bg/85 px-5 text-base text-text transition-colors hover:border-accent hover:text-accent ${focusRing}`}
          >
            <Icon name="arrow-left" className="size-4" />
            Retour au hall
          </Link>
          <h1 className="font-display text-[clamp(2.5rem,8vw,4.5rem)] leading-[0.95] font-bold tracking-tight">
            {text.recap.title}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-text/90">
            {complete ? text.recap.complete : text.recap.intro}
          </p>

          {/* Progression totale. */}
          <div className="flex max-w-md flex-col gap-2">
            <p className="flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold tabular-nums">
                {hydrated ? count : "–"}
              </span>
              <span className="text-base text-muted">/ {total} souvenirs ravivés</span>
            </p>
            <div
              role="progressbar"
              aria-label="Progression de la visite"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={count}
              className="h-2 overflow-hidden rounded-full bg-text/15"
            >
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: `${(count / total) * 100}%` }}
              />
            </div>
          </div>
        </header>

        {/* Progression salle par salle. */}
        <ul className="flex flex-col gap-4" aria-label="Progression par salle">
          {rooms.map((room) => {
            const exhibitions = getExhibitionsByRoom(room.id);
            const roomCount = exhibitions.filter((e) => isDiscovered(e.id)).length;
            const roomDone = roomCount === exhibitions.length;
            const nextId = exhibitions.find((e) => !isDiscovered(e.id))?.id;

            return (
              <li
                key={room.id}
                className="flex flex-col gap-4 rounded-2xl border bg-surface/95 p-5 sm:p-6"
                style={{ borderColor: `color-mix(in oklab, ${room.color} 45%, transparent)` }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2
                    className="font-display text-3xl font-bold"
                    style={{ color: room.color }}
                  >
                    {room.name}
                  </h2>
                  <p className="text-base">
                    <span className="font-semibold tabular-nums">
                      {roomCount}/{exhibitions.length}
                    </span>{" "}
                    expositions découvertes
                    {roomDone && <span className="text-muted"> · salle ravivée</span>}
                  </p>
                </div>

                <div
                  role="progressbar"
                  aria-label={`Salle ${room.name}`}
                  aria-valuemin={0}
                  aria-valuemax={exhibitions.length}
                  aria-valuenow={roomCount}
                  className="h-1.5 overflow-hidden rounded-full bg-text/15"
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(roomCount / exhibitions.length) * 100}%`,
                      backgroundColor: room.color,
                    }}
                  />
                </div>

                {/* Expositions de la salle : découvertes ou pas encore. */}
                <ul className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
                  {exhibitions.map((exhibition) => {
                    const done = isDiscovered(exhibition.id);
                    return (
                      <li
                        key={exhibition.id}
                        className={`flex items-start gap-2 text-base ${done ? "text-text" : "text-muted"}`}
                      >
                        {done ? (<Icon name="check" className="mt-0.5 size-4" style={{ color: room.color }} />) : (<span aria-hidden="true" className="mt-1.5 ml-1 size-2 shrink-0 rounded-full border border-muted" />)}
                        <span>
                          {exhibition.title}
                          {getExhibitionKind(exhibition) === "projection" && (
                            <span className="block text-sm text-muted italic">
                              {PROJECTION_LABEL}
                            </span>
                          )}
                          <span className="sr-only">
                            {done ? " (découverte)" : " (pas encore découverte)"}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="flex flex-wrap gap-3">
                  {getQuizByRoom(room.id).length > 0 && (
                    <button
                      type="button"
                      onClick={() => setQuizRoomId(room.id)}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-5 text-base font-semibold text-bg transition-colors hover:bg-accent/85 ${focusRing}`}
                    >
                      Quiz<span className="sr-only"> de la salle {room.name}</span>
                    </button>
                  )}
                  <Link
                    href={nextId ? `/liste/${room.id}#expo-${nextId}` : `/liste/${room.id}`}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-lg border border-accent px-4 text-base text-accent transition-colors hover:bg-accent hover:text-bg ${focusRing}`}
                  >
                    {roomDone ? "Revoir la salle" : "Continuer dans cette salle"}
                    <span className="sr-only"> {room.name}</span>
                    <Icon name="arrow-right" className="size-4" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {quizRoomId && (
        <RoomQuiz key={quizRoomId} roomId={quizRoomId} onClose={() => setQuizRoomId(null)} />
      )}
      <PassportBadge />
      <HelpButton />
    </main>
  );
}
