import Image, { type StaticImageData } from "next/image";
import { Courbe } from "@/components/courbe";
import noel from "@/images/coding-christmas.jpg";
import finantrack from "@/images/finantrack.png";
import vitrineo from "@/images/vitrineo-prospects.png";

const images: Record<string, [StaticImageData, string]> = {
  vitrineo: [
    vitrineo,
    "Tableau des prospects de Vitrineo en colonnes : nouveau, à rappeler, devis envoyé, gagné, perdu",
  ],
  finantrack: [
    finantrack,
    "Tableau de bord de FinanTrack : valeur du portefeuille, gain, performance et courbe d'évolution",
  ],
  "coding-christmas": [
    noel,
    "Un sapin de nuit avec 24 décorations numérotées, dont une partie est encore fermée par un cadenas",
  ],
};

/** La capture d'un projet, ou sa courbe quand il n'a pas d'écran. */
export function Visuel({ slug, simple }: { slug: string; simple?: boolean }) {
  const image = images[slug];
  if (image) {
    return (
      <Image
        src={image[0]}
        alt={image[1]}
        priority={!simple}
        sizes={simple ? "(min-width: 1000px) 60vw, 100vw" : "100vw"}
      />
    );
  }
  if (simple) return <Courbe simple />;
  return (
    <div className="defile" tabIndex={0} role="group" aria-label="Courbe de prix simulée">
      <Courbe />
    </div>
  );
}
