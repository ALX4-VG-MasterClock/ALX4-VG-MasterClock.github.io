/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Les données des plateformes, alimentées par le Registre des
 * conditions du site (conditions.html, §M) : pour chaque plateforme, le
 * chemin de son outil d'export, le niveau de cette promesse (politique,
 * pages d'aide ou outil officiel), le délai que ses documents énoncent —
 * ou leur silence, nommé comme un silence —, les catégories de données
 * qu'elle détient selon sa politique, et les catégories attendues dans
 * son paquet d'export, avec les motifs de noms de fichiers qui les
 * révèlent.
 *
 * Consommé par : le décodeur de réponse reçue (module-decodeur-reponse),
 * le contrôle d'export (module-controle-export) et le parcours brèche
 * (module-parcours-breche). Le départ propre s'en sert pour le délai.
 *
 * Sources et bornes, écrites : les faits marqués « registre » viennent
 * des onze documents lus en entier le 3 novembre 2026 (passe 1 du
 * registre : TikTok, Snapchat, Discord, Meta, X). Pour Google, Apple et
 * Microsoft — passe 2 du registre, annoncée et non encore lue — seuls
 * le chemin de l'outil officiel et la structure connue de son paquet
 * d'export sont portés, sans aucun fait de contrat. Les motifs de noms
 * de fichiers décrivent la structure des paquets tels qu'ils sont
 * livrés au moment de la construction (30 novembre 2026) ; un paquet
 * peut changer sans que le site le sache — le contrôle d'export dit ce
 * qu'il trouve, il ne garantit pas ce qu'une plateforme devrait livrer.
 * Aucun appel réseau dans ce module : ce sont des données, pas des
 * requêtes.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

