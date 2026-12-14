export type Projet = {
  slug: string;
  nom: string;
  accroche: string;
  texte: string;
  /** Couleurs du panneau, de la carte et de l'étude. */
  fond: string;
  encre: string;
  site?: string;
  /** Côté « Derrière » : deux décisions, puis le trajet d'une requête. */
  choix: [titre: string, raison: string][];
  trajet: [nom: string, role: string][];
};

export const projets: Projet[] = [
  {
    slug: "vitrineo",
    nom: "Vitrineo",
    accroche: "Un site pour chaque artisan",
    texte:
      "Un plombier ou un électricien décrit son métier et obtient son site. Les demandes de ses clients deviennent des fiches qu'il suit jusqu'au chantier gagné. Je le développe en ce moment.",
    fond: "#bfe0c8",
    encre: "#12382a",
    choix: [
      ["Caddy plutôt que Nginx", "Chaque artisan branche son propre domaine. Caddy obtient le certificat tout seul, à la première visite."],
      ["Une base partagée plutôt qu'une par client", "Beaucoup plus simple à migrer. C'est PostgreSQL lui-même qui empêche de mélanger les données de deux clients."],
    ],
    trajet: [
      ["Caddy", "HTTPS de chaque domaine"],
      ["Sites des artisans", "Angular, rendu serveur"],
      ["API", "NestJS"],
      ["Worker", "e-mails, photos, domaines"],
      ["PostgreSQL et Redis", "données, cache, files"],
    ],
  },
  {
    slug: "coding-christmas",
    nom: "Coding Christmas",
    accroche: "24 nuits, 24 énigmes",
    texte:
      "Un calendrier de l'avent pour ceux qui programment. Chaque nuit, une énigme s'ouvre avec un épisode d'histoire, et chaque bonne réponse allume une ampoule du sapin.",
    fond: "#3a4fa8",
    encre: "#fff",
    site: "https://coding-christmas.lucasnarguet.fr",
    choix: [
      ["Java plutôt que Node.js", "Fabriquer les énigmes demande beaucoup de calcul. Java est rapide pour cela."],
      ["Des données par joueur plutôt que les mêmes pour tous", "Sinon, il suffirait qu'une seule personne publie la réponse."],
    ],
    trajet: [
      ["Navigateur", "Angular, ne décide de rien"],
      ["nginx", "limite le débit"],
      ["Spring Boot", "règles du jeu"],
      ["PostgreSQL", "joueurs et réponses"],
    ],
  },
  {
    slug: "finantrack",
    nom: "FinanTrack",
    accroche: "Vos actions, sans tableur",
    texte:
      "Combien vaut mon portefeuille aujourd'hui, et est-ce que je gagne de l'argent ? L'application répond en un écran. On peut aussi s'entraîner avec de l'argent fictif.",
    fond: "#ffc95c",
    encre: "#2c2410",
    site: "https://finantrack.lucasnarguet.fr",
    choix: [
      ["PostgreSQL plutôt que Redis pour le cache", "Une table avec le symbole, le prix et la date suffit. C'est un service de moins à surveiller."],
      ["Une session écrite à la main plutôt que NextAuth", "Je voulais comprendre le mécanisme en entier. Trente lignes suffisent pour un cookie qu'on ne peut pas falsifier."],
    ],
    trajet: [
      ["Navigateur", "React"],
      ["Next.js", "pages et Server Actions"],
      ["PostgreSQL", "données et cours en cache"],
      ["Finnhub", "cours de bourse"],
      ["API d'anomalies", "le projet suivant"],
    ],
  },
  {
    slug: "anomalies-de-prix",
    nom: "Anomalies de prix",
    accroche: "Quel jour est anormal ?",
    texte:
      "Une action perd 5 % : problème dans l'entreprise, ou tout le marché qui baisse ? Cette API fait la différence, et écrit son explication en toutes lettres.",
    fond: "#b8452f",
    encre: "#fff",
    choix: [
      ["Python plutôt que TypeScript", "pandas et scikit-learn n'ont pas d'équivalent sérieux en TypeScript."],
      ["La médiane plutôt que la moyenne", "Un énorme pic de volume fausse la moyenne et cache les suivants. La médiane ne bouge presque pas."],
    ],
    trajet: [
      ["Cours et volumes", "Yahoo Finance"],
      ["Mesures du jour", "volatilité, volume, écart"],
      ["Trois analyses", "statistiques, facteurs, Isolation Forest"],
      ["Score et motif", "en toutes lettres"],
    ],
  },
];
