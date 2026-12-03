import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRoom, getRooms } from "@/src/data";
import RoomView from "@/src/features/rooms/RoomView";

// Une page par salle, générée à partir de getRooms() : ajouter une salle dans
// src/data suffit. (Avec cacheComponents, `dynamicParams` est interdit : une
// salle inconnue est gérée par notFound().)
export function generateStaticParams() {
  return getRooms().map((room) => ({ salle: room.id }));
}

// La page attend ses paramètres d'URL au lieu d'afficher un état vide
// (<Suspense>) : la carte du hall et l'en-tête de la salle sont ainsi rendus
// ensemble, ce qu'exige la View Transition « la carte devient l'en-tête ».
// Les salles étant générées à l'avance et préchargées, l'attente est nulle.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/liste/[salle]">): Promise<Metadata> {
  const { salle } = await params;
  const room = getRoom(salle);
  return { title: room ? `${room.name} · HUMANITY 2046` : "HUMANITY 2046" };
}

export default async function SallePage({ params }: PageProps<"/liste/[salle]">) {
  const { salle } = await params;
  if (!getRoom(salle)) notFound();
  return <RoomView roomId={salle} />;
}