const SOPHIA_PLATEFORMES = [
  {
    id: 'google',
    nom: 'Google',
    exportChemin: 'Google Takeout — takeout.google.com : choisir les produits, créer l’archive, la télécharger.',
    exportNiveau: 'Outil officiel. Registre des conditions : passe 2 annoncée, documents non encore lus — aucun fait de contrat porté ici.',
    exportDelai: null,
    donnees: ['Courriels et fichiers (Gmail, Drive)', 'Photos et vidéos', 'Historique de navigation et de recherche', 'Historique des positions', 'Contacts et agenda', 'Activité des services (YouTube, Assistant, Cartes)'],
    categories: [
      { nom: 'Courriel (Mail)', motifs: ['mail', 'gmail'] },
      { nom: 'Fichiers (Drive)', motifs: ['drive'] },
      { nom: 'Photos', motifs: ['photo'] },
      { nom: 'YouTube (historique et contenus)', motifs: ['youtube'] },
      { nom: 'Chrome (navigation, favoris, mots de passe exclus)', motifs: ['chrome'] },
      { nom: 'Positions et trajets (Cartes, historique des positions)', motifs: ['location', 'maps', 'timeline'] },
      { nom: 'Contacts', motifs: ['contact'] },
      { nom: 'Agenda', motifs: ['calendar', 'agenda'] },
      { nom: 'Activité et recherches', motifs: ['activity', 'search', 'assistant'] }
    ]
  },
  {
    id: 'apple',
    nom: 'Apple',
    exportChemin: 'privacy.apple.com → « Demander une copie de vos données » : choisir les catégories, recevoir les archives par volets.',
    exportNiveau: 'Outil officiel. Registre des conditions : passe 2 annoncée, documents non encore lus — aucun fait de contrat porté ici.',
    exportDelai: null,
    donnees: ['Informations du compte et de l’identifiant Apple', 'Contacts, calendriers et photos iCloud', 'Achats et activité des boutiques (App Store, iTunes, Apple Music)', 'Données de Cartes', 'Données de santé le cas échéant'],
    categories: [
      { nom: 'Compte et identifiant Apple', motifs: ['account', 'apple id'] },
      { nom: 'iCloud — Contacts', motifs: ['contact'] },
      { nom: 'iCloud — Calendriers', motifs: ['calendar'] },
      { nom: 'iCloud — Photos', motifs: ['photo'] },
      { nom: 'Musique, achats et boutiques', motifs: ['music', 'purchase', 'app store', 'itunes'] },
      { nom: 'Cartes', motifs: ['map'] },
      { nom: 'Santé', motifs: ['health'] }
    ]
  },
  {
    id: 'meta',
    nom: 'Meta — Facebook',
    exportChemin: 'Paramètres et confidentialité → Paramètres → Vos informations Facebook → Télécharger vos informations : choisir les catégories et la période, créer le fichier.',
    exportNiveau: 'Politique de confidentialité de Meta, lue au registre le 3 novembre 2026.',
    exportDelai: 'La politique lue n’énonce ni tableau des conservations ni délai de réponse unique aux demandes de droits (registre, 3 nov. 2026).',
    donnees: ['Publications, photos et vidéos', 'Commentaires et réactions', 'Messages', 'Amis et relations', 'Historique de recherche', 'Informations publicitaires et interactions avec les annonceurs', 'Localisation déclarée et déduite'],
    categories: [
      { nom: 'Publications', motifs: ['post'] },
      { nom: 'Photos et vidéos', motifs: ['photo', 'video', 'media'] },
      { nom: 'Commentaires', motifs: ['comment'] },
      { nom: 'Messages', motifs: ['message', 'inbox'] },
      { nom: 'Amis et relations', motifs: ['friend', 'follower', 'following'] },
      { nom: 'Recherches', motifs: ['search'] },
      { nom: 'Publicité', motifs: ['ad'] },
      { nom: 'Localisation', motifs: ['location'] }
    ]
  },
  {
    id: 'instagram',
    nom: 'Meta — Instagram',
    exportChemin: 'Paramètres → Centre de comptes → Vos informations et autorisations → Télécharger vos informations.',
    exportNiveau: 'Politique de confidentialité de Meta, lue au registre le 3 novembre 2026.',
    exportDelai: 'La politique lue n’énonce ni tableau des conservations ni délai de réponse unique aux demandes de droits (registre, 3 nov. 2026).',
    donnees: ['Contenus publiés (photos, vidéos, stories)', 'Messages', 'Abonnés et abonnements', 'Informations de profil', 'Sujets publicitaires et interactions', 'Activité sur les applications et sites hors Instagram'],
    categories: [
      { nom: 'Messages', motifs: ['message', 'inbox'] },
      { nom: 'Contenus publiés', motifs: ['content', 'post', 'media'] },
      { nom: 'Relations (abonnés, abonnements)', motifs: ['follower', 'following', 'connection'] },
      { nom: 'Informations personnelles et profil', motifs: ['personal', 'profile'] },
      { nom: 'Publicité et sujets', motifs: ['ad', 'topic'] },
      { nom: 'Applications et sites hors Instagram', motifs: ['apps_and_websites', 'off_instagram', 'off_facebook'] }
    ]
  },
  {
    id: 'microsoft',
    nom: 'Microsoft',
    exportChemin: 'account.microsoft.com → Confidentialité → Tableau de bord de confidentialité : consulter et exporter l’activité par catégorie.',
    exportNiveau: 'Outil officiel. Registre des conditions : passe 2 annoncée, documents non encore lus — aucun fait de contrat porté ici.',
    exportDelai: null,
    donnees: ['Historique de navigation et de recherche (Edge, Bing)', 'Activité de localisation', 'Activité vocale', 'Historique des médias', 'Activité des applications et services'],
    categories: [
      { nom: 'Historique de navigation', motifs: ['browsing', 'browser'] },
      { nom: 'Recherches', motifs: ['search'] },
      { nom: 'Localisation', motifs: ['location'] },
      { nom: 'Voix', motifs: ['voice'] },
      { nom: 'Médias', motifs: ['media'] },
      { nom: 'Applications et services', motifs: ['app'] }
    ]
  },
  {
    id: 'tiktok',
    nom: 'TikTok',
    exportChemin: 'Dans l’application : Profil → Menu → Paramètres et confidentialité → Compte → Télécharger vos données.',
    exportNiveau: 'Pages d’aide — la politique lue au registre ne décrit aucun outil d’export (registre, 3 nov. 2026).',
    exportDelai: 'Aucun délai d’aucune sorte énoncé dans les documents lus au registre (3 nov. 2026).',
    donnees: ['Contenu pré-chargé à la création, même jamais sauvegardé', 'Presse-papiers (avec permission)', 'Motifs et rythmes de frappe', 'Traits du visage et du corps dans les images et l’audio', 'Vidéos publiées et brouillons', 'Messages et historique de visionnement'],
    categories: [
      { nom: 'Profil et compte', motifs: ['profile', 'account', 'user'] },
      { nom: 'Vidéos et contenus', motifs: ['video', 'content', 'post'] },
      { nom: 'Historique de visionnement', motifs: ['browsing', 'watch'] },
      { nom: 'Mentions J’aime et partages', motifs: ['like', 'share', 'favorite'] },
      { nom: 'Commentaires', motifs: ['comment'] },
      { nom: 'Messages (discussions)', motifs: ['chat', 'message', 'dm'] },
      { nom: 'Abonnés et abonnements', motifs: ['follower', 'following'] }
    ]
  },
  {
    id: 'snapchat',
    nom: 'Snapchat',
    exportChemin: 'Download My Data — accounts.snapchat.com : demander l’export, le recevoir par courriel.',
    exportNiveau: 'Politique de confidentialité, lue au registre le 3 novembre 2026 ; le délai visé vit dans les pages d’aide.',
    exportDelai: 'Export « visé 7 jours » (pages d’aide, selon le registre). Aucun délai de suppression promis : « we cannot promise that deletion will take place by a specific time » (politique lue).',
    donnees: ['Memories et Stories', 'Chats — supprimés des serveurs dans les 24 heures après lecture, selon la politique', 'Snaps envoyés et reçus (métadonnées)', 'Amis et informations de compte', 'Localisation le cas échéant'],
    categories: [
      { nom: 'Memories', motifs: ['memories'] },
      { nom: 'Discussions (Chats)', motifs: ['chat'] },
      { nom: 'Snaps', motifs: ['snap'] },
      { nom: 'Amis', motifs: ['friend'] },
      { nom: 'Compte et profil', motifs: ['account', 'profile', 'user'] },
      { nom: 'Localisation', motifs: ['location', 'geo'] }
    ]
  },
  {
    id: 'discord',
    nom: 'Discord',
    exportChemin: 'Paramètres utilisateur → Confidentialité et sécurité → « Demander toutes mes données ».',
    exportNiveau: 'Politique de confidentialité, lue au registre le 3 novembre 2026.',
    exportDelai: 'Le paquet d’export est reçu dans les 30 jours (politique lue au registre).',
    donnees: ['Compte et profil', 'Messages (salons et messages directs)', 'Serveurs et salons rejoints', 'Activité et événements d’usage', 'Paiements le cas échéant'],
    categories: [
      { nom: 'Compte', motifs: ['account', 'user'] },
      { nom: 'Messages', motifs: ['message'] },
      { nom: 'Serveurs', motifs: ['server', 'guild'] },
      { nom: 'Activité et événements', motifs: ['activity', 'analytics', 'event'] }
    ]
  },
  {
    id: 'x',
    nom: 'X (Twitter)',
    exportChemin: 'Paramètres et confidentialité → Votre compte → « Télécharger une archive de vos données ».',
    exportNiveau: 'Politique de confidentialité, lue au registre le 3 novembre 2026.',
    exportDelai: 'Aucun délai d’aucune sorte au contrat lu (registre, 3 nov. 2026). Conservations chiffrées de la politique : communications avec X 18 mois au plus, témoins 13 mois, interactions publicitaires 12 mois.',
    donnees: ['Publications et brouillons synchronisés', 'Messages directs', 'Abonnés et abonnements', 'Mentions J’aime', 'Données publicitaires et de personnalisation', 'Identifiants (courriel, téléphone) — conservés sans limitation de durée pour les comptes suspendus pour violation, selon la politique'],
    categories: [
      { nom: 'Publications', motifs: ['tweet', 'post'] },
      { nom: 'Messages directs', motifs: ['direct-message', 'dm', 'message'] },
      { nom: 'Abonnés et abonnements', motifs: ['follower', 'following'] },
      { nom: 'Mentions J’aime', motifs: ['like'] },
      { nom: 'Publicité et personnalisation', motifs: ['ad', 'personalization'] },
      { nom: 'Compte', motifs: ['account'] }
    ]
  }
];

function sophiaPlateformeParId(id) {
  for (const p of SOPHIA_PLATEFORMES) { if (p.id === id) return p; }
  return null;
}

if (typeof window !== 'undefined') {
  window.SOPHIA_PLATEFORMES = SOPHIA_PLATEFORMES;
  window.sophiaPlateformeParId = sophiaPlateformeParId;
}
