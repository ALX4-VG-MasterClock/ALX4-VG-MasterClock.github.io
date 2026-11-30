/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Les Destinations, alimentées par le Registre des conditions.
 * Le Registre des conditions du dossier (rôle permanent, directive
 * d'Alex du 3 novembre 2026) lit EN ENTIER, de A à Z, les conditions
 * d'utilisation et les politiques de confidentialité des plateformes,
 * et tient la fiche de ce qu'elles disent des droits des utilisateurs.
 * Ce module sert ces fiches à la fonction Destination du Contre-espion
 * (l'espion inverse) : pour chaque plateforme, poste par poste —
 * ce qui est récolté, vers qui ça part, dans quel but déclaré, et le
 * geste de l'utilisateur.
 *
 * DISCIPLINE, écrite : aucune donnée inventée. Chaque fait porté ici
 * est une paraphrase fidèle de la fiche du registre correspondante
 * (dossier ai-research-dossier, registre-conditions-plateformes),
 * elle-même tirée des documents officiels lus en entier, avec leurs
 * dates d'effet et la date de lecture du registre, affichées avec
 * chaque plateforme. Là où le registre est muet sur une dimension,
 * l'entrée le DIT (« le registre ne le documente pas ») au lieu de
 * combler. Les gestes sont de deux natures, distinguées dans le texte :
 * les mécanismes que les documents eux-mêmes nomment (outil, portail,
 * adresse — dits comme tels), et l'accompagnement de ce site (la
 * demande écrite sous la Loi 25 et la LPRPDE, assemblée à la page
 * Agir sur mes données) — jamais présentés comme des faits de la
 * plateforme. Aucun appel réseau dans ce module : ce sont des données.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

var SOPHIA_DESTINATIONS = [
  {
    id: "tiktok",
    nom: "TikTok",
    entite: "TikTok Pte. Ltd. (Singapour) — version « Rest of World », celle qui s'applique au Canada",
    lecture: "3 novembre 2026",
    documents: [
      { titre: "Terms of Service (ROW)", effet: "dernière mise à jour affichée : 1er décembre 2025" },
      { titre: "Privacy Policy (ROW)", effet: "dernière mise à jour affichée : 8 juillet 2025" }
    ],
    postes: [
      {
        recolte: "Le contenu pré-chargé à la création, même non sauvegardé ni téléversé ; le presse-papiers (avec permission) ; les motifs et rythmes de frappe ; les données inférées (intérêts, genre, tranche d'âge) ; les traits du visage et du corps dans les images et l'audio ; les identifiants publicitaires ; les contacts ; les achats.",
        vers: "Stockage hors pays — Singapour, Malaisie, Irlande et États-Unis sont nommés.",
        but: "La politique rattache la collecte au service et à sa mesure : les annonceurs et les réseaux de mesure figurent parmi les destinataires des partages.",
        geste: "Vos droits (accès, suppression, rectification) sont énoncés en formulation générique, à exercer via la page de signalement vie privée de TikTok ; la politique mentionne un appel d'une décision sur une demande de droits. La demande écrite sous la Loi 25 se prépare à la page Agir sur mes données."
      },
      {
        recolte: "Ce que la plateforme partage depuis votre compte et votre usage.",
        vers: "Partenaires d'affaires, fournisseurs, annonceurs et réseaux de mesure, chercheurs indépendants, groupe corporatif, motifs légaux, vendeurs.",
        but: "Les finalités déclarées des partages : l'exploitation du service, la publicité et sa mesure, la recherche et les obligations légales.",
        geste: "Demandez par écrit ce qui a été communiqué et à qui : la Loi 25 vous donne ce droit, et le site assemble la demande (page Agir sur mes données)."
      },
      {
        recolte: "Le contenu que vous publiez.",
        vers: "TikTok lui-même : la licence que vous lui accordez est perpétuelle et irrévocable.",
        but: "Exploiter et promouvoir le service, selon les conditions.",
        geste: "Supprimer un contenu ne retire pas la licence déjà accordée : publiez en le sachant — c'est écrit au contrat, et le registre l'a lu."
      }
    ],
    silences: [
      "Aucun supplément Canada dans les conditions ni dans la politique (17 suppléments, aucun pour le Canada) : l'utilisateur canadien tombe sous le régime général — loi de Singapour, arbitrage SIAC.",
      "Aucun outil d'export ou de portabilité décrit au corps principal de la politique.",
      "Aucune durée de conservation chiffrée (« as long as necessary »).",
      "Aucun droit d'opposition aux décisions uniquement automatisées au corps principal."
    ]
  },
  {
    id: "snapchat",
    nom: "Snapchat",
    entite: "Snap Group Limited (Londres) — contrat applicable au Canada",
    lecture: "3 novembre 2026",
    documents: [
      { titre: "Terms of Service", effet: "en vigueur le 21 septembre 2026" },
      { titre: "Privacy Policy", effet: "en vigueur le 21 septembre 2026" }
    ],
    postes: [
      {
        recolte: "Les usages sensibles que la politique déclare : regroupement de visages dans Memories (si activé), conversations avec My AI, signaux de détection des violations, mesures automatisées d'assurance de l'âge.",
        vers: "Snap lui-même, pour ses modèles : développement de modèles d'IA et d'IA générative, y compris à partir des conversations avec My AI.",
        but: "Développement de modèles d'IA/ML et d'IA générative, détection des violations, assurance de l'âge — finalités écrites dans la politique.",
        geste: "Réglez Memories et My AI en connaissance de cause. Fait documenté qui protège : Snap déclare ne pas utiliser les contenus privés envoyés aux amis pour personnaliser, recommander ou cibler la publicité."
      },
      {
        recolte: "Vos messages (Chats).",
        vers: "Les serveurs de Snap, brièvement : « delete by default » — les Chats sont supprimés des serveurs dans les 24 heures après lecture par le destinataire, sauf réglages ou sauvegarde.",
        but: "La messagerie éphémère est le régime par défaut déclaré.",
        geste: "Ne sauvegardez que ce que vous voulez garder : ce qui n'est pas sauvegardé disparaît des serveurs dans le délai écrit."
      },
      {
        recolte: "Les données de votre compte, à votre demande.",
        vers: "Vous : l'outil Download My Data, via accounts.snapchat.com.",
        but: "L'exercice de votre droit d'accès et d'export.",
        geste: "Demandez l'export par l'outil nommé. Borne écrite au registre : la politique ne promet aucun délai d'export — le « vise 7 jours » vient des pages d'aide, pas du contrat."
      },
      {
        recolte: "Le contenu que vous rendez public.",
        vers: "Snap et le public : licence irrévocable et perpétuelle ; les copies serveur peuvent être conservées indéfiniment après le retrait.",
        but: "Exploitation du service et de ses contenus publics.",
        geste: "Publiez en sachant que le retrait n'efface pas nécessairement les copies serveur : c'est écrit, sans durée."
      }
    ],
    silences: [
      "Aucun délai de suppression garanti : la politique écrit qu'elle ne peut pas promettre une suppression à une date précise ; aucune durée chiffrée au corps principal.",
      "Aucune section Canada visible dans la partie régionale de la politique lue ; la LPRPDE et la Loi 25 ne sont jamais nommées.",
      "Le geste fort, lui, est écrit : en cas de mesure contre votre compte, les conditions reçoivent les plaintes dans les six mois et engagent un examen diligent et non arbitraire — plainte écrite, dans le délai."
    ]
  },
  {
    id: "discord",
    nom: "Discord",
    entite: "Discord Inc. (San Francisco) — responsable du traitement pour le Canada",
    lecture: "3 novembre 2026",
    documents: [
      { titre: "Terms of Service", effet: "en vigueur le 29 septembre 2025" },
      { titre: "Privacy Policy", effet: "en vigueur le 29 septembre 2025" }
    ],
    postes: [
      {
        recolte: "Le contenu des grands espaces publics ; les signaux de modération. La voix et la vidéo sont conçues chiffrées de bout en bout.",
        vers: "Les systèmes de Discord : le contenu des grands espaces peut alimenter des systèmes et modèles automatisés de détection ; les enquêtes peuvent générer des transcriptions de contenu. Traitement et stockage basés aux États-Unis.",
        but: "Détection automatisée et enquêtes de sécurité — finalités écrites dans la politique.",
        geste: "Tenez les grands espaces publics pour ce qu'ils sont : pas des conversations privées. La politique énonce aussi : « We don't sell your personal information »."
      },
      {
        recolte: "Les données de votre compte, à votre demande.",
        vers: "Vous : la demande se fait dans « Data & Privacy » des réglages, et la politique promet le paquet dans les 30 jours, en formats courants dont JSON.",
        but: "L'exercice de votre droit d'accès et d'export — un des rares délais chiffrés du registre.",
        geste: "Demandez l'export AVANT toute fermeture : la suppression du compte efface les identifiants et anonymise le reste. Contacts écrits : privacy@discord.com ; DPO : dpo@discord.com."
      }
    ],
    silences: [
      "Aucune durée de conservation chiffrée dans la politique (renvoi à une politique de rétention séparée).",
      "Aucun délai d'appel pour le Canada : le délai de six mois énoncé ne vise que les résidents de l'Union européenne.",
      "Aucune mention du Canada, du Québec, de la LPRPDE ou de la Loi 25 au corps principal de la politique.",
      "Le fait de contrat à connaître : un arbitrage individuel obligatoire vise nommément les utilisateurs du Canada — avec un opt-out de 30 jours (arbitration-opt-out@discord.com), un geste daté qui se perd si on l'ignore."
    ]
  },
  {
    id: "meta",
    nom: "Meta — Facebook et Instagram",
    entite: "Meta Platforms, Inc. (Menlo Park) ; Meta Platforms Ireland Ltd. pour l'EEE et le Royaume-Uni",
    lecture: "3 novembre 2026",
    documents: [
      { titre: "Conditions d'utilisation de Meta (Facebook)", effet: "en vigueur le 1er janvier 2025" },
      { titre: "Conditions d'utilisation (Instagram)", effet: "en vigueur le 1er janvier 2025 ; révision annoncée pour le 20 janvier 2027" },
      { titre: "Politique de confidentialité", effet: "en vigueur / révisée le 23 juillet 2026" }
    ],
    postes: [
      {
        recolte: "Trois sources, selon la politique : les données que vous fournissez, les données observées, les données de tiers.",
        vers: "Le public, les autres utilisateurs, les prestataires et partenaires (données agrégées ou hachées dans certains cas), les affiliées, les autorités.",
        but: "Le service est financé par la publicité ; les usages incluent l'entraînement de modèles d'IA — et la licence Instagram sur votre contenu inclut expressément cet entraînement. Meta affirme « ne pas vendre » les données.",
        geste: "Vos droits (accès, rectification, suppression, limitation, opposition, portabilité) s'exercent via les paramètres et le Centre de confidentialité, dont l'outil « Télécharger vos informations ». Borne écrite : la politique ne chiffre aucun délai de réponse unique."
      },
      {
        recolte: "Ce que Meta conserve après vos demandes.",
        vers: "Meta elle-même : conservation « par nécessité », sans tableau type de données = durée au corps principal de la politique ; durées dispersées par fonctionnalité (p. ex. messages éphémères supprimés 1 h après lecture).",
        but: "Les finalités de la politique, fonctionnalité par fonctionnalité.",
        geste: "Après une suppression, demandez par écrit ce qui subsiste et pourquoi : la réponse datée est votre reçu (modèles à la page Agir sur mes données)."
      }
    ],
    silences: [
      "Le Canada n'est nommé dans aucun des trois documents ; la LPRPDE, la Loi 25 et le Commissariat ne sont jamais nommés.",
      "Aucune durée chiffrée de suppression dans les conditions Facebook ou Instagram.",
      "Aucun mécanisme d'appel dans la politique (l'appel vit dans les conditions et le Centre d'aide).",
      "Le contraste qui protège : chez Meta, le consommateur garde la loi et le tribunal de son pays de résidence pour ses réclamations, sans arbitrage obligatoire."
    ]
  },
  {
    id: "x",
    nom: "X",
    entite: "X Corp. (Austin, Texas) — cocontractant et responsable pour le Canada",
    lecture: "3 novembre 2026",
    documents: [
      { titre: "Conditions d'utilisation de X", effet: "en vigueur le 9 octobre 2026" },
      { titre: "Politique de confidentialité de X", effet: "en vigueur le 15 janvier 2026" }
    ],
    postes: [
      {
        recolte: "Collecte très large : données fournies ; usage, y compris le contenu et les métadonnées des messages privés ; appareil ; localisation ; identité déduite ; journaux — même sans compte.",
        vers: "Des tiers : ceux qui reçoivent des données de X peuvent les utiliser à leurs propres fins, y compris l'entraînement de modèles d'IA, sauf opposition de votre part.",
        but: "X affirme « ne pas vendre » les données ; les usages des tiers récepteurs sont, eux, ouverts par la politique.",
        geste: "Exercez l'opposition aux usages par les tiers et vos droits (accès, rectification, téléchargement) via les paramètres et « Vos données X ». Borne écrite : aucun délai chiffré, nulle part."
      },
      {
        recolte: "Ce que X conserve — les durées les plus précises lues au registre.",
        vers: "X elle-même : communications avec X, 18 mois maximum ; témoins (cookies), 13 mois maximum ; interactions publicitaires et contenu de tiers, jusqu'à 12 mois ; informations de partenaires publicitaires, 12 mois maximum.",
        but: "Conservations énoncées dans la politique, poste par poste.",
        geste: "Le fait à connaître avant tout : les identifiants (courriel, téléphone) des comptes suspendus pour violation sont conservés SANS LIMITATION DE DURÉE, pour empêcher les récidivistes — c'est écrit dans la politique."
      }
    ],
    silences: [
      "Le Canada n'est nommé dans aucun des deux documents ; la LPRPDE, la Loi 25 et l'autorité canadienne ne sont jamais nommées.",
      "Aucun délai d'appel, de réponse ou d'exercice des droits — ni au contrat ni à la politique.",
      "Le régime de différend : loi du Texas, tribunaux des comtés de Wichita et de Tarrant, arbitrage contraignant (AAA) en repli — y compris pour les résidents canadiens."
    ]
  }
];

SOPHIA_DESTINATIONS.push(
  {
    id: "google",
    nom: "Google",
    entite: "Google LLC (Delaware, É.-U.) — aucune entité canadienne nommée ; conditions lues en version pays : Canada",
    lecture: "4 novembre 2026",
    documents: [
      { titre: "Terms of Service — version Canada", effet: "en vigueur le 30 juillet 2026" },
      { titre: "Privacy Policy", effet: "date d'effet : 16 octobre 2026" }
    ],
    postes: [
      {
        recolte: "Collecte massive et décrite : compte, contenu, appareils, activité, localisation (GPS, IP, Wi-Fi, Bluetooth), sources publiques et partenaires.",
        vers: "Google elle-même et ses services ; les renseignements non identifiants peuvent être partagés ouvertement avec des partenaires, et certains partenaires collectent depuis votre navigateur via leurs propres témoins.",
        but: "Six finalités énoncées ; consentement exigé avant tout usage à une fin non couverte. Deux engagements écrits : aucune vente des renseignements personnels, et aucune annonce personnalisée sur les catégories sensibles ni sur le contenu Drive/Gmail/Photos, sauf choix de l'utilisateur.",
        geste: "Mon activité (examen et suppression par date ou sujet), Mon centre d'annonces (intérêts et pertinence publicitaire), Google Dashboard (gestion par produit) : les contrôles sont nommés dans la politique — servez-vous-en, puis refaites l'audit de surface de ce site pour voir la différence."
      },
      {
        recolte: "Ce que Google partage à l'extérieur, cas par cas.",
        vers: "Quatre cas seulement, selon la section lue : avec votre consentement ; avec les administrateurs de domaine (comptes d'école ou d'employeur — ils peuvent accéder aux renseignements du compte) ; pour un traitement externe par les affiliés et entreprises de confiance agissant selon les instructions de Google ; pour des raisons juridiques — les demandes gouvernementales sont examinées une à une et comptées dans le rapport de transparence.",
        but: "Traitement, conformité et obligations légales, sous les instructions de Google pour les sous-traitants.",
        geste: "Sur un compte d'école ou d'employeur, sachez qui est l'administrateur de domaine et ce qu'il peut voir : c'est écrit dans la politique. Sur votre compte personnel, revoyez les accès des applications et sites tiers connectés."
      },
      {
        recolte: "Vos données, à votre demande d'export ou de suppression.",
        vers: "Vous : Google Takeout (nommé au contrat) et l'export du compte ; la suppression peut être différée entre les systèmes actifs et les sauvegardes.",
        but: "L'exercice de vos droits d'export et de suppression, « à tout moment » selon la section lue.",
        geste: "Exportez avant de fermer ou de contester : la copie datée chez vous est votre preuve de départ. Si une décision sur une demande de droits vous déplaît, la politique prévoit de demander un réexamen en répondant au courriel de décision."
      }
    ],
    silences: [
      "Aucune durée de conservation chiffrée dans la politique : les durées varient selon la nature des données et vos paramètres ; certaines données sont conservées jusqu'à la suppression du compte.",
      "La politique ne contient aucune occurrence du Canada comme juridiction et ne nomme ni la LPRPDE, ni la Loi 25, ni le Commissariat.",
      "Aucun délai d'appel après suspension dans les conditions (l'appel y est écrit, sans délai ni procédure)."
    ]
  },
  {
    id: "youtube",
    nom: "YouTube (Google)",
    entite: "Google LLC (Delaware, É.-U.) — aucune entité canadienne nommée",
    lecture: "4 novembre 2026",
    documents: [
      { titre: "Conditions d'utilisation — version Canada", effet: "en vigueur le 5 janvier 2022" }
    ],
    postes: [
      {
        recolte: "Le contenu que vous téléversez (vos vidéos et leurs métadonnées de publication).",
        vers: "YouTube et ses affiliés (groupe Alphabet), les autres utilisateurs via le service : licence mondiale d'utilisation liée au service et à ses activités, promotion et redistribution incluses.",
        but: "Exploiter, promouvoir et redistribuer le service — et YouTube se réserve le droit de monétisation (annonces, frais d'accès).",
        geste: "Après un retrait ou une suppression, la licence survit pendant une « période commercialement raisonnable », et YouTube peut conserver — sans diffuser — des copies serveur des vidéos retirées, sans borne temporelle énoncée. Gardez vos originaux : le contrat prévoit que vous pouvez télécharger une copie de vos données avant de fermer."
      },
      {
        recolte: "La collecte liée au visionnement et à l'usage du service.",
        vers: "Le registre ne la documente pas dans cette fiche : les conditions YouTube lues ne cataloguent pas la collecte — elle relève de la politique de confidentialité de Google.",
        but: "Voir la destination Google, ci-dessus : mêmes contrôles (Mon activité, Mon centre d'annonces).",
        geste: "Pour l'historique de visionnement et les recommandations : Mon activité et l'historique YouTube, dans les contrôles Google."
      }
    ],
    silences: [
      "Aucun délai au contrat : ni délai d'appel après suspension, ni délai de réponse, ni fenêtre de téléchargement des données pendant ou après une suspension (l'export Takeout y est rattaché aux modifications du service, pas à la suspension).",
      "Aucune période de conservation chiffrée des copies serveur de vidéos retirées.",
      "Loi de la Californie et compétence exclusive de Santa Clara, SANS clause de sauvegarde locale — contraste écrit avec les conditions générales de Google (version Canada), qui contiennent cette sauvegarde."
    ]
  },
  {
    id: "apple",
    nom: "Apple",
    entite: "Apple Canada Inc. (Toronto) — partie contractante pour les utilisateurs au Canada",
    lecture: "4 novembre 2026",
    documents: [
      { titre: "Apple Media Services Terms and Conditions — version Canada", effet: "dernière mise à jour affichée : 14 septembre 2026" },
      { titre: "iCloud Terms and Conditions", effet: "dernière révision affichée : 14 septembre 2026" },
      { titre: "Privacy Policy (corps général)", effet: "mise à jour affichée : 30 juillet 2025" }
    ],
    postes: [
      {
        recolte: "Vos données détenues par Apple, à votre demande.",
        vers: "Vous : le portail data.apple.com — accéder à ses données, les corriger, les exporter (obtenir une copie), désactiver temporairement le compte ou le supprimer.",
        but: "L'exercice des droits énoncés à la section « Your Privacy Rights » de la politique.",
        geste: "Le portail est le geste documenté. Si Apple refuse ou répond mal : la politique prévoit de contester la décision et de porter plainte auprès de l'autorité de protection des données compétente — au Québec, la Commission d'accès à l'information."
      },
      {
        recolte: "Ce qu'Apple conserve, et combien de temps.",
        vers: "Apple elle-même : la politique énonce un principe (conserver le temps nécessaire aux finalités, puis supprimer ou anonymiser/agréger), sans tableau de durées dans son corps général — les durées précises sont renvoyées aux documents par service, non lus dans cette passe du registre.",
        but: "Les finalités des services ; des conservations demeurent possibles après suppression (obligations légales, sécurité, prévention de la fraude).",
        geste: "Les seuls chiffres écrits sont côté iCloud : sauvegardes d'un appareil sans sauvegarde depuis 180 jours supprimables ; données excédant le quota supprimables après avis de 30 jours. Sauvegardez ailleurs ce qui compte : c'est la charge que le contrat vous laisse."
      },
      {
        recolte: "Les signaux publicitaires.",
        vers: "La politique lue énonce que la plateforme publicitaire d'Apple « does not track you » : aucun lien avec les données de tiers, aucun partage avec des courtiers en données.",
        but: "Des annonces sans suivi entre applications, selon l'énoncé de la politique.",
        geste: "Désactivez les annonces personnalisées aux réglages et gérez les témoins : les contrôles nommés sont le portail, les paramètres de l'appareil et du compte, et choice.apple.com."
      }
    ],
    silences: [
      "Aucune mention du Canada dans le corps général de la politique (recherches faites) ; aucun renvoi à la Loi 25, à la LPRPDE ni au Commissariat.",
      "Aucun droit d'accès, d'export ou de suppression dans les conditions : tout est renvoyé à la politique.",
      "Aucune durée de conservation chiffrée dans le corps général ; les durées par service sont hors du périmètre lu.",
      "Le régime d'application le plus fermé du registre avec X : résiliation sans préavis sur simple suspicion (conditions médias), aucun appel dans aucun des deux documents de conditions."
    ]
  },
  {
    id: "microsoft",
    nom: "Microsoft",
    entite: "Microsoft Corporation (Redmond, É.-U.) pour la plupart des services au Canada ; Skype : entités Skype nommées au contrat",
    lecture: "4 novembre 2026",
    documents: [
      { titre: "Microsoft Services Agreement — version Canada", effet: "publié le 30 juillet 2026, en vigueur le 30 septembre 2026" },
      { titre: "Microsoft Privacy Statement (modules généraux)", effet: "dernière mise à jour affichée : septembre 2026 (sans jour)" }
    ],
    postes: [
      {
        recolte: "Les données des produits et du compte.",
        vers: "Microsoft, ses affiliés et les fournisseurs agissant pour elle ; stockage et traitement aux États-Unis et dans d'autres pays ; partages aussi pour raisons juridiques ou avec votre consentement.",
        but: "Fournir et exploiter les produits, les améliorer, personnaliser, communiquer, sécurité et conformité, publicité — y compris personnalisée selon votre consentement et vos paramètres. Engagement écrit : ne pas utiliser le contenu des courriels, discussions, appels, documents et photos pour cibler la publicité.",
        geste: "Le tableau de bord account.microsoft.com/privacy : accès, correction, export, suppression, opposition — c'est le geste nommé au contrat et dans la déclaration."
      },
      {
        recolte: "Le module Windows, lu en entier : données de diagnostic (requises et optionnelles), identifiant publicitaire, dernière position connue, biométrie Windows Hello, contenu Recall.",
        vers: "L'appareil d'abord, pour plusieurs de ces données : la biométrie Hello est conservée sur l'appareil ; Recall est un stockage local chiffré, sans transmission sans geste de l'utilisateur ; Phone Link ne stocke ni messages ni appels sur les serveurs.",
        but: "Diagnostic, sécurité et fonctionnalités du système, avec un visualiseur des données de diagnostic recueillies.",
        geste: "Ouvrez le visualiseur de diagnostic, coupez l'identifiant publicitaire aux réglages, et consultez ou supprimez la dernière position connue depuis le tableau de bord du compte : chaque geste est nommé dans le module lu."
      },
      {
        recolte: "Vos données, à l'export ou à la fermeture.",
        vers: "Vous : l'export est nommé au contrat (tableau de bord ou interface des produits), sans délai de livraison promis. À la fermeture volontaire, le compte passe d'abord en suspension de 30 ou 60 jours — réactivation par simple reconnexion — avant la suppression ou la dissociation des données.",
        but: "Migration vers un autre fournisseur, ou sortie propre.",
        geste: "La fenêtre de repentir de 30/60 jours est un mécanisme écrit : fermez, exportez d'abord, et sachez qu'une reconnexion dans la fenêtre réactive le compte."
      }
    ],
    silences: [
      "Aucune section canadienne dédiée dans la déclaration ; aucune occurrence de « PIPEDA » repérée ; aucun renvoi au Québec ni à la Loi 25 dans les modules généraux.",
      "Aucun délai d'export promis au contrat ; aucun délai de suppression après fermeture.",
      "Aucune durée de conservation chiffrée dans les modules généraux (principe : « aussi longtemps que nécessaire » ; durées renvoyées aux modules produit).",
      "Contact vie privée sans adresse canadienne : formulaire Web, DPO européen à Dublin, responsable principal à Redmond. Le contrat, lui, donne au Canada son paragraphe : loi de votre province de résidence, for exclusif en Ontario."
    ]
  },
  {
    id: "amazon",
    nom: "Amazon (Amazon.ca)",
    entite: "Amazon.com.ca ULC et/ou ses affiliées (Toronto) pour les Conditions lues ; la partie de l'Avis de confidentialité courant est non lue (voir les silences)",
    lecture: "4 novembre 2026",
    documents: [
      { titre: "Amazon.ca Conditions of Use", effet: "dernière mise à jour affichée : 1er janvier 2024 — copie moissonnée le 16 mars 2024, fraîcheur bornée" },
      { titre: "Amazon.ca Privacy Notice — VERSION COURANTE", effet: "NON LUE : HTTP 403, puis refus explicite d'Amazon.ca aux agents d'IA au navigateur réel" },
      { titre: "Amazon.ca Privacy Notice — version antérieure (remplacée le 1er janvier 2024), lue à la place et étiquetée comme telle", effet: "page des changements : dernière mise à jour affichée le 12 janvier 2024" }
    ],
    postes: [
      {
        recolte: "Ce qu'Amazon recueille aujourd'hui, poste par poste.",
        vers: "LE REGISTRE NE PEUT PAS LE DIRE : l'Avis de confidentialité courant n'a pas pu être lu — la page officielle a répondu 403 à la lecture automatisée, puis a affiché un refus explicite aux agents d'IA. Ses droits, ses délais, ses durées et sa partie sont non lus, pas absents.",
        but: "Non documenté pour la version courante — et ce trou est lui-même le fait à connaître.",
        geste: "Lisez l'Avis courant en humain, à son adresse officielle : les deux barrières visent les machines, pas le client. Et votre droit d'accès ne dépend pas de cette page : la demande écrite au Privacy Officer d'Amazon Canada (Toronto) suit son cours, modèles à la page Agir sur mes données."
      },
      {
        recolte: "Selon l'Avis ANTÉRIEUR (remplacé le 1er janvier 2024 — étiqueté, pas la version en vigueur) : l'accès en libre-service de Your Account (nom, adresse, paiements, profil, Prime, historique d'achats) ; le NAS et le permis de conduire figurent parmi les exemples d'information recueillie.",
        vers: "Partage hors vente, selon l'Avis antérieur : filiales, tiers de transaction, fournisseurs, transferts d'entreprise, protection. Transferts hors de la province/du territoire ou hors du Canada encadrés par l'Avis et les lois applicables.",
        but: "Les finalités de l'Avis antérieur ; la version courante peut différer — elle est non lue.",
        geste: "Les droits énoncés à l'Avis antérieur (accès, correction, suppression « to the extent required by applicable law ») s'exercent via Request My Personal Information, le service à la clientèle, ou le Privacy Officer d'Amazon Canada. Aucun délai de réponse n'y est énoncé ; la Loi 25 et la LPRPDE, elles, en portent un — la demande écrite le fait courir."
      }
    ],
    silences: [
      "L'Avis de confidentialité courant est ENTIER non lu (blocage consigné au registre) : c'est le silence le plus large du registre, et il est nommé comme un fait de lecture, pas comblé.",
      "Aucun appel de fermeture dans les Conditions : fermeture « in its sole discretion », sans motif, sans préavis, sans fenêtre de téléchargement des données.",
      "Aucun délai de réponse et aucune durée de conservation chiffrée dans l'Avis antérieur ; aucun droit d'export nommé.",
      "Ni la LPRPDE, ni la Loi 25, ni le Commissariat ne sont nommés dans les documents lus ; le Québec n'y paraît qu'une fois — sa Loi sur la protection du consommateur, au préambule des garanties."
    ]
  }
);

SOPHIA_DESTINATIONS.push(
  {
    id: "pinterest",
    nom: "Pinterest",
    entite: "Pinterest Europe Ltd. (Irlande) pour les résidents hors États-Unis — donc pour le Canada",
    lecture: "4 novembre 2026",
    documents: [
      { titre: "Terms of Service", effet: "en vigueur le 30 avril 2025 ; mise à jour annoncée en vigueur le 12 novembre 2026 (aperçu non lu)" },
      { titre: "Privacy Policy", effet: "en vigueur le 30 avril 2025" }
    ],
    postes: [
      {
        recolte: "Vos épingles et votre activité ; la vérification d'âge peut inclure une estimation faciale et une comparaison à une pièce d'identité gouvernementale.",
        vers: "Pinterest et ses modèles : entraînement de modèles, dont génératifs, sur les épingles « regardless of when Pins were posted » — y compris les épingles anciennes. Transferts autorisés hors de votre pays, y compris aux États-Unis.",
        but: "Entraînement des modèles et fonctionnement du service, selon la politique.",
        geste: "Sachez que les épingles anciennes alimentent aussi l'entraînement : c'est écrit, sans date de début. Vos autres gestes sont à la ligne suivante."
      },
      {
        recolte: "Vos données, à votre demande.",
        vers: "Vous : la politique promet l'accès « in a portable format » ; correction via le profil ; suppression via les paramètres (« Delete your data and account ») ; demandes possibles au DPO.",
        but: "L'exercice de vos droits d'accès, de correction et de suppression.",
        geste: "Aucun délai de réponse n'est promis — mais un refus de demande de droits est appelable par écrit (privacy-support@pinterest.com) : c'est écrit dans la politique, servez-vous-en."
      },
      {
        recolte: "Ce que Pinterest conserve.",
        vers: "Pinterest elle-même : aucun chiffre dans les deux documents — « only so long as we need it » ; après résiliation, conservation pour une « reasonable period » (sauvegarde, archive, audit), et les copies partagées par d'autres peuvent continuer d'être utilisées.",
        but: "Fourniture du service, obligations légales et réglementaires.",
        geste: "Supprimez vos épingles avant de fermer si leur survie vous importe : les copies partagées échappent à la fermeture du compte."
      }
    ],
    silences: [
      "Aucune mention du Canada, du Québec, de la Loi 25, de la LPRPDE ni du Commissariat dans les deux documents (recherches faites : 0 occurrence).",
      "Aucun responsable ni contact canadien nommé dans la politique.",
      "Aucun délai de réponse aux demandes de données ; aucune durée de conservation chiffrée.",
      "Le fait de contrat à connaître : arbitrage contraignant AAA pour le Canadien, SANS opt-out — tempéré seulement par la résolution informelle obligatoire (avis de différend, réponse sous 60 jours) et l'exception des petites créances."
    ]
  },
  {
    id: "reddit",
    nom: "Reddit",
    entite: "Reddit, Inc. (San Francisco) pour tous les utilisateurs — aucune entité canadienne",
    lecture: "4 novembre 2026",
    documents: [
      { titre: "User Agreement", effet: "aucune date d'effet rendue dans l'extraction — silence consigné au registre" },
      { titre: "Privacy Policy", effet: "en vigueur le 16 août 2024 — copie moissonnée le 16 janvier 2025, fraîcheur bornée" }
    ],
    postes: [
      {
        recolte: "Votre contenu et vos identifiants de compte ; les adresses IP collectées.",
        vers: "Reddit et les États-Unis : traitement et stockage aux États-Unis (et possiblement ailleurs), consentement au transfert par l'usage. La licence sur votre contenu est mondiale, perpétuelle et irrévocable, et inclut expressément l'entraînement de modèles d'IA.",
        but: "Fonctionnement du service et entraînement de modèles, selon les documents lus.",
        geste: "Les adresses IP sont supprimées après 100 jours — sauf l'adresse IP de création du compte : c'est écrit. Publiez en tenant compte de la licence : perpétuelle et irrévocable."
      },
      {
        recolte: "Vos données, à votre demande — même sans compte en règle.",
        vers: "Vous : « Privacy rights are for everyone. At Reddit, anyone can request a copy of their data, account deletion, or information about our policies. »",
        but: "L'exercice universel des droits d'accès et de suppression, énoncé dans la politique.",
        geste: "Aucun délai de réponse n'est promis, mais un refus de demande de données est appelable par écrit (redditdatarequests@reddit.com) ; DPO : dpo@reddit.com. Même suspendu, votre demande de copie reste ouverte — c'est la politique qui le dit."
      },
      {
        recolte: "Ce qui survit à la suppression du compte.",
        vers: "Le public : vos publications, commentaires et messages restent visibles après la suppression du compte, sauf si vous les avez supprimés un à un avant. La purge des données, elle, s'amorce dans les 90 jours de la demande.",
        but: "Le fonctionnement des communautés, selon la politique.",
        geste: "L'ordre compte : supprimez votre contenu pièce par pièce AVANT de fermer le compte. Et sachez que les identifiants d'un compte suspendu ou banni peuvent être retenus pour empêcher la création de nouveaux comptes — sans durée chiffrée."
      }
    ],
    silences: [
      "Aucune mention du Canada, du Québec, de la Loi 25, de la LPRPDE ni du Commissariat dans les deux documents (0 occurrence, recherches faites).",
      "Aucun appel de suspension ou de bannissement au contrat (un renvoi au Help Center pour la modération de contenu, seulement).",
      "Aucun délai de réponse aux demandes de données ; aucun format d'export garanti.",
      "Aucune date d'effet rendue pour les conditions ; la politique lue est une copie de janvier 2025 — une révision plus récente éventuelle est non lue."
    ]
  },
  {
    id: "linkedin",
    nom: "LinkedIn (groupe Microsoft)",
    entite: "LinkedIn Corporation pour les résidents hors « Designated Countries » — donc pour le Canada ; Microsoft Corporation est nommée affiliée",
    lecture: "4 novembre 2026",
    documents: [
      { titre: "User Agreement", effet: "en vigueur le 3 novembre 2025" },
      { titre: "Privacy Policy", effet: "aucune date d'effet ni de mise à jour rendue dans l'extraction — silence consigné au registre" }
    ],
    postes: [
      {
        recolte: "Votre profil, votre contenu et votre activité professionnelle.",
        vers: "Les affiliés, dont Microsoft ; les clients Premium peuvent recevoir un export limité de votre profil, sauf votre opt-out ; traitement à l'intérieur et à l'extérieur des États-Unis. L'entraînement de modèles d'IA est nommé parmi les usages de la politique.",
        but: "Le service, les usages des affiliés et l'entraînement de modèles, selon les documents lus.",
        geste: "Exercez l'opt-out de l'export du profil par les clients Premium si vous ne voulez pas de cet usage : il est prévu au document."
      },
      {
        recolte: "Vos données, à votre demande.",
        vers: "Vous : la politique (§4.2) énonce la copie de vos données personnelles et des données fournies en forme lisible par machine (portabilité), la correction, l'opposition et la suppression.",
        but: "L'exercice de vos droits, « in accordance with applicable laws » — sans délai de réponse promis.",
        geste: "Le piège est écrit au contrat (§3.2) : LinkedIn « is not a storage service » et n'a aucune obligation de vous fournir une copie de votre contenu hors ce que la loi et la politique prévoient. Gardez votre propre copie de ce qui compte — avant tout compte restreint."
      },
      {
        recolte: "Ce que LinkedIn conserve, et ses chiffres — rares dans le registre.",
        vers: "LinkedIn elle-même : conservation tant que le compte est ouvert ; à la fermeture, les données cessent « generally » d'être visibles « within 24 hours » et sont « generally » supprimées « within 30 days ».",
        but: "Fourniture du service ; exceptions écrites : obligations légales, conformité, différends, sécurité, prévention de la fraude — dont la rétention des données d'un compte restreint pour violation.",
        geste: "Un compte restreint qui se ferme ne doit pas tenir la suppression à 30 jours pour acquise : l'exception est écrite. Le contenu partagé reste visible après fermeture, et les copies des autres membres échappent au contrôle de LinkedIn."
      }
    ],
    silences: [
      "Aucune mention du Canada, du Québec, de la Loi 25, de la LPRPDE ni du Commissariat dans les deux documents (0 occurrence, recherches faites).",
      "Aucune date affichée pour la politique dans l'extraction rendue.",
      "Aucun appel de suspension écrit en procédure : deux renvois, aucun droit, délai ni procédure.",
      "Aucun délai de réponse aux demandes d'accès, de copie ou de suppression."
    ]
  },
  {
    id: "twitch",
    nom: "Twitch (groupe Amazon)",
    entite: "Twitch Interactive, Inc. (Delaware) pour un utilisateur au Canada — aucune entité canadienne nommée",
    lecture: "4 novembre 2026",
    documents: [
      { titre: "Terms of Service", effet: "date affichée : « Last modified on 08/12/2026 », telle qu'affichée, sans interprétation du format" },
      { titre: "Privacy Notice", effet: "même date affichée : « Last modified on 08/12/2026 »" }
    ],
    postes: [
      {
        recolte: "Le catalogue de collecte, poste par poste.",
        vers: "LE REGISTRE NE LE DÉTAILLE PAS : les documents ont été lus au navigateur réel et archivés en résumés fidèles structurés ; l'extraction du registre ne porte pas de catalogue de collecte poste par poste pour Twitch. Ce qui est documenté, ce sont vos droits — ligne suivante.",
        but: "Non documenté poste par poste dans l'extraction du registre.",
        geste: "Ce trou est dit plutôt que comblé : pour le détail de la collecte Twitch, l'Avis de confidentialité officiel reste la source — et le registre ne présente jamais un résumé comme un texte intégral."
      },
      {
        recolte: "Vos données, à l'exercice de vos droits selon les lois de votre région.",
        vers: "Vous : accès ou copie de certaines informations, mise à jour, suppression de certaines informations, transfert à un tiers fournisseur (portabilité) — via les paramètres du compte, la page des choix de confidentialité et la page de suppression de compte.",
        but: "L'exercice des droits énoncés dans l'Avis : opposition au marketing direct (profilage compris), restriction du traitement ou de la divulgation, retrait du consentement.",
        geste: "Plainte possible auprès de l'autorité de protection des données de votre pays de résidence — au Québec, la Commission d'accès à l'information. Borne écrite : aucun délai chiffré pour les demandes de droits ; le seul délai de l'Avis (répondre aux questions en 30 jours, « s'efforce ») n'est pas un délai de droits."
      },
      {
        recolte: "Ce que Twitch conserve.",
        vers: "Twitch elle-même : aucune durée chiffrée — conservation aussi longtemps que nécessaire (services, obligations légales, litiges, accords, intérêts) ; à la fermeture, suppression des informations que Twitch n'est pas tenue ou autorisée à conserver.",
        but: "Les finalités de l'Avis.",
        geste: "Exportez via les paramètres du compte ce que vous voulez garder avant une fermeture : aucune fenêtre de données après fermeture n'est écrite."
      }
    ],
    silences: [
      "Le Canada n'existe pas dans les deux documents (recherches « Canada », « Quebec », « PIPEDA » sans résultat) ; ni la Loi 25, ni la LPRPDE, ni le Commissariat ne sont nommés.",
      "Aucun appel écrit au contrat, et aucune notification garantie pour le Canada : la notification du motif d'une mesure n'est garantie qu'aux consommateurs UE/EEE, Royaume-Uni et Suisse.",
      "Aucun chiffre de conservation ni de délai d'exécution des demandes de droits.",
      "Lecture bornée : résumés fidèles structurés au navigateur réel — les textes intégraux n'ont pas été reproduits dans l'archive du registre."
    ]
  },
  {
    id: "whatsapp",
    nom: "WhatsApp (groupe Meta)",
    entite: "WhatsApp LLC (Menlo Park) pour les utilisateurs hors Région européenne et hors Royaume-Uni — donc pour le Canada",
    lecture: "4 novembre 2026",
    documents: [
      { titre: "Terms of Service", effet: "en vigueur le 4 janvier 2021 — copie moissonnée le 20 octobre 2026, fraîcheur bornée" },
      { titre: "Privacy Policy", effet: "aucune date d'effet affichée dans l'extraction rendue — copie moissonnée le 3 juin 2026, fraîcheur bornée" }
    ],
    postes: [
      {
        recolte: "Vos messages.",
        vers: "Vos appareils d'abord : les messages livrés sont supprimés des serveurs — ils vivent sur l'appareil, sous chiffrement de bout en bout. Un message non livrable est conservé chiffré « for up to 30 days » le temps d'essayer de le livrer, puis supprimé ; les médias retransmis sont conservés temporairement, chiffrés.",
        but: "La livraison des messages — le seul chiffre de conservation de la politique.",
        geste: "Le reste n'est pas chiffré : métadonnées, journaux et données de compte sont conservés « for as long as necessary », au cas par cas. Ce qui vous protège ici, c'est le chiffrement des contenus — pas une durée pour tout le reste."
      },
      {
        recolte: "Les informations du compte et de l'usage.",
        vers: "Le groupe Meta : WhatsApp est membre des Meta Companies — réception et partage d'informations dans le groupe (infrastructure, sécurité, personnalisation, publicités pertinentes sur les autres produits Meta). Transferts mondiaux, États-Unis nommés.",
        but: "Les finalités de groupe écrites dans la politique — y compris des publicités pertinentes sur les AUTRES produits Meta, pas dans WhatsApp.",
        geste: "Le régime WhatsApp n'est pas celui de Facebook/Instagram : au sein du même groupe, les conditions diffèrent — lisez la destination Meta séparément. Ici, le geste de données est à la ligne suivante."
      },
      {
        recolte: "Vos informations de compte, à votre demande.",
        vers: "Vous : l'outil intégré Request Account Info (Settings > Account) donne accès et portabilité — sans délai de production énoncé. La suppression du compte (« delete my account ») supprime des serveurs les messages non livrés, les informations de compte, la photo de profil, l'appartenance aux groupes et l'historique des messages.",
        but: "L'exercice de vos droits d'accès, de portabilité et de suppression.",
        geste: "Sachez ce que la suppression n'efface pas : ni les informations des groupes que vous avez créés, ni les copies que vos correspondants détiennent. Et le fait de contrat : arbitrage contraignant visant nommément le Canada, avec un opt-out écrit de 30 jours — un geste daté, à ne pas laisser passer."
      }
    ],
    silences: [
      "Aucun appel de suspension ou de bannissement dans les conditions (« anytime for any reason », sans voie d'appel écrite).",
      "Aucun délai d'export pour Request Account Info.",
      "Aucune durée de conservation chiffrée hors les 30 jours des messages non livrés.",
      "Aucune section canadienne dans la politique ; ni le Québec, ni la Loi 25, ni la LPRPDE, ni le Commissariat ne sont nommés. Dates bornées par la fraîcheur des copies lues."
    ]
  }
);

SOPHIA_DESTINATIONS.push(
  {
    id: "telegram",
    nom: "Telegram",
    entite: "Aucune partie contractante nommée aux conditions ; la politique nomme l'opérateur : Telegram Messenger Inc. (sociétés du groupe : Telegram Group Inc et Telegraph Inc., Îles Vierges britanniques ; Telegram FZ-LLC, Dubaï)",
    lecture: "4 novembre 2026",
    documents: [
      { titre: "Terms of Service", effet: "aucune date d'effet ni de mise à jour affichée" },
      { titre: "Privacy Policy", effet: "pas de date d'effet en tête ; journal des modifications tenu du 25 mars 2019 au 21 août 2026" }
    ],
    postes: [
      {
        recolte: "Vos conversations infonuagiques (cloud chats) et les métadonnées de sécurité.",
        vers: "Les centres de données de Telegram : les cloud chats sont stockés chiffrés, clés réparties entre plusieurs centres de juridictions différentes ; les secret chats ne sont pas stockés. Le lieu de stockage n'est énoncé que pour les inscriptions Royaume-Uni/EEE (Pays-Bas) — pour un Canadien, il n'est pas énoncé.",
        but: "Fourniture du service infonuagique ; les métadonnées de sécurité servent la lutte contre le spam et les abus.",
        geste: "Pour ce qui ne doit pas vivre sur des serveurs : les secret chats, non stockés. Pour le reste, vos droits sont à la ligne des demandes ci-dessous."
      },
      {
        recolte: "Les métadonnées collectées pour la sécurité (adresse IP, appareils et applications utilisées, historique des changements de nom d'utilisateur).",
        vers: "Telegram, pour la sécurité : conservées « 12 months maximum » si collectées. Divulgation aux forces de l'ordre bornée et écrite : adresse IP et numéro de téléphone seulement, sur ordre judiciaire valide confirmant un suspect criminel, après analyse juridique — avec rapport de transparence trimestriel. Aucune donnée de contenu n'est promise aux autorités.",
        but: "Sécurité et lutte contre le spam (§5.2 de la politique).",
        geste: "Le seuil écrit vous protège : sans ordre valide, pas de divulgation de ces deux identifiants. Deux autres chiffres écrits : les messages supprimés des supergroupes sont conservés 48 heures (panneau des administrateurs), et un compte inactif se détruit automatiquement après 18 mois sans connexion — période réglable dans vos paramètres."
      },
      {
        recolte: "Vos données, à votre demande (§9.1 de la politique).",
        vers: "Vous : copie de vos données personnelles et transmission à un autre responsable (portabilité formulée), suppression ou modification, restriction ou opposition, correction — à demander au soutien (coordonnées de la section 12).",
        but: "L'exercice des droits reconnus « under applicable data protection legislation, in certain circumstances ».",
        geste: "Aucun délai de réponse et aucun outil d'export intégré ne sont promis : la demande écrite, datée, est votre instrument — et votre reçu (modèles à la page Agir sur mes données). La suppression de compte, elle, est intégrale et irréversible via la page de désactivation : « all messages, media, contacts and every other piece of data » du nuage."
      }
    ],
    silences: [
      "Aucune loi applicable, aucun for, aucune entité aux conditions : vide contractuel total sur le règlement des différends — ni protection écrite, ni imposition étrangère.",
      "Aucun appel du bannissement : la seule voie écrite (@Spambot, politique §5.3) vise la limitation pour spam, pas le bannissement.",
      "Aucun délai de réponse aux demandes de droits ; aucun outil d'export nommé.",
      "Le Canada, le Québec, la Loi 25, la LPRPDE et le Commissariat ne sont nommés dans aucun des deux documents."
    ]
  },
  {
    id: "life360",
    nom: "Life360 (suivi familial)",
    entite: "Life360, Inc. (Delaware, San Francisco) ; filiales Tile et Jiobit incluses aux Conditions",
    lecture: "4 novembre 2026",
    documents: [
      { titre: "Terms of Service (EN)", effet: "dernière mise à jour affichée : 24 août 2026 ; version FR affichée au 14 avril 2026 — en retard sur l'EN, et l'anglais prévaut" },
      { titre: "Privacy Policy (EN)", effet: "dernière modification affichée : 26 août 2026" }
    ],
    postes: [
      {
        recolte: "Votre géolocalisation précise et vos données de conduite — le cœur du service. La détection de conduite relève les comportements « potentiellement dangereux » (téléphone au volant, vitesse élevée, freinage brusque, accélération rapide) et les partage automatiquement avec l'ensemble du Cercle (centre d'aide, lu au registre).",
        vers: "Les partenaires : la politique donne aux partenaires une licence d'utiliser la géolocalisation précise « for their own advertising and monetization purposes » (§VIII.A, confirmé mot pour mot au registre) ; le score de conduite Arity est « set to on by default » (page Trusted Partners) ; un canal agrégé sert notamment à « help insurers… ».",
        but: "Publicité et monétisation des partenaires, produits d'assurance et de données de circulation (« Traffic & Retail Insights ») — les finalités sont écrites, pas cachées : elles se lisent, donc elles se choisissent.",
        geste: "Le retrait des partages partenaires passe par « Your Privacy Choices » (« Trusted Partners », « Traffic & Retail Insights ») ; les demandes de données vont à privacy@life360.com. Et sachez le réglage par défaut : Arity est activé d'office — le couper est un geste, pas un état."
      },
      {
        recolte: "Votre historique de localisation et vos événements de conduite.",
        vers: "Life360, sans durée chiffrée : la politique énonce un principe (« as long as you use our Products or Services or as otherwise necessary… »), aucun chiffre.",
        but: "Fourniture du service et des historiques du Cercle.",
        geste: "Le choix réel, documenté des deux côtés : il n'existe AUCUN moyen de supprimer sélectivement l'historique de conduite en gardant le compte (page d'aide) — mais supprimer le compte « will permanently delete all history and driving events » (§X.D des Conditions), définitivement et sans retour. Tout ou rien : c'est écrit, des deux bords."
      },
      {
        recolte: "Vos données, à votre demande d'accès.",
        vers: "Vous : « Request Your Personal Information » (politique, §V.A) — avec la limite écrite que l'information fournie par ces liens « does not include technical information ». Aucun délai de réponse énoncé.",
        but: "L'exercice de vos droits d'accès et d'examen.",
        geste: "Demande écrite à privacy@life360.com, datée : le délai de la Loi 25 court à partir d'elle, même si la politique n'en promet aucun."
      }
    ],
    silences: [
      "Politique : « Canada » — 0 occurrence dans le texte rendu ; aucune durée de conservation chiffrée dans les deux documents.",
      "Aucun appel écrit aux Conditions contre une suspension ou une résiliation.",
      "Aucun droit d'explication d'une décision automatisée dans les deux documents lus (le score de conduite relève d'autres documents, incorporés par référence et non lus dans cette passe).",
      "La présence unique du registre, en sens inverse : les Conditions écartent nommément leur propre régime d'arbitrage pour le Québec (« prohibited by Quebec's Consumer Protection Act… do not apply to Members in Quebec, Canada », §XVIII) — le seul texte lu qui le fasse. Et la version française des Conditions est en retard sur l'anglaise, qui prévaut."
    ]
  },
  {
    id: "anthropic",
    nom: "Anthropic — Claude",
    entite: "Anthropic, PBC (San Francisco) ; Anthropic Ireland, Limited pour l'EEE, le Royaume-Uni et la Suisse",
    lecture: "28 novembre 2026",
    documents: [
      { titre: "Consumer Terms of Service", effet: "aucune date d'effet ni de mise à jour affichée dans le texte rendu" },
      { titre: "Privacy Policy", effet: "aucune date d'effet rendue en tête de l'extraction ; supplément régional Canada intégré au §11" }
    ],
    postes: [
      {
        recolte: "Vos Materials : ce que vous écrivez et téléversez dans les conversations, et le Feedback (noter une sortie range la conversation entière dans le Feedback).",
        vers: "Anthropic : « We may use Materials to provide, maintain, and improve the Services and to develop other products and services, including training our models » — SAUF si vous refusez l'entraînement dans vos paramètres de compte. Après ce refus, restent utilisables : le Feedback fourni et les Materials signalés pour examen de sécurité. Le Feedback, lui, est utilisable « however we choose », sans obligation ni paiement.",
        but: "Fourniture, amélioration et entraînement des modèles — avec un interrupteur écrit, ce qui n'est pas la norme du registre.",
        geste: "L'opt-out d'entraînement se fait dans les paramètres du compte : c'est le geste documenté, faites-le avant les conversations sensibles, pas après. Et sachez que noter une sortie verse la conversation au Feedback."
      },
      {
        recolte: "Les informations techniques automatiques : identifiants publicitaires et probabilistes ; données de vérification pouvant inclure des modèles de géométrie faciale (données biométriques selon certaines juridictions).",
        vers: "Anthropic ; le seul partage publicitaire documenté vise le marketing des produits d'Anthropic elle-même, avec opt-out et respect des signaux Global Privacy Control. Deux énoncés écrits : pas de publicité sur les Services ; « Anthropic does not “sell” your personal data ».",
        but: "Fonctionnement, vérification d'identité et marketing de ses propres produits.",
        geste: "Activez le Global Privacy Control dans votre navigateur (l'audit de surface de cette page le vérifie) : Anthropic déclare le respecter pour son marketing."
      },
      {
        recolte: "Vos conversations supprimées et vos demandes de droits.",
        vers: "Suppression : retrait immédiat de l'historique, suppression automatique des systèmes dorsaux dans les 30 jours. Droits (§4 de la politique) : savoir, accès et portabilité, suppression, correction, objection (dont le profilage), restriction, retrait du consentement, plainte à l'autorité de votre lieu de résidence.",
        but: "L'exercice de vos droits ; réponse promise « dans le délai de la loi qui s'applique à vous » — aucun délai propre au Canada n'est écrit.",
        geste: "Un refus de demande de droits est appelable par courriel (privacy@anthropic.com). Borne écrite : le droit d'accès/portabilité est énoncé sans outil d'export nommé au corps de la politique — la demande écrite reste l'instrument sûr."
      },
      {
        recolte: "Le supplément Canada de la politique (§11) — le seul supplément « droits » nord-américain du document.",
        vers: "Hors Canada : le supplément reconnaît et fait accepter, par la fourniture des données, des transferts hors du Canada — traitement et stockage à l'étranger, États-Unis compris, où les lois « may be less stringent » et où un processus légal peut forcer la divulgation.",
        but: "Consentement et transferts, encadrés par le supplément ; retrait du consentement possible en tout temps, sous réserve des restrictions légales ou contractuelles et d'un avis raisonnable.",
        geste: "Le retrait du consentement est votre geste écrit au supplément : il s'exerce, daté, auprès du contact unique (privacy@anthropic.com)."
      }
    ],
    silences: [
      "Le Québec n'est jamais nommé ni distingué du Canada ; le supplément Canada ne nomme ni la LPRPDE/PIPEDA, ni la Loi 25, ni la Commission d'accès à l'information, ni le Commissariat.",
      "Aucune date d'effet affichée — ni dans les Conditions ni en tête de la politique rendue : la version acceptée n'est pas datable depuis le texte.",
      "Aucun outil d'export nommé dans la politique ; aucune procédure d'appel de suspension au corps des Conditions (l'appel vit au centre d'aide).",
      "Aucune durée de conservation chiffrée générale hors les 30 jours dorsaux des conversations supprimées."
    ]
  },
  {
    id: "openai",
    nom: "OpenAI — ChatGPT",
    entite: "OpenAI OpCo, LLC (Delaware, San Francisco) — aucune entité canadienne",
    lecture: "28 novembre 2026",
    documents: [
      { titre: "Terms of Use", effet: "en vigueur le 1er janvier 2026" },
      { titre: "Privacy Policy (version « US Privacy Policy » servie)", effet: "aucune date d'effet rendue dans l'extraction" }
    ],
    postes: [
      {
        recolte: "Votre Content : ce que vous écrivez et téléversez (Inputs), et les sorties (Outputs) — vous conservez la propriété des Inputs et possédez les Outputs, qu'OpenAI vous cède.",
        vers: "OpenAI : « We may use Content to provide, maintain, develop, and improve our Services » — entraînement compris, SAUF refus de votre part. Le Feedback est utilisable « without restriction or compensation ».",
        but: "Fourniture, développement et amélioration des services, selon les documents lus.",
        geste: "Le refus de l'entraînement passe par les contrôles de données du compte (politique, §5) et l'article du centre d'aide lié aux Conditions — avec la borne écrite : ce refus peut limiter la capacité des services à traiter votre cas d'usage précis. Faites-le en connaissance de cause, avant les conversations sensibles."
      },
      {
        recolte: "Vos données, à l'export ou à la suppression.",
        vers: "Vous : l'export de l'historique et des données ChatGPT est nommé dans la politique (§5), via les contrôles du compte — sans délai d'exécution chiffré. Suppression : les données supprimées sont retirées des systèmes dans les 30 jours (exceptions écrites : contenu banni, obligation légale, transactions financières, journal d'audit de la demande) ; les Temporary Chats sont supprimés automatiquement dans les 30 jours.",
        but: "L'exercice de vos droits d'export et de suppression.",
        geste: "Pour une conversation qui ne doit pas vivre : Temporary Chat, supprimé automatiquement dans les 30 jours. Pour le reste : exportez avant de supprimer — la copie chez vous est datée et gardée."
      },
      {
        recolte: "Les informations vous concernant que vous voulez corriger.",
        vers: "OpenAI, via privacy.openai.com ou dsar@openai.com : la politique (§6) y reçoit les demandes de correction ou de retrait d'informations inexactes sur vous, examinées selon la loi applicable et les capacités techniques des modèles.",
        but: "Vos droits (§6) : accès, rectification, suppression, restriction, portabilité, retrait du consentement, plainte à l'autorité locale — via le compte, privacy.openai.com ou dsar@openai.com.",
        geste: "La demande écrite à dsar@openai.com est l'instrument daté ; la borne est écrite aussi : la correction dans un modèle a des limites techniques que la politique nomme au lieu de les promettre."
      }
    ],
    silences: [
      "Aucun régime Canada dans aucun des deux documents ; le seul régime régional nommé de la politique vise les États américains.",
      "Aucune date d'effet rendue pour la politique dans l'extraction.",
      "Aucune durée de conservation générale chiffrée hors les 30 jours (suppressions et Temporary Chats) : pour le reste, un principe (« only as long as we need »).",
      "Le fait de contrat à connaître : arbitrage final et contraignant obligatoire (NAM) — avec un opt-out écrit de 30 jours, précédé d'une résolution informelle de 60 jours."
    ]
  }
);
