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
  title: "Vitrineo, étude technique",
  description:
    "Architecture d'une plateforme multi-clients en NestJS et Angular : isolation des données en base, files de tâches, statistiques sans cookies et certificats HTTPS à la demande.",
};

const cleComposite = `model LeadEvent {
  id         String        @id @default(uuid(7)) @db.Uuid
  siteId     String        @db.Uuid
  leadId     String        @db.Uuid
  type       LeadEventType

  site   Site  @relation(fields: [siteId], references: [id], onDelete: Cascade)
  lead   Lead  @relation(fields: [leadId, siteId], references: [id, siteId], onDelete: Cascade)

  @@index([siteId, leadId, occurredAt])
}`;

const vidage = `for (let batch = 0; batch < MAX_BATCHES; batch++) {
  const raw = await this.redis.lrange(ANALYTICS_KEYS.events, 0, BATCH_SIZE - 1);
  if (raw.length === 0) break;
  const events = raw.map(parseEvent).filter((event) => event !== null);
  if (!(await this.writeOrSetAside(raw, events))) break;
  const trimmed = await this.redis.eval(
    TRIM_IF_LOCKED,
    2,
    ANALYTICS_KEYS.events,
    ANALYTICS_KEYS.drainLock,
    token,
    raw.length,
    LOCK_TTL_MS,
  );
  // Verrou perdu : un autre worker a repris la tête de liste.
  if (trimmed !== 1) break;
  written += events.length;
  if (raw.length < BATCH_SIZE) break;
}`;

const garde = `const membership = await this.prisma.siteMember.findUnique({
  where: { siteId_userId: { siteId, userId: user.id } },
  select: { role: true, site: { select: { status: true } } },
});
if (!membership || membership.site.status === 'CLOSED') {
  throw new NotFoundException();
}

request.site = { id: siteId, role: membership.role };
return true;`;

