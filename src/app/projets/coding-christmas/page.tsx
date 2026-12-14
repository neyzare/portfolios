import type { Metadata } from "next";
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
  title: "Coding Christmas, étude technique",
  description:
    "Un calendrier de l'avent pour développeurs en Spring Boot et Angular : données uniques par joueur, verrou en base contre les essais en rafale et détection de cycle.",
};

const depot =
  "https://github.com/neyzare/coding-christmas/blob/main/backend/src/main/java/fr/codingchristmas/";

const envoi = `@Transactional
public AnswerResult submit(long userId, int day, int part, String answer) {
    unlock.requireUnlocked(day);
    PlayerDay.Key key = new PlayerDay.Key(userId, day);
    ensureExists(userId, day);
    PlayerDay pd = repo.findForUpdate(key);
    Instant now = clock.instant();

    if (part == 2 && pd.part1At == null) {
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Il faut d'abord résoudre la première partie.");
    }
    if ((part == 1 ? pd.part1At : pd.part2At) != null) {
        throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette partie est déjà résolue.");
    }
    if (pd.lockedUntil != null && now.isBefore(pd.lockedUntil)) {
        throw new TooSoonException(secondsUntil(now, pd.lockedUntil));
    }`;

const cycle = `private static String after(String input, long steps) {
    Machine m = parse(input);
    Map<Long, Long> seen = new HashMap<>();
    long s = m.start();
    for (long t = 0; t < steps; t++) {
        Long prev = seen.putIfAbsent(s, t);
        if (prev != null) { // on saute tous les tours complets
            long left = (steps - t) % (t - prev);
            for (long k = 0; k < left; k++) s = m.step(s);
            return String.valueOf(Long.bitCount(s));
        }
        s = m.step(s);
    }
    return String.valueOf(Long.bitCount(s));
}`;

const graine = `long seed(long userId, int day) {
    Mac mac = Mac.getInstance("HmacSHA256");
    mac.init(new SecretKeySpec(seedSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
    return ByteBuffer.wrap(mac.doFinal((userId + ":" + day).getBytes(StandardCharsets.UTF_8))).getLong();
}`;

const contrat = `public interface PuzzleGenerator {
    int day();

    String generateInput(long seed);

    String solvePart1(String input);

    String solvePart2(String input);
}`;

