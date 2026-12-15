import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Icone } from "@/components/icone";
import { Visuel } from "@/components/visuel";
import portrait from "@/images/lucas-narguet.jpg";
import { projets, type Projet } from "@/projets";

const messages = [
  [
    "J'ai beau chercher, mon entreprise n'apparaît nulle part sur Internet.",
    "Je vous fais un site ou une boutique. Avec WordPress ou Shopify, vous changez les textes et les photos sans moi.",
  ],
  [
    "J'ai un tableur pour les clients, un autre pour les devis, et je m'y perds.",
    "On les remplace par une petite application à votre façon, avec tout au même endroit.",
  ],
  [
    "Tous les lundis, je recopie les mêmes infos d'un logiciel à l'autre.",
    "Ça, une machine peut le faire. Je relie vos logiciels et vous récupérez votre lundi.",
  ],
];

const questions = [
  [
    "Je ne sais pas exactement ce qu'il me faut. C'est grave ?",
    "Non. On s'appelle une demi-heure, gratuitement. Vous me racontez vos journées, et je vous dis ce qui vaut la peine d'être codé ou non.",
  ],
  [
    "Comment je connais le prix ?",
    "Je vous envoie un devis écrit dans les 48 heures après notre appel, avec la liste de ce que j'ai prévu et de ce que je n'ai pas prévu.",
  ],
  [
    "Est-ce que je verrai quelque chose avant la fin ?",
    "Oui. Vous recevez un lien que vous pouvez ouvrir quand vous voulez. Si une page ne vous plaît pas, on la change pendant qu'il est encore facile de le faire.",
  ],
  [
    "Qui installe le site sur Internet ?",
    "Moi. Nom de domaine, serveur, certificat de sécurité : vous n'avez rien à configurer. J'héberge déjà mes propres applications de cette manière.",
  ],
  [
    "J'ai déjà un site, vous pouvez le reprendre ?",
    "Oui, pour le mettre à jour, le réparer, le sécuriser ou lui ajouter des fonctions.",
  ],
  [
    "Et si j'ai un souci plus tard ?",
    "Vous m'écrivez. Vous aurez la même personne qu'au premier appel, celle qui connaît le code.",
  ],
];

const couleurs = ({ fond, encre }: Projet, rang: number) =>
  ({ "--i": rang, background: fond, color: encre }) as CSSProperties;

export default function Accueil() {
  return (
    <>
      <section className="haut">
        <h1>
          <span className="insecable">Racontez-moi</span> ce qui vous complique la vie. Je code la
          solution.
        </h1>
        <p>
          Lucas Narguet, développeur full-stack freelance. Sites, applications et automatisations
          pour les indépendants et les petites entreprises.
        </p>
        <p>
          <a className="bouton" href="#ecrire">
            M&apos;écrire
          </a>
        </p>
        <div className="jeu" role="group" aria-label="Mes quatre projets">
          {projets.map((projet, i) => (
            <a className="carte" href={`#${projet.slug}`} key={projet.slug} style={couleurs(projet, i)}>
              <b>{projet.nom}</b>
              <span>{projet.accroche}</span>
              <Icone slug={projet.slug} />
            </a>
          ))}
        </div>
      </section>

      <section id="services" className="conversation">
        <h2>Ça vous parle ?</h2>
        <ul>
          {messages.map(([client, reponse]) => (
            <li key={client}>
              <p className="client">
                <span className="vh">Vous : </span>
                {client}
              </p>
              <div className="reponse">
                <Image src={portrait} alt="Lucas :" sizes="42px" />
                <p>{reponse}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="projets" className="projets">
        <div className="titre">
          <h2>Regardez devant, puis derrière.</h2>
          <p>
            Devant, ce que voit l&apos;utilisateur. Derrière, comment je l&apos;ai codé et pourquoi
            j&apos;ai fait ces choix.
          </p>
        </div>
        {projets.map((projet, i) => (
          <article className="panneau" id={projet.slug} key={projet.slug} style={couleurs(projet, i)}>
            <div className="barre">
              <h3>{projet.nom}</h3>
              <fieldset>
                <legend className="vh">Afficher {projet.nom}</legend>
                <label>
                  <input type="radio" name={projet.slug} value="devant" defaultChecked />
                  Devant
                </label>
                <label>
                  <input type="radio" name={projet.slug} value="derriere" />
                  Derrière
                </label>
              </fieldset>
            </div>
            <div className="face devant">
              <div>
                <p className="gros">{projet.texte}</p>
                {projet.site && <a href={projet.site}>Ouvrir {projet.nom}</a>}
              </div>
              <div className="vue">
                <Visuel slug={projet.slug} simple />
              </div>
            </div>
            <div className="face derriere">
              <div>
                <dl>
                  {projet.choix.map(([titre, raison]) => (
                    <div key={titre}>
                      <dt>{titre}</dt>
                      <dd>{raison}</dd>
                    </div>
                  ))}
                </dl>
                <Link
                  href={`/projets/${projet.slug}`}
                  aria-label={`Lire toute l'étude : ${projet.nom}`}
                >
                  Lire toute l&apos;étude
                </Link>
              </div>
              <ol>
                {projet.trajet.map(([nom, role]) => (
                  <li key={nom}>
                    <b>{nom}</b>
                    <span>{role}</span>
                  </li>
                ))}
              </ol>
            </div>
          </article>
        ))}
      </section>

      <section id="questions" className="duo questions">
        <h2>Les questions qu&apos;on se pose avant d&apos;écrire</h2>
        <div>
          {questions.map(([question, reponse], i) => (
            <details key={question} open={i === 0}>
              <summary>{question}</summary>
              <p>{reponse}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="moi" className="duo moi">
        <Image src={portrait} alt="Portrait de Lucas Narguet" sizes="420px" />
        <div>
          <h2>J&apos;ai commencé par la vente.</h2>
          <p>
            CAP vente en 2018, puis un bac pro systèmes numériques en 2023 : d&apos;abord les
            clients, ensuite les machines. J&apos;ai réuni les deux en alternance chez Puzzle Centre,
            une agence web à Tours, de 2024 à 2026. J&apos;y créais et réparais des sites en parlant
            directement avec ceux qui s&apos;en servaient.
          </p>
          <p>
            En 2026, j&apos;ai obtenu mon bachelor de concepteur développeur d&apos;applications à
            CODA Orléans. FinanTrack était mon projet de diplôme.
          </p>
          <p>Le reste du temps : du judo, de la musculation et la bourse.</p>
          <p className="liens">
            <a href="/cv/CV_Lucas_Narguet.pdf">Mon CV</a>
            <a href="https://github.com/neyzare">GitHub</a>
            <a href="https://www.linkedin.com/in/lucas-narguet-826458294/">LinkedIn</a>
          </p>
        </div>
      </section>
    </>
  );
}
