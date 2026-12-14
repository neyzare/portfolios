import type { Metadata } from "next";
import Link from "next/link";
import {
  Boite,
  Choix,
  Etapes,
  Etude,
  Extrait,
  Fonctions,
  Partie,
  Schema,
  Tableau,
  Trait,
} from "@/components/etude";

export const metadata: Metadata = {
  title: "Anomalies de prix, étude technique",
  description:
    "Une API Python qui repère les journées de bourse anormales : modèle à plusieurs facteurs, Isolation Forest entraîné sur le passé seulement et évaluation sur un marché simulé.",
};

const depot = "https://github.com/neyzare/api_pricer/blob/main/price_anomaly/price_anomaly/";

const classement = `systematic = (
    scores["is_anomaly"]
    & (feat["z_explained"].abs() >= cfg.factor.systematic_zscore)
    & (feat["z_residual"].abs() < cfg.factor.residual_zscore_threshold)
)`;

const passe = `for block_start in range(start, len(positions), retrain_every):
    block_end = min(block_start + retrain_every, len(positions))
    train_idx = positions[:block_start]
    score_idx = positions[block_start:block_end]

    model = IsolationForest(
        n_estimators=cfg.n_estimators,
        contamination=cfg.contamination,
        random_state=cfg.random_state,
        n_jobs=cfg.n_jobs,
    )
    model.fit(valid.loc[train_idx])`;

const volatilite = `r2 = returns.fillna(0.0) ** 2
sigma2 = r2.ewm(alpha=1 - lam, adjust=False).mean().shift(1)
return np.sqrt(sigma2)`;

const reponse = `{
  "symbol": "DEMO",
  "benchmark": "SPY",
  "factors": ["market", "sector", "size", "momentum", "value"],
  "n_anomalies": 6,
  "anomalies": [
    {
      "date": "2025-04-07",
      "close": 98.07,
      "regime": "normal",
      "anomaly_type": "idiosyncratic",
      "composite_score": 0.642,
      "severity": "medium",
      "explanation": "rendement à -3.4σ ; volume à +20.5 MAD ; ..."
    },
    ...
  ]
}`;