export default function CodingChristmas() {
  return (
    <Etude
      slug="coding-christmas"
      fiche={[
        ["Période", "Décembre 2026"],
        ["Technologies", "Java 21, Spring Boot, Angular, PostgreSQL"],
        [
          "Liens",
          <>
            <a href="https://coding-christmas.lucasnarguet.fr">Le site</a>,{" "}
            <a href="https://github.com/neyzare/coding-christmas">le code</a>
          </>,
        ],
      ]}
      legende="Le sapin est un seul dessin SVG dont les branches sont calculées. La neige tombe sur un canvas, et s'arrête si le système demande moins d'animations."
    >
      <Partie titre="Contexte et objectif">
        <p>
          Du 1er au 24 décembre, une décoration s&apos;ouvre chaque nuit à minuit. Derrière, une énigme
          d&apos;algorithmique en deux parties et un épisode d&apos;une histoire qui se passe à l&apos;atelier du
          Père Noël. On récupère ses données, on écrit son programme dans le langage de son choix, on
          revient taper la réponse.
        </p>
        <p>
          Le principe du calendrier de programmation existe déjà. Celui-ci est en français, raconte
          une histoire suivie avec ses personnages, et ses premiers jours se règlent avec une boucle et
          un peu de soin. Techniquement, l&apos;intérêt est ailleurs : c&apos;est un jeu, donc des joueurs vont
          essayer de tricher.
        </p>
      </Partie>

      <Partie titre="Règles du jeu et besoins">
        <Fonctions
          liste={[
            ["Une case par nuit", "L'énigme du jour s'ouvre à minuit, avec un épisode de l'histoire de l'atelier du Père Noël."],
            ["Dans n'importe quel langage", "On résout l'énigme chez soi, puis on envoie seulement la réponse."],
            ["Des indices quand c'est faux", "Pour un nombre, le jeu dit s'il est trop haut ou trop bas, puis impose une attente."],
            ["48 étoiles à gagner", "Deux par énigme. Chacune allume une ampoule du sapin et compte dans le classement."],
          ]}
        />
        <p>
          Chaque règle d&apos;un jeu a une façon de se contourner. Toute la conception tient donc en un
          principe : le navigateur ne décide de rien. Il affiche ce que le serveur accepte de lui
          donner.
        </p>
        <Tableau
          colonnes={["Tentative", "Ce qui l'empêche"]}
          lignes={[
            ["Avancer l'horloge de son ordinateur", "Seule compte l'heure du serveur, à Paris."],
            ["Copier la réponse d'un ami", "Chaque joueur a ses propres données, donc sa propre réponse."],
            ["Envoyer toutes les réponses possibles", "Une attente d'une, deux, puis cinq minutes après chaque erreur."],
            ["Lire la réponse dans le code de la page", "Elle n'est envoyée qu'une fois trouvée."],
            ["Lire la seconde partie en avance", "Le serveur ne la donne qu'après la première étoile."],
          ]}
        />
      </Partie>

      <Partie titre="Le parcours d'un joueur">
        <Etapes
          liste={[
            ["Il clique sur une décoration", "Le serveur vérifie la date et renvoie l'histoire et la première partie. Pas besoin de compte pour lire."],
            ["Il demande ses données", "À la première demande, le serveur les fabrique, calcule les deux réponses attendues et enregistre le tout."],
            ["Il programme chez lui", "Le site n'exécute jamais le code des joueurs. C'est ce qui permet d'accepter tous les langages sans risque."],
            ["Il envoie sa réponse", "Juste : une étoile, et la seconde partie apparaît. Fausse : un indice et un délai."],
            ["Il grimpe au classement", "À nombre d'étoiles égal, celui qui a obtenu sa dernière étoile le plus tôt passe devant."],
          ]}
        />
      </Partie>

      <Partie titre="Modèle de données">
        <Schema
          titre="Modèle de données de Coding Christmas"
          hauteur={208}
          legende="Deux tables suffisent. La clé de player_day est le couple joueur et jour : une seule ligne possible par case et par personne."
        >
          <Entite x={130} y={30} l={240} nom="app_user" champs={["id (clé)", "username", "username_key (unique)", "password_hash"]} />
          <Entite x={560} y={0} l={270} nom="player_day" champs={["user_id, puzzle_day (clé)", "input", "answer1, answer2", "part1_at, part2_at", "wrong_count", "locked_until"]} />
          <Trait d="M560 93H373" />
        </Schema>
        <p>
          Il n&apos;y a pas de table des étoiles. Une étoile, c&apos;est une date dans <code>part1_at</code> ou{" "}
          <code>part2_at</code>. Le classement les compte avec une seule requête SQL, et un total
          enregistré à part ne peut pas se désaccorder, puisqu&apos;il n&apos;existe pas.
        </p>
        <p>
          Les énoncés ne sont pas en base non plus. Ce sont des fichiers texte rangés par jour, plus
          agréables à écrire et à relire, et dont Git garde l&apos;historique.
        </p>
      </Partie>

      <Partie titre="Architecture et choix techniques">
        <Schema
          titre="Architecture de Coding Christmas"
          hauteur={90}
          legende="Seul nginx est joignable depuis l'extérieur. Il sert les fichiers Angular, limite le débit par adresse IP et transmet le reste à Spring Boot."
        >
          <Boite x={0} y={10} l={170} titre="Navigateur" sous="Angular" />
          <Boite x={250} y={10} l={200} titre="nginx" sous="fichiers, limites de débit" />
          <Boite x={530} y={10} l={170} titre="Spring Boot" sous="règles du jeu" />
          <Boite x={780} y={10} l={180} titre="PostgreSQL" sous="joueurs et réponses" donnees />
          <Trait d="M170 42H247" />
          <Trait d="M450 42H527" />
          <Trait d="M700 42H777" />
        </Schema>
        <Choix
          lignes={[
            [
              "Spring Boot",
              "Node.js",
              "Les générateurs d'énigmes font du calcul pur : graphes, programmation dynamique. Java est rapide pour cela, et les verrous en base s'écrivent en une annotation.",
            ],
            [
              "Des données générées",
              "Les mêmes pour tous",
              "Si tout le monde a la même réponse, il suffit qu'une personne la publie.",
            ],
            [
              "Une neige sur canvas",
              "tsParticles",
              "Une centaine de flocons tient en 155 lignes. La bibliothèque apportait beaucoup plus que ce dont j'avais besoin.",
            ],
            [
              "Des styles maison",
              "Une bibliothèque de composants",
              "Aucune ne ressemble à un atelier de Père Noël, et j'aurais passé mon temps à défaire ses styles.",
            ],
          ]}
        />
      </Partie>

      <Partie titre="Réalisation">
        <h3>Une énigme, une classe</h3>
        <p>
          Les 24 jours respectent le même contrat. Chacun sait fabriquer des données et résoudre ses
          deux parties.
        </p>
        <Extrait
          fichier="puzzle/PuzzleGenerator.java"
          href={`${depot}puzzle/PuzzleGenerator.java`}
          code={contrat}
          notes={[
            {
              lignes: [4, 4],
              texte:
                "Les données dépendent uniquement de la graine : la même graine redonne toujours les mêmes données.",
            },
            {
              lignes: [6, 8],
              texte:
                "Le serveur résout lui-même l'énigme. Ajouter un jour revient à écrire une classe, Spring la trouve tout seul.",
            },
          ]}
        />
        <p>
          La difficulté monte au fil du mois, et la seconde partie reprend la première en beaucoup plus
          gros. Voici quelques jours déjà ouverts. Ceux de la fin demandent des graphes, de la
          programmation dynamique et un peu de géométrie.
        </p>
        <Tableau
          colonnes={["Jour", "Première partie", "Seconde partie"]}
          lignes={[
            ["1", "Faire une somme", "Faire un total par atelier"],
            ["6", "Simuler un cercle de lutins", "Trop de lutins pour simuler : trouver une formule de proche en proche"],
            ["8", "Reconnaître des palindromes", "Accepter aussi ceux qui le deviennent en retirant une lettre"],
            ["12", "Plus court chemin dans une grange", "Le même, avec plusieurs départs"],
          ]}
        />

        <h3>Des données différentes pour chaque joueur</h3>
        <p>
          Chaque jeu de données vient d&apos;un générateur aléatoire. Tout dépend de sa graine, le nombre
          dont il part. Avec l&apos;identifiant du joueur comme graine, n&apos;importe qui pourrait refaire le
          calcul, puisque le code est public.
        </p>
        <Extrait
          fichier="play/PlayService.java, gestion d'erreur retirée"
          href={`${depot}play/PlayService.java`}
          code={graine}
          notes={[
            {
              lignes: [3, 3],
              texte:
                "Un secret que seul le serveur connaît entre dans le calcul. Sans lui, on ne peut pas retrouver les données d'un autre joueur.",
            },
            {
              lignes: [4, 4],
              texte:
                "Le joueur et le jour donnent une signature de 32 octets. Les 8 premiers servent de graine.",
            },
          ]}
        />

        <h3>Vingt réponses envoyées en même temps</h3>
        <p>
          Après une mauvaise réponse, il faut attendre une minute, puis deux, puis cinq. Écrit
          simplement, ce délai se contourne : on envoie vingt réponses au même instant, et chacune lit
          la base avant que les autres aient noté leur échec.
        </p>
        <Extrait
          fichier="play/PlayService.java"
          href={`${depot}play/PlayService.java`}
          code={envoi}
          notes={[
            {
              lignes: [3, 3],
              texte:
                "Premier contrôle : la case est-elle ouverte, à l'heure de Paris, sur l'horloge du serveur ? Changer la date de son ordinateur ne sert à rien.",
            },
            {
              lignes: [6, 6],
              texte:
                "Un SELECT ... FOR UPDATE. La première requête verrouille la ligne de ce joueur pour ce jour, les autres attendent leur tour.",
            },
            {
              lignes: [15, 17],
              texte:
                "Quand la deuxième requête passe, elle voit l'échec de la première et elle est refusée. Un test envoie vingt réponses simultanées et vérifie qu'une seule est évaluée.",
            },
          ]}
        />

        <h3>Un milliard d&apos;étapes</h3>
        <p>
          Le jour 23, des ampoules s&apos;allument et s&apos;éteignent selon une règle. On demande leur état après
          100 secondes, puis après un milliard. L&apos;état finit forcément par se répéter, et il suffit alors
          de sauter les tours complets.
        </p>
        <p>Vous jouez encore ? Le code qui suit est la solution du 23 décembre.</p>
        <details className="large">
          <summary>Afficher la solution</summary>
          <Extrait
            fichier="puzzle/days/Day23.java"
            href={`${depot}puzzle/days/Day23.java`}
            code={cycle}
            notes={[
              {
                lignes: [6, 6],
                texte:
                  "Trente à quarante ampoules tiennent dans les bits d'un long. L'état entier sert donc directement de clé.",
              },
              {
                lignes: [8, 9],
                texte:
                  "L'état est déjà apparu à l'étape prev. On garde le reste de la division par la longueur du cycle, et on ne simule que ces dernières étapes.",
              },
            ]}
          />
        </details>

        <h3>Le sapin et la neige</h3>
        <p>
          Le sapin est un seul dessin SVG. Ses branches sont calculées à partir de cinq étages, avec un
          peu de hasard pour que les bords ne soient pas réguliers. Les décorations s&apos;ouvrent aussi au
          clavier. La neige est dessinée sur un canvas, se met en pause quand
          l&apos;onglet est caché, et s&apos;arrête si le système demande moins d&apos;animations.
        </p>
      </Partie>

      <Partie titre="Sécurité">
        <p>
          J&apos;ai mené un audit de sécurité du serveur, du site et de la configuration. Aucune faille critique, mais six points à corriger. En voici trois.
        </p>
        <Tableau
          colonnes={["Point relevé", "Conséquence possible", "Correction"]}
          lignes={[
            ["« Bob » et « bob » pouvaient s'inscrire au même instant", "Deux comptes pour un seul nom, et plus aucun des deux ne pouvait se connecter", "Une colonne en minuscules avec une contrainte d'unicité. C'est la base qui tranche."],
            ["La configuration de développement pouvait servir en ligne", "Ses secrets sont publics : on aurait pu se faire passer pour n'importe quel joueur", "L'application refuse de démarrer si ce mode est actif avec une vraie base."],
            ["Les demandes de données n'étaient pas limitées", "Elles coûtent du calcul, un script pouvait ralentir le serveur", "Vingt par minute et par adresse IP, dans nginx."],
          ]}
        />
        <p>
          Les mots de passe sont hachés avec BCrypt. Un pseudo inconnu et un mauvais mot de passe donnent
          le même message, dans le même temps : le serveur calcule une empreinte factice quand le compte
          n&apos;existe pas. J&apos;ai aussi noté les risques que j&apos;accepte, comme un jeton de connexion valable
          trente jours. Pour un calendrier de l&apos;avent, aller plus loin serait disproportionné.
        </p>
      </Partie>

      <Partie titre="Tests">
        <p>
          Le pire bug possible serait une énigme impossible à résoudre, découverte par les joueurs à
          minuit. Les tests sont construits autour de cette crainte.
        </p>
        <Tableau
          colonnes={["Ce qui est testé", "Comment"]}
          lignes={[
            ["Les énoncés", "Pour chaque jour, l'exemple du texte doit donner les réponses annoncées."],
            ["Les générateurs", "Une même graine donne les mêmes données, une autre en donne de différentes, et tout se résout en moins de cinq secondes."],
            ["Les dates", "Le 30 novembre à 23 h 59, rien n'est ouvert. À minuit à Paris, la première case l'est."],
            ["Les règles", "Case fermée refusée même avec un compte, seconde partie cachée, un jeu de données par joueur."],
            ["La triche", "Vingt réponses simultanées : une seule est évaluée."],
          ]}
        />
        <p>
          Pour les dates, le code ne lit jamais l&apos;heure du système directement. Il la demande à une
          horloge qu&apos;on lui fournit, et les tests fournissent une horloge arrêtée sur la date voulue.
          Personne n&apos;attend décembre pour vérifier que décembre fonctionne.
        </p>
      </Partie>

      <Partie titre="Mise en ligne">
        <p>
          Docker Compose lance nginx et l&apos;application, Coolify s&apos;occupe du certificat et des mises à
          jour sur mon serveur. PostgreSQL est une ressource séparée, pour que redéployer le jeu ne
          touche jamais aux étoiles des joueurs. Aucun mot de passe n&apos;est dans le dépôt : s&apos;il en manque
          un, l&apos;application s&apos;arrête en disant lequel.
        </p>
      </Partie>

      <Partie titre="Difficultés rencontrées">
        <Tableau
          colonnes={["Problème", "Cause", "Solution"]}
          lignes={[
            ["Un double clic sur « mes données » provoquait une erreur", "Deux requêtes créaient la même ligne en même temps", "« Insérer, et ne rien faire si la ligne existe » en une seule instruction SQL, puis relire."],
            ["Le contrôle du mode développement arrivait trop tard", "Il s'exécutait après l'ouverture de la base", "Le déplacer avant le démarrage de Spring. C'est un test qui a montré l'erreur."],
            ["La politique de sécurité bloquait la page", "Angular ajoute un petit script dans le HTML pour charger les styles", "Désactiver cette optimisation plutôt qu'affaiblir la règle."],
            ["nginx perdait l'application après un déploiement", "Il gardait en mémoire l'ancienne adresse du conteneur", "Résoudre le nom à chaque requête."],
            ["Des pseudos déplacés", "Il suffit d'un chiffre à la place d'une lettre pour passer un filtre simple", "Comparer une version normalisée du pseudo à une liste."],
          ]}
        />
      </Partie>

      <Partie titre="Bilan et limites">
        <p>
          J&apos;ai surtout travaillé ce qui arrive quand deux choses se produisent en même temps. Trois des
          problèmes de cette étude viennent de là, et la réponse a été la même à chaque fois : laisser la
          base de données décider, parce qu&apos;elle seule voit toutes les requêtes.
        </p>
        <ul>
          <li>
            On ne peut plus corriger un générateur une fois que des joueurs ont leurs données, car
            l&apos;énoncé et les données ne correspondraient plus. Je stocke les données en base, mais un
            numéro de version par énigme serait plus propre.
          </li>
          <li>
            Le code source est public, donc les solutions aussi. Pour un jeu entre amis cela me va. Avec
            un vrai classement, les générateurs passeraient dans un dépôt privé.
          </li>
          <li>
            Un mot de passe oublié ne se récupère pas : je ne demande pas d&apos;adresse e-mail. C&apos;est une
            donnée personnelle de moins à protéger, au prix d&apos;un compte parfois perdu.
          </li>
        </ul>
      </Partie>

      <Partie titre="Lexique">
        <Tableau
          colonnes={["Terme", "Définition"]}
          lignes={[
            ["Graine", "Le nombre de départ d'un générateur aléatoire. La même graine produit toujours la même suite."],
            ["HMAC", "Une signature calculée avec un secret. Ici, elle sert à fabriquer des graines impossibles à deviner."],
            ["Verrou", "Une réservation posée sur une ligne de la base : les autres attendent leur tour."],
            ["Transaction", "Une suite d'opérations qui réussit en entier, ou pas du tout."],
            ["Jeton (JWT)", "Une carte d'identité signée par le serveur, que le navigateur présente à chaque requête."],
            ["Limite de débit", "Un nombre maximal de requêtes par adresse et par minute."],
          ]}
        />
      </Partie>
    </Etude>
  );
}
