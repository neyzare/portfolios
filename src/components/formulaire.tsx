"use client";

import type { SubmitEvent } from "react";

const courriel = "lucas.narguet451@gmail.com";

/** Une phrase à trous. Rien n'est envoyé d'ici : le bouton ouvre la messagerie du visiteur. */
export function Formulaire() {
  function preparer(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget);
    const lire = (nom: string) => String(donnees.get(nom)).trim();
    const quand = lire("quand") && ` et l'idéal serait de l'avoir pour ${lire("quand")}`;
    const texte = `Bonjour Lucas,\n\nJe suis ${lire("qui")}. J'aimerais ${lire("quoi")}${quand}.\n\n`;
    location.href = `mailto:${courriel}?subject=${encodeURIComponent("Un projet à coder")}&body=${encodeURIComponent(texte)}`;
  }

  return (
    <form onSubmit={preparer}>
      <p>
        Bonjour Lucas, je suis{" "}
        <input name="qui" required aria-label="Votre métier" placeholder="fleuriste, artisan..." />.
        J&apos;aimerais{" "}
        <input name="quoi" required aria-label="Ce que vous voulez" placeholder="un site, un outil..." />{" "}
        et l&apos;idéal serait de l&apos;avoir pour{" "}
        <input name="quand" aria-label="Pour quand" placeholder="la rentrée, avril..." />.
      </p>
      <button className="bouton">Préparer l&apos;e-mail</button>
      <span>
        ou directement à <a href={`mailto:${courriel}`}>{courriel}</a>
      </span>
    </form>
  );
}
