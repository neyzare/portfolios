import type { Metadata } from "next";
import Link from "next/link";
import {
  Boite,
  Choix,
  Entite,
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
  title: "FinanTrack, étude technique",
  description:
    "Comment j'ai construit FinanTrack avec Next.js, Prisma et PostgreSQL : cache des cours de bourse, session signée HMAC, intégration continue et déploiement sur VPS.",
};

const depot = "https://github.com/neyzare/FinanTrack/blob/main/";

const cache = `for (const row of rows) {
  map.set(row.ticker, { price: row.price, variation: row.variation });
  if (now - row.updatedAt.getTime() > STALE_MS) {
    staleOrMissing.push(row.ticker);
  }
}
for (const key of keys) {
  if (!map.has(key)) staleOrMissing.push(key);
}

if (staleOrMissing.length > 0) {
  refreshQuotes(staleOrMissing).catch((e) =>
    console.error("[quote-cache] background refresh failed:", e),
  );
}

return map;`;

const signature = `export function verifySignedValue(signed: string | undefined): string | null {
  if (!signed) return null;

  const dot = signed.lastIndexOf(".");
  if (dot < 0) return null;

  const value = signed.slice(0, dot);
  const sig = signed.slice(dot + 1);
  const expected = sign(value);

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;

  if (!timingSafeEqual(sigBuf, expBuf)) return null;

  return value;
}`;

const compteur = `await prisma.rateLimit.updateMany({
  where: { key, resetAt: { lt: now } },
  data: { count: 0, resetAt },
});

const { count } = await prisma.rateLimit.upsert({
  where: { key },
  create: { key, count: 1, resetAt },
  update: { count: { increment: 1 } },
});

return count > limit;`;

const calcul = `const donnees: DonneesGraphique[] = [];
let solde = capital;
const tauxMensuel = tauxAnnuel / 100 / 12;

for (let annee = 0; annee <= annees; annee++) {
  donnees.push({ annee, valeur: Math.round(solde) });
  for (let mois = 0; mois < 12; mois++) {
    solde = solde * (1 + tauxMensuel) + apportMensuel;
  }
}
return donnees;`;

