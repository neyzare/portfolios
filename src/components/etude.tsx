import Link from "next/link";
import { Children, isValidElement, type ReactNode } from "react";
import { Icone } from "@/components/icone";
import { Visuel } from "@/components/visuel";
import { projets } from "@/projets";

const ancre = (titre: string) =>
  titre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Chapitre d'une étude. À poser directement sous <Etude>, qui en tire le sommaire. */
export function Partie({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <>
      <h2 id={ancre(titre)}>{titre}</h2>
      {children}
    </>
  );
}

/** Page d'étude de cas : en-tête, fiche, sommaire, chapitres, lien vers l'étude suivante. */
export function Etude({
  slug,
  fiche,
  legende,
  children,
}: {
  slug: string;
  legende: string;
  fiche: [string, ReactNode][];
  children: ReactNode;
}) {
  const i = projets.findIndex((p) => p.slug === slug);
  const projet = projets[i];
  const suivant = projets[(i + 1) % projets.length];
  const titres = Children.toArray(children).flatMap((partie) =>
    isValidElement<{ titre?: string }>(partie) && partie.props.titre ? [partie.props.titre] : [],
  );

  return (
    <article className="etude">
      <header style={{ background: projet.fond, color: projet.encre }}>
        <h1>{projet.nom}</h1>
        <p className="gros">{projet.texte}</p>
        <dl>
          {fiche.map(([nom, valeur]) => (
            <div key={nom}>
              <dt>{nom}</dt>
              <dd>{valeur}</dd>
            </div>
          ))}
        </dl>
        <figure>
          <Visuel slug={slug} />
          <figcaption>{legende}</figcaption>
        </figure>
      </header>
      <div className="corps">
        <nav className="large sommaire" aria-label="Sommaire de l'étude">
          <ol>
            {titres.map((titre) => (
              <li key={titre}>
                <a href={`#${ancre(titre)}`}>{titre}</a>
              </li>
            ))}
          </ol>
        </nav>
        {children}
      </div>
      <Link
        className="suivant"
        href={`/projets/${suivant.slug}`}
        style={{ background: suivant.fond, color: suivant.encre }}
      >
        <span>
          Étude suivante : <strong>{suivant.nom}</strong>
        </span>
        <Icone slug={suivant.slug} />
      </Link>
    </article>
  );
}

/** Ce que le projet apporte à ses utilisateurs, avant la partie technique. */
export function Fonctions({ liste }: { liste: [nom: string, texte: string][] }) {
  return (
    <dl className="large fonctions">
      {liste.map(([nom, texte]) => (
        <div key={nom}>
          <dt>{nom}</dt>
          <dd>{texte}</dd>
        </div>
      ))}
    </dl>
  );
}

export type Note = { lignes: [debut: number, fin: number]; texte: ReactNode };

/** Extrait de code annoté. `lignes` est compté à partir de 1, bornes incluses. */
export function Extrait({
  fichier,
  href,
  code,
  notes,
}: {
  fichier: string;
  href?: string;
  code: string;
  notes: Note[];
}) {
  return (
    <div className="large extrait">
      <div className="source">
        <p className="fichier">{href ? <a href={href}>{fichier}</a> : fichier}</p>
        <pre tabIndex={0} aria-label={`Extrait de ${fichier}`}>
          <code>
            {code.split("\n").map((ligne, i) => {
              const n = notes.findIndex(({ lignes: [a, b] }) => i + 1 >= a && i + 1 <= b);
              return (
                  <span key={i} className={n < 0 ? "ligne" : "ligne marquee"}>
                    <span className="appel">
                      {n >= 0 && notes[n].lignes[0] === i + 1 && n + 1}
                    </span>
                    {ligne}
                  </span>
              );
            })}
          </code>
        </pre>
      </div>
      <ol>
        {notes.map((note, i) => (
          <li key={i}>{note.texte}</li>
        ))}
      </ol>
    </div>
  );
}

/** La première cellule de chaque ligne sert d'en-tête de ligne. */
export function Tableau({ colonnes, lignes }: { colonnes: string[]; lignes: ReactNode[][] }) {
  return (
    <table className="large tableau">
      <thead>
        <tr>
          {colonnes.map((nom) => (
            <th key={nom} scope="col">
              {nom}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {lignes.map(([tete, ...cellules], i) => (
          <tr key={i}>
            <th scope="row">{tete}</th>
            {cellules.map((cellule, j) => (
              <td key={j} data-nom={colonnes[j + 1]}>
                {cellule}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Choix({ lignes }: { lignes: [pris: string, ecarte: string, raison: ReactNode][] }) {
  return <Tableau colonnes={["Retenu", "Plutôt que", "Pourquoi"]} lignes={lignes} />;
}

/** Déroulé dans l'ordre : parcours d'un utilisateur, trajet d'une requête. */
export function Etapes({ liste }: { liste: [nom: string, texte: ReactNode][] }) {
  return (
    <ol className="etapes">
      {liste.map(([nom, texte]) => (
        <li key={nom}>
          <strong>{nom}.</strong> {texte}
        </li>
      ))}
    </ol>
  );
}

/** Schéma d'architecture dessiné en SVG, défilable sur petit écran. */
export function Schema({
  titre,
  hauteur,
  legende,
  children,
}: {
  titre: string;
  hauteur: number;
  legende: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="large">
      <div className="defile" tabIndex={0} role="group" aria-label={titre}>
        <svg className="schema" viewBox={`-1 -1 962 ${hauteur + 2}`} role="img" aria-label={titre}>
          <defs>
            <marker id="pointe" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
              <path d="M0 0 8 4 0 8Z" fill="var(--accent)" />
            </marker>
          </defs>
          {children}
        </svg>
      </div>
      <figcaption>{legende}</figcaption>
    </figure>
  );
}

export function Boite({
  x,
  y,
  l = 180,
  titre,
  sous,
  donnees,
}: {
  x: number;
  y: number;
  l?: number;
  titre: string;
  sous: string;
  /** Stockage (base, cache) : fond plein pour le distinguer des processus. */
  donnees?: boolean;
}) {
  return (
    <g>
      <rect x={x} y={y} width={l} height={64} rx={12} fill={donnees ? "var(--donnees)" : "#fff"} stroke="var(--encre)" strokeWidth={1.5} />
      <text x={x + 14} y={y + 28}>
        {titre}
      </text>
      <text x={x + 14} y={y + 48} className="sous">
        {sous}
      </text>
    </g>
  );
}

/** Table d'un modèle de données. Hauteur : 46 + 20 par champ. */
export function Entite({
  x,
  y,
  l = 190,
  nom,
  champs,
}: {
  x: number;
  y: number;
  l?: number;
  nom: string;
  champs: string[];
}) {
  return (
    <g>
      <rect x={x} y={y} width={l} height={46 + 20 * champs.length} rx={12} fill="#fff" stroke="var(--encre)" strokeWidth={1.5} />
      <text x={x + 14} y={y + 25}>
        {nom}
      </text>
      <path d={`M${x} ${y + 36}h${l}`} stroke="var(--encre)" strokeWidth={1.5} />
      {champs.map((champ, i) => (
        <text key={champ} x={x + 14} y={y + 56 + 20 * i} className="sous">
          {champ}
        </text>
      ))}
    </g>
  );
}

export function Trait({ d, pointille }: { d: string; pointille?: boolean }) {
  return (
    <path
      d={d}
      fill="none"
      stroke="var(--accent)"
      strokeWidth={1.5}
      strokeDasharray={pointille ? "5 4" : undefined}
      markerEnd="url(#pointe)"
    />
  );
}