export default function Vitrineo() {
  return (
    <Etude
      slug="vitrineo"
      fiche={[
        ["Période", "Depuis septembre 2026"],
        ["État", "En développement, pas encore ouvert"],
        ["Mon rôle", "Conception et développement, seul"],
        ["Technologies", "NestJS, Angular, Prisma, PostgreSQL, Redis, Caddy"],
      ]}
      legende="L'écran des demandes reçues, vu par un plombier. Les noms et les montants sont des données de démonstration."
    >
      <Partie titre="Contexte et objectifs">
        <p>
          Un artisan n&apos;a pas le temps de s&apos;occuper d&apos;un site. Sur Vitrineo, il choisit son métier,
          décrit son activité, et obtient un site en ligne avec son nom de domaine. Ensuite il reçoit
          ses demandes de devis au même endroit.
        </p>
        <p>
          Côté technique, cela veut dire beaucoup de petits sites servis par une seule application.
          Trois objectifs ont guidé toute la conception :
        </p>
        <ul>
          <li>les données d&apos;un client ne doivent jamais apparaître chez un autre ;</li>
          <li>une page vue ne doit pas coûter une requête en base ;</li>
          <li>tout ce qui est lent doit se passer ailleurs que dans la requête du visiteur.</li>
        </ul>
      </Partie>

      <Partie titre="Utilisateurs et besoins">
        <p>
          Trois personnes se servent de l&apos;application, avec des attentes très différentes.
        </p>
        <Tableau
          colonnes={["Qui", "Ce qu'il veut", "Ce que cela impose"]}
          lignes={[
            ["Le visiteur", "Un site qui s'affiche vite sur son téléphone, et un formulaire simple", "Des pages composées sur le serveur, puis gardées en cache"],
            ["L'artisan", "Être prévenu d'une demande, rappeler, savoir où il en est", "Un espace privé, des e-mails fiables, des relances"],
            ["L'administrateur", "Suivre les abonnements et les factures", "Un accès à part, réservé à quelques comptes"],
          ]}
        />
        <Fonctions
          liste={[
            ["Un site en quelques étapes", "L'artisan choisit son métier parmi 45, décrit son activité, prend un style et un nom de domaine."],
            ["Les demandes au même endroit", "Chaque demande de devis devient une fiche, de « nouveau » à « gagné » ou « perdu »."],
            ["Des alertes utiles", "Un e-mail à chaque demande, et une relance si elle reste sans réponse."],
            ["Un site modifiable", "Textes, photos et pages se changent depuis l'espace client, avec un historique des versions."],
          ]}
        />
      </Partie>

      <Partie titre="Démarche">
        <p>
          Le projet est découpé en une trentaine d&apos;étapes, chacune livrable seule : le modèle de
          données d&apos;abord, puis la connexion, les demandes, les sites publics, les statistiques,
          l&apos;éditeur, l&apos;inscription, le paiement, les domaines. Chaque étape a sa branche et passe par
          une demande de fusion, même en travaillant seul. Les vérifications automatiques doivent être
          vertes avant d&apos;intégrer le code.
        </p>
        <p>
          Les décisions sont notées au fil du projet, dans le dépôt : ce qui a été retenu, pourquoi, et
          ce qui reste limité. Cette étude s&apos;appuie sur ces notes.
        </p>
      </Partie>

      <Partie titre="Modèle de données">
        <Schema
          titre="Modèle de données de Vitrineo, simplifié"
          hauteur={320}
          legende="Le cœur du modèle, sur vingt-cinq tables. Une flèche se lit « appartient à ». Tout converge vers Site : c'est lui qui sépare les clients."
        >
          <Entite x={0} y={0} nom="User" champs={["id (clé)", "email (unique)", "mot de passe haché"]} />
          <Entite x={255} y={0} nom="SiteMember" champs={["siteId, userId (clé)", "role"]} />
          <Entite x={510} y={0} nom="Site" champs={["id (clé)", "slug", "status", "publishedContentId"]} />
          <Entite x={770} y={0} nom="SiteContent" champs={["siteId, version", "status", "content (JSON)", "revision"]} />
          <Entite x={255} y={190} nom="Domain" champs={["siteId", "hostname (unique)", "status"]} />
          <Entite x={510} y={190} nom="Lead" champs={["id, siteId", "status", "amountCents", "lastActivityAt"]} />
          <Entite x={770} y={190} nom="LeadEvent" champs={["leadId, siteId", "type", "occurredAt"]} />
          <Trait d="M255 50H193" />
          <Trait d="M445 50H507" />
          <Trait d="M770 63H703" />
          <Trait d="M605 190V129" />
          <Trait d="M770 243H703" />
          <Trait d="M350 190C350 140 470 160 507 112" />
        </Schema>
        <p>Les règles communes à toutes les tables :</p>
        <ul>
          <li>
            <strong>Chaque table métier porte l&apos;identifiant du site.</strong> C&apos;est ce qui rend
            possible l&apos;isolation décrite plus loin.
          </li>
          <li>
            <strong>Les montants sont en centimes entiers.</strong> Les nombres à virgule font des
            erreurs d&apos;arrondi. C&apos;est ce que je changerais sur{" "}
            <Link href="/projets/finantrack">FinanTrack</Link>.
          </li>
          <li>
            <strong>Le contenu d&apos;un site est versionné.</strong> Modifier crée un brouillon, publier
            crée une version. Revenir en arrière republie une copie de l&apos;ancienne, si bien que
            l&apos;historique ne se réécrit jamais.
          </li>
          <li>
            <strong>Les visites sont rangées par mois.</strong> C&apos;est la seule table qui grossit avec
            le trafic. Effacer un vieux mois revient à détacher un bloc, au lieu de supprimer des
            millions de lignes une à une.
          </li>
        </ul>
      </Partie>

      <Partie titre="Architecture">
        <Schema
          titre="Architecture de Vitrineo"
          hauteur={330}
          legende="Le trait pointillé passe par une file d'attente. Les cinq applications vivent dans un même dépôt Nx et partagent leurs types (la page de présentation, statique, n'est pas dessinée)."
        >
          <Boite x={0} y={30} titre="Visiteur" sous="site d'un artisan" />
          <Boite x={0} y={220} titre="Artisan" sous="espace client" />
          <Boite x={255} y={30} titre="Caddy" sous="HTTPS de chaque domaine" l={190} />
          <Boite x={255} y={220} titre="Dashboard" sous="Angular" l={190} />
          <Boite x={520} y={30} titre="Sites" sous="Angular, rendu serveur" />
          <Boite x={520} y={135} titre="API" sous="NestJS" />
          <Boite x={520} y={240} titre="Worker" sous="NestJS, BullMQ" />
          <Boite x={780} y={60} titre="Redis" sous="cache et files" donnees />
          <Boite x={780} y={190} titre="PostgreSQL" sous="via Prisma" donnees />
          <Trait d="M180 62H252" />
          <Trait d="M180 252H252" />
          <Trait d="M445 62H517" />
          <Trait d="M445 240C485 240 480 172 517 172" />
          <Trait d="M610 94V132" />
          <Trait d="M700 155C745 155 735 100 777 100" />
          <Trait d="M700 178C745 178 735 212 777 212" />
          <Trait d="M700 288C750 288 735 238 777 238" />
          <Trait d="M777 116C715 120 765 262 703 262" pointille />
        </Schema>
        <p>
          Le worker est un programme séparé de l&apos;API parce qu&apos;ils n&apos;ont pas la même vie. L&apos;API doit
          répondre en quelques millisecondes. Le worker envoie les e-mails, redimensionne les photos,
          achète des noms de domaine et fait rédiger les textes des sites par Claude. Si un de ces
          services tombe, la tâche attend dans sa file et l&apos;artisan continue de travailler.
        </p>
        <h3>Le trajet d&apos;une demande de devis</h3>
        <Etapes
          liste={[
            ["Le visiteur envoie le formulaire", "Le serveur des sites le reçoit sur le domaine de l'artisan et le transmet à l'API."],
            ["L'API retrouve le site", "Elle se fie au nom de domaine, jamais à un identifiant envoyé par le navigateur. Les robots et les envois répétés sont écartés."],
            ["La demande est enregistrée", "La fiche et le premier événement de son historique sont créés, puis une tâche est déposée dans la file."],
            ["Le visiteur voit « Demande envoyée »", "Il n'attend pas l'envoi de l'e-mail."],
            ["Le worker prend la tâche", "Il programme d'abord la relance, ensuite il envoie l'e-mail. Dans l'autre sens, une panne de messagerie ferait perdre la relance."],
            ["L'artisan rappelle et change le statut", "La relance ne part que si la demande est restée sans réponse."],
          ]}
        />
      </Partie>

      <Partie titre="Choix techniques">
        <Choix
          lignes={[
            [
              "Un dépôt unique avec Nx",
              "Un dépôt par application",
              "Quand un type change dans l'API, les écrans qui l'utilisent ne compilent plus. Je le vois tout de suite, pas en production. Des règles ESLint interdisent au front d'importer du code serveur.",
            ],
            [
              "NestJS",
              "Express seul",
              "L'application a une vingtaine de domaines métier. Les modules et les guards imposent un découpage que je n'ai pas à réinventer.",
            ],
            [
              "Une base partagée",
              "Une base par client",
              "Des centaines de petites bases seraient pénibles à migrer et à sauvegarder. En échange, il faut une isolation stricte, décrite dans la réalisation.",
            ],
            [
              "Angular avec rendu serveur",
              "Des pages statiques par client",
              "Publier une modification ne relance aucun build : on vide le cache du site concerné, et la page suivante est à jour.",
            ],
            [
              "Caddy",
              "Nginx et Certbot",
              "Les clients branchent leur propre domaine. Caddy obtient le certificat à la première visite, après avoir demandé à l'API si le domaine est bien actif chez nous.",
            ],
          ]}
        />
      </Partie>

      <Partie titre="Réalisation">
        <h3>Séparer les clients, trois fois</h3>
        <p>
          Montrer à un plombier les clients d&apos;un autre serait la pire erreur possible. Je ne voulais pas
          que cela dépende de mon attention. Il y a donc trois barrières, placées à trois endroits différents.
        </p>
        <p>
          La première est un contrôle placé devant toutes les routes d&apos;un site. Il vérifie que la
          personne connectée en est membre.
        </p>
        <Extrait
          fichier="apps/api/src/sites/site-access.guard.ts, simplifié"
          code={garde}
          notes={[
            {
              lignes: [5, 7],
              texte:
                "Pour le site d'un autre, la réponse est « introuvable », pas « interdit ». Un refus confirmerait que ce site existe.",
            },
            {
              lignes: [9, 9],
              texte:
                "La suite du code lit l'identifiant ici et nulle part ailleurs. Ce qu'envoie le navigateur n'est jamais cru.",
            },
          ]}
        />
        <p>
          La deuxième est dans le schéma de la base. Même si mon code se trompe de site, PostgreSQL refuse
          de rattacher les données de l&apos;un à celles de l&apos;autre.
        </p>
        <Extrait
          fichier="prisma/schema.prisma, modèle simplifié"
          code={cleComposite}
          notes={[
            {
              lignes: [8, 8],
              texte:
                "La clé étrangère porte sur deux colonnes. Un événement ne peut pointer que vers un prospect du même site : PostgreSQL refuse le reste, même si mon code se trompe.",
            },
            {
              lignes: [10, 10],
              texte:
                "Les index commencent par siteId, puisque toutes les requêtes filtrent d'abord dessus.",
            },
          ]}
        />
        <p>
          La troisième est un test. Il parcourt toutes les routes de l&apos;API et échoue si une seule, avec
          un identifiant de site, n&apos;a pas le contrôle d&apos;accès. Une route ajoutée trop vite est donc arrêtée avant d&apos;arriver en ligne. Reste un cas que rien ne
          bloque automatiquement : une lecture qui oublierait de filtrer par site. D&apos;autres tests
          le surveillent, en essayant d&apos;ouvrir le site d&apos;un autre utilisateur.
        </p>

        <h3>Faire rédiger un site sans faire confiance au texte</h3>
        <p>
          À l&apos;inscription, Claude rédige les textes à partir du métier et de l&apos;activité. Un modèle de
          langage peut inventer un label, un prix ou vingt ans d&apos;expérience. Sur le site d&apos;un artisan,
          ce serait de la publicité trompeuse.
        </p>
        <Etapes
          liste={[
            ["On envoie le minimum", "Le métier et l'activité. Jamais le SIRET, l'adresse ni le téléphone, que l'application ajoute elle-même."],
            ["On impose une forme", "La réponse doit remplir des champs précis, aux longueurs limitées."],
            ["On vérifie", "Un chiffre ou un label absent de la saisie fait rejeter le texte. Les services doivent être ceux que l'artisan a cochés."],
            ["On redemande", "Le modèle reçoit la liste de ses erreurs, deux fois au plus."],
            ["On sait s'en passer", "Si rien ne convient, ou si le service est en panne, des textes par défaut écrits pour le métier prennent le relais. L'inscription ne bloque jamais."],
          ]}
        />

        <h3>Compter les visites sans cookies</h3>
        <p>
          Les artisans veulent savoir si leur site est vu. Je ne voulais ni bandeau de consentement, ni
          Google Analytics sur leurs pages. Un script d&apos;environ 1 ko envoie les pages vues, et rien
          ne permet de reconnaître un visiteur : son adresse IP n&apos;est pas enregistrée.
        </p>
        <p>
          L&apos;API pousse chaque événement dans une liste Redis et répond aussitôt. Toutes les cinq
          secondes, le worker vide cette liste vers PostgreSQL par lots de 500. Le plus délicat est de ne
          rien perdre si le worker s&apos;arrête au milieu.
        </p>
        <Extrait
          fichier="apps/worker/src/analytics/event-writer.service.ts"
          code={vidage}
          notes={[
            {
              lignes: [2, 2],
              texte: "On lit le lot sans le retirer. S'il y a un plantage ici, rien n'a bougé.",
            },
            {
              lignes: [5, 5],
              texte:
                "Écriture en base, avec ON CONFLICT DO NOTHING. Les identifiants sont fixés par l'API : réécrire un lot ne crée pas de doublon.",
            },
            {
              lignes: [6, 14],
              texte:
                "Le lot n'est retiré qu'ensuite, par un script Lua qui vérifie que ce worker tient encore le verrou. Vérifier puis supprimer en deux appels laisserait une fenêtre à un autre worker.",
            },
          ]}
        />
        <p>
          Sur mon Mac, l&apos;API seule encaisse environ 10 000 événements par seconde et le worker en écrit
          3 300. Les écrans, eux, ne lisent jamais les événements bruts : ils lisent un résumé par jour,
          recalculé toutes les heures.
        </p>

        <h3>Stripe : ne pas croire l&apos;ordre des messages</h3>
        <p>
          Stripe prévient l&apos;application par webhooks, mais sans garantir leur ordre, et le même message
          peut arriver deux fois. Je n&apos;utilise donc pas leur contenu. L&apos;événement est enregistré avec
          son identifiant comme clé, ce qui écarte les doublons, puis le worker va relire l&apos;abonnement
          chez Stripe avant d&apos;écrire. Qu&apos;un message arrive en retard ou en double, l&apos;état final est le
          même.
        </p>

        <h3>Accueillir le domaine d&apos;un client</h3>
        <p>
          Un artisan peut garder l&apos;adresse qu&apos;il possède déjà. Encore faut-il prouver qu&apos;elle est à lui,
          et obtenir un certificat HTTPS sans intervention de ma part.
        </p>
        <Etapes
          liste={[
            ["La preuve", "L'application donne un code à placer dans les réglages du domaine. Seul son propriétaire peut le faire."],
            ["La vérification", "Le worker contrôle régulièrement, jusqu'à ce que le code soit trouvé et que le domaine pointe vers Vitrineo."],
            ["Le certificat", "À la première visite, Caddy demande à l'API si ce domaine est actif. Si oui, il obtient le certificat. Sinon, il refuse la connexion."],
            ["La surveillance", "Un domaine qui ne pointe plus vers nous depuis trois jours est retiré, et l'adresse gratuite redevient la principale."],
          ]}
        />
      </Partie>

      <Partie titre="Sécurité et vie privée">
        <Tableau
          colonnes={["Sujet", "Ce qui est en place"]}
          lignes={[
            ["Mots de passe", "Hachés avec Argon2id, l'algorithme conseillé aujourd'hui par l'OWASP."],
            ["Sessions", "Enregistrées en base sous forme d'empreinte. Réinitialiser son mot de passe les ferme toutes."],
            ["Photos envoyées", "Format réel vérifié, image convertie, données de localisation retirées."],
            ["Paiement", "Aucun numéro de carte ne passe par Vitrineo. Stripe affiche la page de paiement."],
            ["Conservation", "Les demandes anciennes sont effacées chaque nuit, selon la durée choisie par l'artisan."],
            ["Départ d'un client", "Il peut exporter toutes ses données, puis supprimer son compte. Son nom de domaine reste à lui."],
          ]}
        />
      </Partie>

      <Partie titre="Tests">
        <p>Le projet a plus de 500 tests. Ils ne servent pas tous à la même chose.</p>
        <Tableau
          colonnes={["Niveau", "Ce qu'il vérifie"]}
          lignes={[
            ["Tests unitaires", "Une règle à la fois : un statut, une date de relance, un texte généré à rejeter."],
            ["Tests de l'API", "De vraies requêtes sur de vrais PostgreSQL et Redis : connexion, paiement, isolation entre deux sites."],
            ["Parcours complet", "Playwright crée un compte, met un site en ligne, remplit le formulaire en tant que visiteur, puis vérifie la fiche et l'e-mail reçu."],
            ["Accessibilité", "Un contrôle automatique des écrans principaux."],
          ]}
        />
        <p>
          À chaque modification, Nx ne relance que les tests des parties touchées. Sans cela, cinq
          applications dans un même dépôt rendraient chaque vérification très longue.
        </p>
      </Partie>

      <Partie titre="Déploiement prévu">
        <p>
          Vitrineo n&apos;est pas encore ouvert. La chaîne de mise en ligne est écrite, et voici comment elle
          doit fonctionner.
        </p>
        <Etapes
          liste={[
            ["GitHub construit les images", "Elles portent le numéro exact de la version du code. Rien n'est compilé sur le serveur."],
            ["Un essai rapide les démarre", "Si l'ensemble ne répond pas, on s'arrête là."],
            ["La préproduction est mise à jour", "Une copie de l'environnement réel, pour regarder avant les clients."],
            ["La production attend un accord", "Elle n'accepte qu'une version déjà passée en préproduction. Revenir en arrière, c'est relancer la version précédente."],
          ]}
        />
        <p>
          La base est sauvegardée chaque nuit, chiffrée, chez un autre hébergeur. La clé pour la relire
          n&apos;est pas sur le serveur : qui prendrait le serveur n&apos;aurait pas les sauvegardes.
        </p>
      </Partie>

      <Partie titre="Quand une étape échoue au milieu">
        <Tableau
          colonnes={["Ce qui pourrait arriver", "Pourquoi", "Parade"]}
          lignes={[
            ["Une publication reste invisible", "Si Redis tombe au mauvais moment, la demande de vider le cache est perdue", "La noter en base dans la même transaction. Une tâche reprend chaque minute celles qui attendent."],
            ["Deux onglets écrasent le même brouillon", "Le dernier enregistrement gagnerait, sans prévenir", "Un numéro de révision. S'il a changé entre-temps, l'éditeur demande de recharger."],
            ["Un domaine est acheté deux fois", "Si la réponse du vendeur se perd, réessayer paierait de nouveau", "Laisser une marque avant de payer. Au réessai, on cherche d'abord si la commande existe."],
            ["Trop de certificats sont demandés", "Let's Encrypt limite leur nombre par domaine et par semaine", "Un seul certificat pour toutes les adresses gratuites, un par domaine de client."],
          ]}
        />
        <p>
          La difficulté du projet est surtout là : tout marche tant que rien ne tombe en panne au milieu.
          C&apos;est la question que je me pose désormais devant chaque opération en deux temps.
        </p>
      </Partie>

      <Partie titre="Bilan et limites">
        <p>
          C&apos;est mon projet le plus complet, et celui où l&apos;architecture compte le plus. Elle a un prix,
          que voici.
        </p>
        <ul>
          <li>
            Cinq applications, c&apos;est beaucoup à exploiter pour une personne. La séparation entre l&apos;API
            et le worker se justifie, mais je garderais le reste aussi compact que possible.
          </li>
          <li>
            Il n&apos;y a qu&apos;un seul Caddy, et il garde les certificats sur son disque. Pour en faire tourner
            deux, il faudrait partager ce stockage.
          </li>
          <li>
            Mes mesures de charge viennent de ma machine, sans CDN. Elles donnent un ordre de grandeur
            et restent à refaire en conditions réelles avant l&apos;ouverture.
          </li>
          <li>
            Aucun artisan ne s&apos;en est encore servi au quotidien. Les vrais retours commenceront à
            l&apos;ouverture, et ils changeront sûrement des choses que je crois réglées.
          </li>
        </ul>
      </Partie>

      <Partie titre="Lexique">
        <Tableau
          colonnes={["Terme", "Définition"]}
          lignes={[
            ["Multi-clients", "Une seule application sert tous les clients, chacun ne voyant que ses données."],
            ["File de tâches", "Une liste de travaux à faire, traités l'un après l'autre par un programme à part."],
            ["Worker", "Le programme qui traite cette file, en arrière-plan."],
            ["Rendu serveur", "La page arrive déjà composée, au lieu d'être assemblée dans le navigateur."],
            ["Webhook", "Un message qu'un service extérieur envoie à l'application quand il s'est passé quelque chose."],
            ["Clé étrangère", "Un lien entre deux tables que la base vérifie elle-même."],
            ["Monorepo", "Un seul dépôt de code pour plusieurs applications."],
          ]}
        />
      </Partie>
    </Etude>
  );
}