export default function FinanTrack() {
  return (
    <Etude
      slug="finantrack"
      fiche={[
        ["Période", "Depuis novembre 2025"],
        ["Cadre", "Projet de diplôme, réalisé seul"],
        ["Technologies", "Next.js 16, TypeScript, Prisma, PostgreSQL"],
        [
          "Liens",
          <>
            <a href="https://finantrack.lucasnarguet.fr">Le site</a>,{" "}
            <a href="https://github.com/neyzare/FinanTrack">le code</a>
          </>,
        ],
      ]}
      legende="Le tableau de bord, avec un portefeuille fictif. La courbe vient d'un relevé quotidien stocké en base."
    >
      <Partie titre="Contexte et objectifs">
        <p>
          Je suivais mes actions dans un fichier Excel rempli de formules incohérentes, de doublons et
          de cours recopiés à la main. Il me fallait un seul endroit où saisir mes positions, et une
          valeur qui se mette à jour sans moi.
        </p>
        <p>
          Ce besoin est devenu mon projet de diplôme, présenté pour le titre de concepteur développeur
          d&apos;applications. Je m&apos;étais fixé quatre règles :
        </p>
        <ul>
          <li>mettre l&apos;application réellement en ligne, pas en faire une démonstration locale ;</li>
          <li>pouvoir défendre chaque ligne devant un jury ;</li>
          <li>ne pas ajouter d&apos;outil que je ne sais pas expliquer ;</li>
          <li>pouvoir y revenir six mois plus tard sans être perdu, donc noter les raisons des choix.</li>
        </ul>
      </Partie>

      <Partie titre="Utilisateurs et besoins">
        <p>
          J&apos;ai imaginé deux personnes pour guider les décisions. Sarah, 29 ans, possède une dizaine de
          titres et veut connaître leur valeur en deux clics. Mehdi, 22 ans, étudiant, n&apos;a encore rien
          investi et veut s&apos;entraîner sans risque. Quand j&apos;ai hésité à ranger le simulateur dans un
          espace à part, c&apos;est Mehdi qui a tranché : il doit le trouver aussi vite que Sarah trouve
          son tableau de bord.
        </p>
        <Fonctions
          liste={[
            ["Le portefeuille en un coup d'œil", "Valeur totale, plus-value et performance, avec une courbe de l'évolution."],
            ["Un simulateur", "Acheter et vendre des actions inventées, aux cours simulés, avec 10 000 € fictifs. L'historique des ordres est gardé."],
            ["Une analyse par action", "Graphique, tendance, niveaux de prix, et les journées anormales signalées."],
            ["Des calculatrices", "Intérêts composés, projection de rendement et budget mensuel."],
          ]}
        />
        <p>Les exigences qui ne se voient pas à l&apos;écran comptent autant que ces fonctions.</p>
        <Tableau
          colonnes={["Exigence", "Ce que cela veut dire ici"]}
          lignes={[
            ["Rapidité", "Le tableau de bord s'affiche en moins d'une seconde pour un portefeuille de moins de 50 lignes."],
            ["Sécurité", "Mots de passe hachés, session infalsifiable, et aucune donnée visible par un autre utilisateur."],
            ["Vie privée", "Chacun peut supprimer son compte, et toutes ses données partent avec."],
            ["Reprise facile", "Un autre développeur installe le projet, base comprise, en moins d'un quart d'heure."],
          ]}
        />
        <p>
          J&apos;ai aussi écrit ce que l&apos;application ne ferait pas : aucune connexion à un vrai compte
          titres, aucun ordre réel, aucun calcul d&apos;impôt. Cette liste dit ce qu&apos;est
          FinanTrack, et ce qu&apos;il n&apos;est pas.
        </p>
      </Partie>

      <Partie titre="Démarche">
        <p>
          J&apos;ai commencé par dessiner les écrans sur papier, puis je les ai construits directement dans
          le navigateur. Seul sur le projet, je n&apos;ai pas suivi Scrum à la lettre. J&apos;en ai gardé le
          découpage : une fonction à la fois, développée sur sa branche, testée, puis fusionnée quand
          les vérifications automatiques passent.
        </p>
        <Etapes
          liste={[
            ["Novembre et décembre 2025", "Inscription, connexion, navigation, calculatrice."],
            ["Janvier et février 2026", "Page des actions, branchement des cours de bourse, premier tableau de bord."],
            ["Février à avril", "Le simulateur, la partie la plus longue."],
            ["Mai et juin", "Mise en production, réinitialisation du mot de passe, tests et intégration continue."],
            ["Depuis juillet", "Page d'analyse reliée à l'API d'anomalies, refonte visuelle, limitation des tentatives de connexion."],
          ]}
        />
      </Partie>

      <Partie titre="Modèle de données">
        <Schema
          titre="Modèle de données de FinanTrack"
          hauteur={320}
          legende="Une flèche se lit « appartient à ». Les deux tables isolées ne dépendent d'aucun utilisateur : le cache des cours est partagé, et le compteur sert à limiter les tentatives."
        >
          <Entite x={0} y={0} nom="SandboxState" champs={["userId (clé)", "liquidite", "positions (JSON)", "historique (JSON)"]} />
          <Entite x={255} y={0} nom="User" champs={["id (clé)", "email (unique)", "password (haché)", "name"]} />
          <Entite x={510} y={0} nom="Stock" champs={["userId, ticker (unique)", "quantity", "buyPrice", "name"]} />
          <Entite x={770} y={0} nom="StockSnapshot" champs={["stockId, date (unique)", "price", "quantity", "totalValue"]} />
          <Entite x={255} y={190} nom="PasswordResetToken" champs={["userId", "tokenHash (unique)", "expiresAt", "usedAt"]} />
          <Entite x={510} y={190} nom="CachedQuote" champs={["ticker (clé)", "price", "variation", "updatedAt"]} />
          <Entite x={770} y={190} nom="RateLimit" champs={["key (clé)", "count", "resetAt"]} />
          <Trait d="M190 63H252" />
          <Trait d="M510 63H448" />
          <Trait d="M770 63H703" />
          <Trait d="M350 190V129" />
        </Schema>
        <p>Trois décisions méritent une explication.</p>
        <ul>
          <li>
            <strong>Le couple utilisateur et symbole est unique.</strong> Personne ne peut avoir deux
            lignes Apple. C&apos;est la base qui refuse, même si deux clics arrivent en même temps.
          </li>
          <li>
            <strong>Les relevés quotidiens sont enregistrés, pas recalculés.</strong> La quantité
            détenue change avec le temps. Multiplier les anciens cours par la quantité d&apos;aujourd&apos;hui
            donnerait une courbe fausse.
          </li>
          <li>
            <strong>Le simulateur tient dans du JSON.</strong> J&apos;avais commencé par des tables
            classiques. Mais l&apos;écran charge toujours tout l&apos;état d&apos;un coup et aucune requête ne fouille
            dedans. Une seule ligne par utilisateur s&apos;est révélée plus simple.
          </li>
        </ul>
        <p>
          Toutes les tables personnelles sont supprimées en cascade avec le compte. Il n&apos;y a pas de
          script de nettoyage à penser à mettre à jour.
        </p>
      </Partie>

      <Partie titre="Architecture">
        <Schema
          titre="Architecture de FinanTrack"
          hauteur={240}
          legende="Une seule application à déployer. Le navigateur ne parle jamais directement à Finnhub ni à l'API d'anomalies : les clés restent sur le serveur."
        >
          <Boite x={0} y={85} l={160} titre="Navigateur" sous="React" />
          <Boite x={225} y={85} l={160} titre="Traefik" sous="HTTPS" />
          <Boite x={450} y={85} l={200} titre="Next.js" sous="pages et Server Actions" />
          <Boite x={760} y={0} l={200} titre="PostgreSQL" sous="données et cache des cours" donnees />
          <Boite x={760} y={85} l={200} titre="Finnhub" sous="cours de bourse" />
          <Boite x={760} y={170} l={200} titre="API d'anomalies" sous="FastAPI" />
          <Trait d="M160 117H222" />
          <Trait d="M385 117H447" />
          <Trait d="M650 105C710 105 700 32 757 32" />
          <Trait d="M650 117H757" pointille />
          <Trait d="M650 129C710 129 700 202 757 202" />
        </Schema>
        <p>
          Le code est rangé en trois couches. Les pages affichent. Le dossier <code>app/lib</code>{" "}
          contient les règles et les accès aux données. Prisma parle à PostgreSQL. Une page n&apos;écrit
          jamais de requête elle-même, si bien que je sais toujours où chercher un comportement.
        </p>
        <p>
          Les pages sont rendues sur le serveur. Un composant ne passe côté navigateur que s&apos;il a un
          état à gérer : un formulaire, un graphique. Les modifications passent par des Server Actions,
          des fonctions du serveur que le navigateur peut appeler.
        </p>
        <h3>Ce qui se passe quand on se connecte</h3>
        <Etapes
          liste={[
            ["Le formulaire part vers le serveur", "Zod vérifie que l'e-mail en est un et que le mot de passe est assez long. Sinon, on s'arrête avant de toucher à la base."],
            ["Les tentatives sont comptées", "Vingt par adresse IP et cinq par e-mail sur quinze minutes."],
            ["Le mot de passe est vérifié", "bcrypt recalcule l'empreinte et la compare à celle de la base. Le mot de passe lui-même n'est enregistré nulle part."],
            ["Le serveur pose un cookie signé", "Il dure sept jours. Le code JavaScript de la page ne peut pas le lire."],
            ["Chaque page protégée vérifie la signature", "Une première fois avant le rendu, une seconde au moment de lire les données."],
          ]}
        />
      </Partie>

      <Partie titre="Choix techniques">
        <Choix
          lignes={[
            [
              "Next.js",
              "Vite et une API séparée",
              "Pour une personne seule, une application à déployer vaut mieux que deux. Le rendu serveur évite aussi l'écran vide pendant le chargement.",
            ],
            [
              "Prisma",
              "TypeORM, Drizzle, SQL direct",
              "Le client est typé à partir du schéma : renommer une colonne fait échouer la compilation partout où elle est utilisée. Drizzle me plaisait, mais je le trouvais encore jeune.",
            ],
            [
              "Le cache dans PostgreSQL",
              "Redis",
              "Une table avec le symbole, le prix et une date suffit à cette échelle. Redis aurait ajouté un service à surveiller pour quelques lignes.",
            ],
            [
              "Une session écrite à la main",
              "NextAuth",
              "Je voulais comprendre le mécanisme en entier. Trente lignes de HMAC règlent le problème concret : un cookie qu'on ne peut pas falsifier.",
            ],
            [
              "Coolify sur un VPS",
              "Vercel",
              "Environ 5 € par mois, base de données comprise, avec un accès complet aux journaux et à la machine.",
            ],
          ]}
        />
      </Partie>

      <Partie titre="Réalisation">
        <h3>Afficher les cours sans attendre Finnhub</h3>
        <p>
          L&apos;offre gratuite de Finnhub autorise 60 appels par minute. L&apos;interroger pour chaque action à
          chaque affichage serait lent, et viderait vite ce quota. La page lit donc toujours la base,
          et les prix de plus de cinq minutes sont rafraîchis en arrière-plan.
        </p>
        <Extrait
          fichier="app/lib/quote-cache.ts"
          href={`${depot}app/lib/quote-cache.ts`}
          code={cache}
          notes={[
            {
              lignes: [2, 2],
              texte:
                "Même périmé, le prix est renvoyé. Un cours vieux de six minutes vaut mieux qu'un écran vide.",
            },
            {
              lignes: [12, 14],
              texte:
                "Il n'y a volontairement pas de await : la page part tout de suite et le prochain affichage aura le prix à jour. Cela marche parce que le serveur Node reste allumé. Sur une plateforme serverless, la tâche pourrait être coupée.",
            },
          ]}
        />
        <p>
          Le client Finnhub limite en plus les appels à deux en même temps, pour tout le serveur. Un
          utilisateur qui recharge sa page en boucle ne bloque pas les autres. Et si Finnhub tombe en
          panne, le portefeuille reste consultable avec les derniers prix connus.
        </p>

        <h3>Une session qu&apos;on ne peut pas falsifier</h3>
        <p>
          Dans ma première version, le cookie contenait l&apos;identifiant de l&apos;utilisateur en clair. C&apos;était
          une erreur : cet identifiant n&apos;est pas un secret, et il suffisait de connaître celui d&apos;un
          autre pour prendre sa place. Le cookie contient maintenant l&apos;identifiant suivi d&apos;une signature
          calculée avec un secret du serveur. Modifier l&apos;un rend l&apos;autre fausse.
        </p>
        <Extrait
          fichier="app/lib/cookie-sign.ts"
          href={`${depot}app/lib/cookie-sign.ts`}
          code={signature}
          notes={[
            {
              lignes: [13, 13],
              texte: "timingSafeEqual lève une erreur si les tailles diffèrent, d'où ce contrôle avant.",
            },
            {
              lignes: [15, 15],
              texte:
                "Un === s'arrête au premier caractère différent. En mesurant le temps de réponse, on pourrait deviner la signature petit à petit. Ici la durée est la même dans tous les cas.",
            },
          ]}
        />

        <h3>Compter les tentatives de connexion</h3>
        <p>
          Sans limite, un programme peut essayer des milliers de mots de passe. Le compteur est dans
          PostgreSQL plutôt qu&apos;en mémoire : il survit à un redéploiement.
        </p>
        <Extrait
          fichier="app/lib/rateLimit.ts"
          href={`${depot}app/lib/rateLimit.ts`}
          code={compteur}
          notes={[
            {
              lignes: [1, 4],
              texte: "Si la fenêtre de quinze minutes est passée, le compteur repart à zéro.",
            },
            {
              lignes: [9, 9],
              texte:
                "C'est la base qui ajoute 1. Lire le nombre, l'augmenter dans le code puis le réécrire laisserait deux essais simultanés compter pour un seul.",
            },
          ]}
        />

        <h3>Les calculs financiers</h3>
        <p>
          La calculatrice est une fonction sans React ni base de données : des nombres entrent, un
          tableau de points sort. C&apos;est ce qui la rend simple à tester.
        </p>
        <Extrait
          fichier="app/dashboard/calculatrice/utils/calculs.ts"
          href={`${depot}app/dashboard/calculatrice/utils/calculs.ts`}
          code={calcul}
          notes={[
            {
              lignes: [6, 6],
              texte:
                "L'arrondi ne concerne que le point affiché. Le solde garde toutes ses décimales, sinon l'erreur grandirait d'année en année.",
            },
            {
              lignes: [8, 8],
              texte:
                "Les intérêts du mois d'abord, l'apport ensuite. Avec 1 000 €, 12 % par an et aucun apport, on obtient 1 127 € au bout d'un an, et non 1 120 : les intérêts de janvier en produisent à leur tour. C'est l'un des tests.",
            },
          ]}
        />
        <p>
          Le simulateur suit la même logique pour le prix moyen d&apos;achat. Dix actions à 100 € puis dix à
          120 € donnent vingt actions à 110 €, et c&apos;est ce prix qui sert à calculer le gain.
        </p>
      </Partie>

      <Partie titre="Sécurité">
        <p>
          J&apos;ai relu l&apos;application avec le Top 10 de l&apos;OWASP, la liste de référence des failles web les
          plus courantes.
        </p>
        <Tableau
          colonnes={["Risque", "Ce qui est en place"]}
          lignes={[
            ["Vol de la base", "Mots de passe hachés par bcrypt. Chaque essai coûte environ 80 ms, ce qui rend une attaque par dictionnaire très longue."],
            ["Usurpation de session", "Cookie signé, illisible par JavaScript, envoyé seulement en HTTPS."],
            ["Voir les données d'un autre", "L'utilisateur vient toujours de la session, jamais d'un paramètre de la requête."],
            ["Injection SQL", "Aucune requête écrite à la main : Prisma transmet les valeurs à part."],
            ["Lien de réinitialisation volé", "Valable trente minutes, une seule fois. La base n'en garde que l'empreinte."],
            ["Deviner qui a un compte", "« Mot de passe oublié » répond toujours la même chose, que l'adresse existe ou non."],
          ]}
        />
      </Partie>

      <Partie titre="Tests et mise en ligne">
        <p>
          Les calculs sont testés avec Vitest, cas d&apos;erreur compris : durée négative, montant négatif.
          Le compteur de tentatives est testé sur une vraie base. J&apos;aurais pu simuler Prisma, mais un
          faux Prisma ne refuse pas une contrainte d&apos;unicité violée.
        </p>
        <Etapes
          liste={[
            ["Je pousse une branche", "GitHub Actions installe exactement les versions enregistrées."],
            ["Le code est vérifié", "ESLint d'abord, car il répond en quelques secondes."],
            ["Un vrai PostgreSQL démarre", "Les migrations y sont jouées. Au début je ne le faisais pas, et une migration cassée pouvait passer inaperçue."],
            ["Les tests et la compilation suivent", "Si une étape échoue, la branche n'est pas fusionnée."],
            ["Coolify déploie", "Une fois la branche principale à jour, il construit l'image Docker sur mon serveur et remplace l'ancienne version."],
          ]}
        />
        <p>
          Les migrations s&apos;exécutent au démarrage du conteneur. Si l&apos;une échoue, l&apos;application ne
          démarre pas, et c&apos;est voulu : je préfère cela à un code neuf sur une base ancienne. L&apos;image
          est construite en plusieurs étapes pour laisser les outils de compilation dehors, et
          l&apos;application y tourne sans droits d&apos;administrateur.
        </p>
      </Partie>

      <Partie titre="Difficultés rencontrées">
        <Tableau
          colonnes={["Problème", "Cause", "Solution"]}
          lignes={[
            ["Le certificat HTTPS ne se renouvelait pas", "Mon contrôle d'accès interceptait l'adresse que Let's Encrypt vient vérifier", "Laisser passer cette adresse, et ne surveiller que le tableau de bord."],
            ["Les migrations échouaient en silence au démarrage", "Le conteneur n'avait pas les droits nécessaires", "Donner les fichiers au bon utilisateur dans l'image."],
            ["L'installation échouait sur GitHub, pas chez moi", "iCloud avait créé un second fichier package-lock", "Le supprimer, une fois la cause trouvée."],
            ["Un éclair blanc au chargement en thème sombre", "Le choix était gardé dans le navigateur, lu trop tard", "Le mettre dans un cookie, que le serveur lit avant d'envoyer la page."],
            ["Le simulateur prenait beaucoup plus de temps que prévu", "Bougies, unités de temps, ordres et sauvegarde sont simples séparément, pas ensemble", "Plusieurs itérations, dont un retour en arrière sur le modèle de données."],
          ]}
        />
      </Partie>

      <Partie titre="Bilan">
        <p>
          Ce projet m&apos;a surtout appris l&apos;exploitation. Un exercice s&apos;arrête quand l&apos;application tourne
          sur son ordinateur. Une fois en ligne, les questions changent : comment savoir qu&apos;elle est
          tombée, comment la redémarrer, comment retrouver les données. Je ne me les étais jamais
          posées.
        </p>
        <p>Voici ce que je ferais autrement, ou qu&apos;il reste à faire.</p>
        <ul>
          <li>
            Le cookie signé ne peut pas être révoqué depuis le serveur. Sur{" "}
            <Link href="/projets/vitrineo">Vitrineo</Link>, j&apos;ai stocké les sessions en base : les
            fermer toutes revient à supprimer des lignes.
          </li>
          <li>
            L&apos;historique du portefeuille s&apos;enregistre quand l&apos;utilisateur ouvre son tableau de bord.
            S&apos;il ne vient pas pendant une semaine, la courbe a un trou. Il faut une tâche planifiée
            chaque soir.
          </li>
          <li>
            Dans le simulateur, le prix d&apos;un ordre est envoyé par le navigateur. L&apos;argent est fictif,
            mais ce devrait être au serveur de le fixer.
          </li>
          <li>
            Les montants sont stockés en nombres à virgule flottante. Pour un affichage, cela passe.
            Aujourd&apos;hui je les mettrais en centimes entiers dès la première migration.
          </li>
          <li>
            Les tests couvrent les calculs et la limitation des tentatives, pas encore les parcours
            complets dans un navigateur. C&apos;est le prochain chantier, avec des sauvegardes quotidiennes
            hors du serveur.
          </li>
        </ul>
      </Partie>

      <Partie titre="Lexique">
        <Tableau
          colonnes={["Terme", "Définition"]}
          lignes={[
            ["Hachage", "Transformer un mot de passe en une empreinte dont on ne peut pas revenir en arrière."],
            ["HMAC", "Une signature calculée avec un secret. Elle prouve qu'une donnée n'a pas été modifiée."],
            ["Cache", "Une copie gardée sous la main pour éviter de redemander la même chose."],
            ["Migration", "Un fichier qui fait passer la base d'une version de sa structure à la suivante."],
            ["Server Action", "Une fonction du serveur qu'un formulaire de la page peut appeler directement."],
            ["Intégration continue", "Des vérifications lancées automatiquement à chaque modification du code."],
          ]}
        />
      </Partie>
    </Etude>
  );
}