export default function Anomalies() {
  return (
    <Etude
      slug="anomalies-de-prix"
      fiche={[
        ["Période", "Août 2026"],
        ["Utilisée par", <Link key="f" href="/projets/finantrack">FinanTrack</Link>],
        ["Technologies", "Python, FastAPI, pandas, scikit-learn"],
        ["Lien", <a key="c" href="https://github.com/neyzare/api_pricer">Le code</a>],
      ]}
      legende="Sortie du programme sur un marché simulé de 500 jours. Quatre chocs propres au titre à trouver (points pleins) et deux pièges à reconnaître (cercles vides). Tous sont classés correctement sur cette simulation."
    >
      <Partie titre="Contexte et objectif">
        <p>
          Une action perd 5 % dans la journée. Est-ce une anomalie ? Si tout le marché a perdu 5 %,
          non : elle a suivi. Si elle est seule à baisser, il s&apos;est passé quelque chose dans
          l&apos;entreprise. Un simple seuil sur la variation ne fait pas la différence et noie
          l&apos;utilisateur sous les fausses alertes les jours de krach.
        </p>
        <p>
          L&apos;objectif du projet est donc d&apos;écrire une API qui reçoit le symbole d&apos;une action et
          renvoie les journées réellement inhabituelles, en expliquant chacune. Elle sert à la page
          d&apos;analyse de <Link href="/projets/finantrack">FinanTrack</Link>, qui montre à un
          particulier quels jours méritent d&apos;être regardés.
        </p>
      </Partie>

      <Partie titre="Besoins et contraintes">
        <Fonctions
          liste={[
            ["Trouver les journées à regarder", "Sur des mois de cours, l'API ne remonte que les séances qui sortent de l'ordinaire."],
            ["Dire pourquoi", "Chaque alerte arrive avec un score et un motif écrit en toutes lettres."],
            ["Écarter les fausses alertes", "Un krach général est signalé comme tel, pas mis sur le compte de l'entreprise."],
          ]}
        />
        <p>À ces trois besoins s&apos;ajoutent des contraintes qui ont pesé sur la conception.</p>
        <Tableau
          colonnes={["Contrainte", "Ce qu'elle impose"]}
          lignes={[
            ["Aucun exemple étiqueté", "Personne ne fournit la liste des « vraies » journées anormales. Il faut des méthodes qui apprennent sans réponses, et une autre façon de vérifier le résultat."],
            ["Pas de regard vers le futur", "Le jugement porté sur un jour ne doit utiliser que ce qu'on savait ce jour-là. Sinon les résultats sont flatteurs et faux."],
            ["Un calcul lourd", "Environ 2,4 secondes de processeur pour 500 jours, et 10 secondes pour 1 500. Une API publique ne peut pas laisser n'importe qui le lancer en boucle."],
            ["Des données gratuites", "Des cours quotidiens seulement, sans garantie de disponibilité du fournisseur."],
          ]}
        />
        <p>
          Sont volontairement exclus : les cours à la minute, le carnet d&apos;ordres et toute prévision.
          L&apos;API décrit ce qui s&apos;est passé, elle ne conseille pas d&apos;acheter ou de vendre.
        </p>
      </Partie>

      <Partie titre="La méthode, étape par étape">
        <Schema
          titre="Étapes du calcul des anomalies"
          hauteur={260}
          legende="Chaque signal est noté entre 0 et 1, puis pondéré. Un seul signal extrême suffit aussi à déclencher l'alerte, sinon la moyenne le diluerait."
        >
          <Boite x={0} y={95} l={170} titre="Cours et volumes" sous="Yahoo Finance" donnees />
          <Boite x={240} y={95} l={190} titre="Mesures du jour" sous="volatilité, volume, écart" />
          <Boite x={505} y={0} l={195} titre="Statistiques" sous="cinq détecteurs simples" />
          <Boite x={505} y={95} l={195} titre="Facteurs" sous="marché, secteur, style" />
          <Boite x={505} y={190} l={195} titre="Isolation Forest" sous="combinaisons rares" />
          <Boite x={775} y={95} l={185} titre="Score et motif" sous="en toutes lettres" />
          <Trait d="M170 127H237" />
          <Trait d="M430 115C475 115 465 32 502 32" />
          <Trait d="M430 127H502" />
          <Trait d="M430 139C475 139 465 222 502 222" />
          <Trait d="M700 32C745 32 735 115 772 115" />
          <Trait d="M700 127H772" />
          <Trait d="M700 222C745 222 735 139 772 139" />
        </Schema>
        <Etapes
          liste={[
            ["Récupérer les cours", "Pour chaque séance : ouverture, plus haut, plus bas, clôture et volume. L'API charge aussi le S&P 500 et, si on le demande, le secteur et le style de l'action (sa taille, sa dynamique)."],
            ["Mesurer chaque jour", "Le rendement, l'agitation récente du titre, le volume comparé à son habitude, l'écart entre la clôture de la veille et l'ouverture."],
            ["Situer la période", "Le marché est-il calme, normal ou agité ? Les seuils montent de 35 % en période agitée et baissent de 15 % en période calme."],
            ["Faire parler sept signaux", "Chacun regarde la journée sous un angle et rend une note entre 0 et 1."],
            ["Combiner et décider", "Les notes sont pondérées en un score. La journée est retenue ou non, puis classée : propre au titre, ou mouvement général."],
            ["Expliquer", "Les signaux qui ont dépassé leur seuil deviennent une phrase."],
          ]}
        />
      </Partie>

      <Partie titre="Les sept signaux">
        <p>
          Aucun signal ne suffit seul. Une annonce de résultats crée un écart à l&apos;ouverture, un gros
          échange discret ne se voit que dans le volume, un effondrement rattrapé dans la journée ne
          se voit que dans l&apos;amplitude.
        </p>
        <Tableau
          colonnes={["Signal", "La question qu'il pose", "Poids"]}
          lignes={[
            ["Rendement", "La variation du jour est-elle grande par rapport à l'agitation récente ?", "22 %"],
            ["Volume", "A-t-on échangé beaucoup plus de titres que d'habitude ?", "18 %"],
            ["Résidu", "Que reste-t-il du mouvement une fois le marché et le secteur retirés ?", "18 %"],
            ["Bandes de Bollinger", "Le prix sort-il du couloir de ses 20 derniers jours ?", "13 %"],
            ["Isolation Forest", "La combinaison des mesures est-elle rare, même si chacune paraît banale ?", "12 %"],
            ["Écart d'ouverture", "Le titre a-t-il ouvert loin de sa clôture de la veille ?", "10 %"],
            ["Amplitude", "Le prix a-t-il beaucoup voyagé dans la journée, même s'il est revenu à son point de départ ?", "7 %"],
          ]}
        />
        <p>
          Un signal vaut 0,5 quand il atteint son seuil et 1 quand il le double. La journée est
          retenue dans deux cas : le score pondéré dépasse 0,45, ou un seul signal atteint 1.
        </p>

        <h3>Un exemple calculé</h3>
        <p>
          Voici le jour 200 de la simulation, où j&apos;ai fait chuter l&apos;action sans toucher au marché.
          Les chiffres sont ceux que sort le programme.
        </p>
        <Tableau
          colonnes={["Signal", "Mesure du jour", "Note × poids"]}
          lignes={[
            ["Rendement", "3,4 fois l'agitation habituelle, pour un seuil de 3", "0,57 × 0,22 = 0,124"],
            ["Volume", "20 fois l'écart habituel, pour un seuil de 5", "1 × 0,18 = 0,180"],
            ["Résidu", "7,7 fois l'agitation habituelle, pour un seuil de 3", "1 × 0,18 = 0,180"],
            ["Isolation Forest", "8,4, pour un seuil de 3", "1 × 0,12 = 0,120"],
            ["Amplitude", "2,7 fois l'amplitude moyenne, pour un seuil de 2,5", "0,53 × 0,07 = 0,037"],
            ["Les deux autres", "Rien de notable", "0"],
            ["Score", "Au-dessus de 0,45 : la journée est retenue", "0,64"],
          ]}
        />
        <p>
          La seconde règle n&apos;est pas un détail. Le jour 350, le volume est énorme mais le prix bouge
          à peine. Le score n&apos;est que de 0,37 : la moyenne a dilué le seul signal intéressant. C&apos;est
          la règle du signal extrême qui rattrape cette journée.
        </p>
      </Partie>

      <Partie titre="Choix techniques">
        <Choix
          lignes={[
            ["Python et FastAPI", "Tout écrire dans FinanTrack", "pandas et scikit-learn n'ont pas d'équivalent sérieux en TypeScript. Le calcul prend aussi plusieurs secondes de processeur, autant l'isoler du site."],
            ["Volatilité EWMA", "GARCH", "Les deux s'adaptent aux périodes agitées. La première tient en une ligne et n'a aucun paramètre à estimer."],
            ["Médiane et MAD pour le volume", "Moyenne et écart-type", "Un pic de volume gonfle l'écart-type et cache les pics suivants. La médiane ne bouge presque pas."],
            ["Isolation Forest", "Un réseau de neurones", "Il n'y a pas d'exemples étiquetés pour entraîner autre chose, et son score s'intègre facilement aux autres signaux."],
            ["Plusieurs facteurs", "Le marché seul", "Le marché peut être calme pendant que tout un secteur s'effondre. Avec un seul facteur, l'action serait accusée à tort."],
          ]}
        />
      </Partie>

      <Partie titre="Réalisation">
        <h3>Mesurer l&apos;agitation du moment</h3>
        <p>
          Perdre 2 % n&apos;a pas le même sens dans un marché endormi et en pleine tempête. Je divise donc
          chaque variation par la volatilité récente. C&apos;est une moyenne des variations passées au
          carré, où les jours récents comptent plus que les anciens.
        </p>
        <Extrait
          fichier="price_anomaly/features.py"
          href={`${depot}features.py`}
          code={volatilite}
          notes={[
            {
              lignes: [2, 2],
              texte:
                "Le shift(1) est la partie la plus importante. Il décale le résultat d'un jour : la journée examinée n'entre pas dans sa propre référence. Sans lui, un krach gonflerait la volatilité du jour même et paraîtrait normal.",
            },
          ]}
        />

        <h3>Distinguer le titre du marché</h3>
        <p>
          Une régression sur les 60 derniers jours estime à quel point l&apos;action suit chaque facteur.
          Elle sépare le rendement du jour en deux : la part expliquée et le résidu. Le jour 320 de la
          simulation, l&apos;action perd 5,8 %. Presque tout vient du secteur, et le résidu vaut 0,6 fois
          son agitation habituelle : l&apos;entreprise n&apos;y est pour rien.
        </p>
        <Extrait
          fichier="price_anomaly/pipeline.py"
          href={`${depot}pipeline.py`}
          code={classement}
          notes={[
            {
              lignes: [3, 3],
              texte: "La part expliquée est énorme : le marché ou le secteur a bougé fort ce jour-là.",
            },
            {
              lignes: [4, 4],
              texte:
                "Le résidu est calme : l'action n'a rien fait de particulier. La journée est signalée comme un mouvement général, pas supprimée, car l'utilisateur veut quand même savoir qu'il y a eu un krach.",
            },
          ]}
        />

        <h3>Ne pas tricher avec le futur</h3>
        <p>
          L&apos;erreur classique serait d&apos;entraîner le modèle sur tout l&apos;historique, puis de l&apos;évaluer sur
          ce même historique. Les résultats seraient superbes et faux : le modèle aurait déjà vu les
          anomalies qu&apos;on lui demande de trouver.
        </p>
        <Extrait
          fichier="price_anomaly/detectors/ml.py"
          href={`${depot}detectors/ml.py`}
          code={passe}
          notes={[
            {
              lignes: [3, 4],
              texte:
                "Le modèle apprend sur tout ce qui précède le bloc et note seulement les 21 séances suivantes. Puis on avance d'un mois et on recommence.",
            },
            {
              lignes: [10, 10],
              texte:
                "Un seul cœur par forêt. Avec tous les cœurs, une requête occuperait toute la machine, et n'importe qui pourrait bloquer l'API.",
            },
          ]}
        />

        <h3>Répondre de façon lisible</h3>
        <p>
          L&apos;API a deux adresses de consultation : les anomalies, et des indicateurs courants (tendance, niveaux de
          prix) pour le résumé d&apos;un titre. Leurs réponses ont un format déclaré, que FinanTrack
          revérifie de son côté avant de l&apos;afficher.
        </p>
        <Extrait
          fichier="Réponse abrégée, valeurs de la simulation"
          code={reponse}
          notes={[
            {
              lignes: [11, 11],
              texte: "Propre au titre (idiosyncratic) ou mouvement général (systematic).",
            },
            {
              lignes: [14, 14],
              texte:
                "Le motif cite les signaux qui ont dépassé leur seuil. Une alerte qu'on ne peut pas expliquer finit ignorée.",
            },
          ]}
        />
      </Partie>

      <Partie titre="Vérifier sans connaître les réponses">
        <p>
          Sur de vrais cours, personne ne possède la liste des journées anormales. J&apos;ai donc écrit un
          marché simulé de 500 jours, avec ses périodes calmes et agitées, et j&apos;y ai placé six
          événements dont je connais la date.
        </p>
        <Tableau
          colonnes={["Jour", "Événement placé", "Réponse attendue et obtenue"]}
          lignes={[
            ["200", "L'action chute seule de 7 %", "Propre au titre"],
            ["280", "Annonce de résultats : ouverture en hausse de 5 %, volume multiplié par 5", "Propre au titre"],
            ["320", "Piège : tout le secteur s'effondre", "Mouvement général"],
            ["350", "Volume multiplié par 8, prix presque immobile", "Propre au titre"],
            ["410", "Forte chute en séance, rattrapée avant la clôture", "Propre au titre"],
            ["450", "Piège : tout le marché s'effondre", "Mouvement général"],
          ]}
        />
        <p>
          Deux mesures résument le résultat. Le <strong>rappel</strong> est la part des anomalies
          retrouvées, la <strong>précision</strong> la part des alertes justifiées. J&apos;ai comparé deux
          versions sur la même simulation.
        </p>
        <Tableau
          colonnes={["Version", "Rappel", "Précision"]}
          lignes={[
            ["Marché seul", "100 % (4 sur 4)", "67 % (6 alertes, dont 2 à tort)"],
            ["Tous les facteurs", "100 % (4 sur 4)", "100 % (4 alertes)"],
          ]}
        />
        <p>
          La version simple accuse l&apos;action le jour où seul le secteur tombe. C&apos;est ce résultat qui
          justifie le modèle à plusieurs facteurs, plus long à écrire.
        </p>
      </Partie>

      <Partie titre="Sécurité et mise en ligne">
        <Tableau
          colonnes={["Risque", "Réponse"]}
          lignes={[
            ["Un inconnu utilise l'API", "Une clé est exigée, comparée en temps constant pour ne rien révéler par la durée de la réponse."],
            ["Trop de requêtes", "Un quota par client. Au-delà, l'API répond 429 et indique quand réessayer."],
            ["Calculs simultanés", "Leur nombre est plafonné. Les suivants attendent leur tour au lieu de faire tomber la machine."],
            ["Symbole malveillant", "Seuls les caractères d'un symbole boursier sont acceptés, avant tout appel extérieur."],
            ["Fournisseur lent", "Abandon après 15 secondes, et cours gardés 15 minutes en mémoire."],
            ["Configuration oubliée", "Sans clé ou avec une clé trop courte, l'API refuse de démarrer en production."],
          ]}
        />
        <p>
          Cette dernière règle vient d&apos;un constat simple : une API qui ne démarre pas se remarque tout
          de suite, une API ouverte à tous non. L&apos;image Docker tourne sans droits d&apos;administrateur,
          ne contient aucun secret, et Coolify la déploie avec son certificat HTTPS.
        </p>
      </Partie>

      <Partie titre="Difficultés rencontrées">
        <Tableau
          colonnes={["Problème", "Cause", "Solution"]}
          lignes={[
            ["Des scores absurdes les premiers jours, jusqu'à 260 fois l'agitation normale", "Les moyennes glissantes n'ont pas encore assez de données", "Aucune alerte pendant les 80 premières séances."],
            ["Trop d'alertes sur les bandes de Bollinger", "Le seuil de départ était atteint par des sorties fréquentes", "Seuil relevé de 1 à 1,5 écart-type hors de la bande."],
            ["Une régression instable", "Le marché et le secteur se ressemblent, le calcul hésite entre les deux", "Une légère pénalité (ridge) qui stabilise les coefficients."],
            ["21 calculs possibles en même temps sur 8 cœurs", "La limite s'applique à chaque processus, et il y en a trois", "Limite fixée à 2 par processus, soit 6 au total."],
          ]}
        />
      </Partie>

      <Partie titre="Bilan et limites">
        <p>
          Ce projet m&apos;a appris que la partie difficile d&apos;un modèle n&apos;est pas le modèle.
          scikit-learn fournit l&apos;Isolation Forest en une ligne. Le travail est autour : choisir ce
          qu&apos;on mesure, interdire toute fuite du futur, et construire une vérification honnête.
        </p>
        <ul>
          <li>
            Les 100 % viennent d&apos;une simulation où j&apos;ai moi-même placé les anomalies. La simulation
            vérifie que la logique fonctionne, pas qu&apos;elle gagne en bourse.
          </li>
          <li>
            Les seuils conviennent à de grandes actions américaines. Pour de petites entreprises ou des
            cryptomonnaies, naturellement plus agitées, il faudrait les régler à nouveau.
          </li>
          <li>
            Les données viennent de Yahoo Finance, sans contrat ni garantie. Pour un usage commercial,
            il faudrait un fournisseur payant.
          </li>
          <li>
            Le quota est compté par processus. Un compteur partagé entre eux serait plus juste.
          </li>
          <li>
            La vérification est un programme de démonstration que je lance à la main. La suite logique
            est d&apos;en faire des tests automatiques, exécutés à chaque modification.
          </li>
        </ul>
      </Partie>

      <Partie titre="Lexique">
        <Tableau
          colonnes={["Terme", "Définition"]}
          lignes={[
            ["API", "Un programme que d'autres programmes interrogent par Internet."],
            ["Volatilité", "L'ampleur habituelle des variations d'un titre, son agitation."],
            ["Facteur", "Un mouvement commun à beaucoup d'actions : le marché entier, un secteur, les petites entreprises."],
            ["Résidu", "Ce qui reste du mouvement d'une action après avoir retiré l'effet des facteurs."],
            ["MAD", "L'écart médian à la médiane. Une mesure de dispersion que les valeurs extrêmes ne faussent presque pas."],
            ["Isolation Forest", "Un algorithme qui découpe les données au hasard. Un point rare se retrouve isolé en peu de découpes."],
          ]}
        />
      </Partie>
    </Etude>
  );
}
