import type { Metadata } from "next";
import MuseumExperience from "./MuseumExperience";

export const metadata: Metadata = {
  title: "Visite 3D · HUMANITY 2046",
  description: "Visite 3D du musée des réussites de l'humanité, de 2006 à 2026.",
};

export default function MuseumPage() {
  return <MuseumExperience />;
}
