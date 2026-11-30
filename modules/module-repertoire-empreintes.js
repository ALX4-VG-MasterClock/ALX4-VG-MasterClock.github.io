/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Répertoire public des empreintes.
 * Directive d'Alex du 30 novembre 2026, 11 h 31 : « tout le monde peut
 * venir déposer ses SHA-256 ou 512, peu importe le format, pour créer
 * une preuve publique — au lieu de publier ça sur un profil Facebook,
 * le vrai endroit c'est le Web ; on publie rien d'eux, on publie
 * seulement le SHA-256 ; on peut tous collaborer ; nous on cumule
 * juste des SHA-256, on cumule rien de l'identité — on devient comme
 * leur trace publique. »
 *
 * LE MÉCANISME, exactement :
 * — Le répertoire est un fichier chaîné : assets/repertoire-empreintes.jsonl,
 *   une entrée par ligne : {seq, algo, empreinte, date, etiquette, source,
 *   prev, sceau}. Le sceau d'une entrée se calcule ainsi :
 *     canonique = JSON.stringify({seq, algo, empreinte, date, etiquette,
 *                 source}) — les clés dans cet ordre, sans espaces ;
 *     sceau = SHA-256(prev + canonique), prev de la première entrée =
 *   « GENESE », puis le sceau de l'entrée précédente.
 *   La RACINE du répertoire est le sceau de sa dernière entrée (sa tête).
 * — La lecture est 100 % locale : ce module charge le fichier du
 *   répertoire depuis la même origine, le recalcule au complet et
 *   affiche le verdict (MATCH ou le premier seq en ÉCART). La recherche
 *   et le calcul d'empreinte d'un dépôt se font sur l'appareil du
 *   visiteur (WebCrypto) ; aucun fichier, aucun texte, aucune empreinte
 *   calculée ici ne quitte l'appareil.
 * — Le dépôt public réel passera par le service de dépôt spécifié à
 *   part (spec-repertoire-public-empreintes-20261130.md), déployé sur
 *   décision d'Alex seulement. En attendant, ce module produit le
 *   « bon de dépôt » — la pièce du déposant — et offre une DÉMONSTRATION
 *   locale du versement, étiquetée comme telle, stockée dans le
 *   navigateur seulement, dans une chaîne séparée (genèse
 *   « GENESE-DEMO ») qui ne se mélange jamais au registre public.
 *
 * ADDENDA du 30 novembre 2026 (décisions d'Alex, 11 h 43–11 h 44 —
 * les six idées retenues toutes, et la sauvegarde Wayback) :
 * — LE REÇU DE DÉPÔT PORTABLE : pour toute entrée chaînée (une entrée
 *   fondatrice du registre public, ou un versement de la démonstration
 *   locale), ce module compose un reçu texte structuré qui porte le
 *   CHEMIN DE PREUVE complet : l'empreinte, l'algo, la date, le prev
 *   et la forme canonique de l'entrée, son sceau, la liste des sceaux
 *   de la chaîne de la genèse à la tête, et la TÊTE de la chaîne au
 *   moment de l'émission. Le reçu se revérifie HORS LIGNE, contre la
 *   racine publiée : (1) SHA-256(prev + canonique) doit redonner le
 *   sceau de l'entrée ; (2) chaque prev de la liste doit égaler le
 *   sceau de l'entrée précédente, depuis la genèse ; (3) la dernière
 *   tête doit égaler la racine publiée du répertoire.
 * — LE DÉPÔT PAR LOT : une liste d'empreintes (une par ligne, formats
 *   validés 64/128/40 hexadécimaux) produit UN bon de lot : les
 *   empreintes triées, leur SOUS-RACINE DE MERKLE (feuilles = les
 *   empreintes triées ; nœuds = SHA-256(hex du gauche + hex du
 *   droite) ; niveau impair = dernier élément dupliqué ; lot d'une
 *   seule empreinte = cette empreinte même) et UNE entrée chaînée
 *   unique dans la chaîne de démonstration, dont l'empreinte est la
 *   sous-racine. Une empreinte invalide refuse le lot entier, et elle
 *   est nommée (ligne, valeur, motif) — jamais de versement partiel.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

(function () {
  "use strict";

  var URL_REGISTRE = "assets/repertoire-empreintes.jsonl";
  var CLE_DEMO = "sophia-repertoire-demo-v1";
  var GENESE = "GENESE";
  var GENESE_DEMO = "GENESE-DEMO";
  var ETIQUETTE_MAX = 60;

  /* ------------------------------------------------------------------ */
  /* Hachage (WebCrypto — navigateur et Node ≥ 19).                     */
  /* ------------------------------------------------------------------ */

  function versHex(buffer) {
    return Array.prototype.map.call(new Uint8Array(buffer), function (b) {
      return ("0" + b.toString(16)).slice(-2);
    }).join("");
  }

  function hacherOctets(octets, algo) {
    var nom = algo === "SHA-512" ? "SHA-512" : "SHA-256";
    return crypto.subtle.digest(nom, octets).then(versHex);
  }

  function hacherTexte(texte, algo) {
    return hacherOctets(new TextEncoder().encode(texte), algo);
  }

  function sha256Texte(texte) { return hacherTexte(texte, "SHA-256"); }

  /* ------------------------------------------------------------------ */
  /* La chaîne du répertoire.                                           */
  /* ------------------------------------------------------------------ */

  function canonique(e) {
    return JSON.stringify({
      seq: e.seq, algo: e.algo, empreinte: e.empreinte,
      date: e.date, etiquette: e.etiquette, source: e.source
    });
  }

  function calculerSceau(prev, e) {
    return sha256Texte(prev + canonique(e));
  }

  function analyserRegistre(texte) {
    return texte.split("\n").filter(function (l) { return l.trim() !== ""; })
      .map(function (l) { return JSON.parse(l); });
  }

  /* Revérifie la chaîne au complet : liaison prev et sceau de chaque
   * entrée. Retourne {ok, racine, erreurs:[{seq, motif}]}. */
  function verifierRegistre(entrees) {
    var prev = GENESE;
    var erreurs = [];
    var chaine = Promise.resolve();
    entrees.forEach(function (e, i) {
      chaine = chaine.then(function () {
        if (e.seq !== i) { erreurs.push({ seq: e.seq, motif: "seq attendu " + i }); }
        if (e.prev !== prev) { erreurs.push({ seq: e.seq, motif: "prev ne suit pas la tête précédente" }); }
        return calculerSceau(prev, e).then(function (s) {
          if (s !== e.sceau) { erreurs.push({ seq: e.seq, motif: "sceau recalculé ≠ sceau inscrit" }); }
          prev = e.sceau;
        });
      });
    });
    return chaine.then(function () {
      return { ok: erreurs.length === 0, racine: prev, erreurs: erreurs };
    });
  }

  function racine(entrees) {
    return entrees.length ? entrees[entrees.length - 1].sceau : GENESE;
  }

  /* ------------------------------------------------------------------ */
  /* Recherche.                                                         */
  /* ------------------------------------------------------------------ */

  function normaliserEmpreinte(s) {
    return String(s || "").trim().toLowerCase().replace(/\s+/g, "");
  }

  function chercher(entrees, empreinte) {
    var cible = normaliserEmpreinte(empreinte);
    if (!cible) { return null; }
    for (var i = 0; i < entrees.length; i++) {
      if (normaliserEmpreinte(entrees[i].empreinte) === cible) { return entrees[i]; }
    }
    return null;
  }

  /* ------------------------------------------------------------------ */
  /* Préparer un dépôt : empreinte locale + bon de dépôt.               */
  /* ------------------------------------------------------------------ */

  function bornerEtiquette(s) {
    return String(s || "").replace(/[\r\n]+/g, " ").trim().slice(0, ETIQUETTE_MAX);
  }

  function composerBonDepot(d) {
    var lignes = [
      "BON DE DÉPÔT — Répertoire public des empreintes (SoPHIa)",
      "Algorithme : " + d.algo,
      "Empreinte  : " + d.empreinte,
      "Date       : " + d.date,
      "Étiquette  : " + (d.etiquette || "(aucune)")
    ];
    return lignes.join("\n");
  }

  /* ------------------------------------------------------------------ */
  /* Le reçu de dépôt portable — le chemin de preuve complet.           */
  /* `entrees` est la chaîne entière qui contient `entree` (le registre */
  /* public, ou la chaîne de démonstration). Le reçu se revérifie hors  */
  /* ligne contre la racine publiée de cette chaîne.                    */
  /* ------------------------------------------------------------------ */

  function composerRecu(nomChaine, entrees, entree, dateEmission) {
    var genese = nomChaine.indexOf("démonstration") !== -1 ? GENESE_DEMO : GENESE;
    var tete = entrees && entrees.length ? entrees[entrees.length - 1].sceau : genese;
    var lignes = [
      "REÇU DE DÉPÔT — RÉPERTOIRE PUBLIC DES EMPREINTES (SoPHIa)",
      "==============================================================",
      "Chaîne           : " + nomChaine,
      "Empreinte        : " + entree.empreinte,
      "Algorithme       : " + entree.algo,
      "Date du dépôt    : " + entree.date,
      "Étiquette        : " + (entree.etiquette || "(aucune)"),
      "Source           : " + entree.source,
      "Entrée nº        : " + entree.seq,
      "Prev             : " + entree.prev,
      "Entrée canonique : " + canonique(entree),
      "Sceau de l'entrée : " + entree.sceau,
      "Tête de la chaîne au moment de l'émission : " + tete,
      "Émis le          : " + dateEmission,
      "",
      "CHAÎNE DE PREUVE — de la genèse à la tête :"
    ];
    (entrees || []).forEach(function (e) {
      lignes.push("  nº " + e.seq + " · prev " + e.prev + " · sceau " + e.sceau);
    });
    lignes.push("");
    lignes.push("VÉRIFICATION HORS LIGNE — trois pas, sans le site :");
    lignes.push("1) Recalcule SHA-256(Prev + Entrée canonique) : tu dois retomber");
    lignes.push("   sur le Sceau de l'entrée inscrit ci-dessus.");
    lignes.push("2) Suis la chaîne de preuve : le prev de chaque entrée doit égaler");
    lignes.push("   le sceau de l'entrée précédente, en partant de la genèse");
    lignes.push("   (« " + genese + " »).");
    lignes.push("3) La tête finale doit égaler la racine publiée du répertoire.");
    lignes.push("   Si les trois pas tiennent, l'entrée figure dans la chaîne,");
    lignes.push("   sous ce sceau, sans altération — des années plus tard, avec");
    lignes.push("   n'importe quelle copie du répertoire, même sans ce site.");
    lignes.push("");
    lignes.push("CE QUE CE REÇU PROUVE : l'existence de l'entrée, chaînée à cette");
    lignes.push("date, et son intégrité. CE QU'IL NE PROUVE PAS : la vérité du");
    lignes.push("contenu derrière l'empreinte, ni la propriété à lui seul — une");
    lignes.push("empreinte ne contient ni le contenu, ni la personne.");
    if (nomChaine.indexOf("démonstration") !== -1) {
      lignes.push("");
      lignes.push("BORNE — DÉMONSTRATION LOCALE : ce reçu vaut pour la chaîne de");
      lignes.push("démonstration, sur cet appareil seulement. Sa « racine » est la");
      lignes.push("tête de cette chaîne locale — PAS la racine du registre public.");
      lignes.push("Il montre la forme exacte du reçu d'une inscription publique.");
    }
    return lignes.join("\n");
  }

  /* ------------------------------------------------------------------ */
  /* Démonstration locale du versement (chaîne séparée, navigateur).    */
  /* ------------------------------------------------------------------ */

  function chargerDemo() {
    try {
      var brut = localStorage.getItem(CLE_DEMO);
      return brut ? JSON.parse(brut) : [];
    } catch (e) { return []; }
  }

  function sauverDemo(entrees) {
    try { localStorage.setItem(CLE_DEMO, JSON.stringify(entrees)); } catch (e) {}
  }

  function verserDemo(d) {
    var entrees = chargerDemo();
    var prev = entrees.length ? entrees[entrees.length - 1].sceau : GENESE_DEMO;
    var e = {
      seq: entrees.length, algo: d.algo, empreinte: normaliserEmpreinte(d.empreinte),
      date: d.date, etiquette: bornerEtiquette(d.etiquette),
      source: "Démonstration locale — sur cet appareil seulement"
    };
    return calculerSceau(prev, e).then(function (sceau) {
      e.prev = prev; e.sceau = sceau;
      entrees.push(e); sauverDemo(entrees);
      return e;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Le dépôt par lot — plusieurs empreintes, une seule entrée.         */
  /* Règle de la sous-racine de Merkle, dite sur la page : feuilles =   */
  /* les empreintes TRIÉES (ordre lexicographique) ; chaque nœud =      */
  /* SHA-256(hex du gauche + hex du droite) ; si un niveau compte un    */
  /* nombre impair d'éléments, le dernier est DUPLIQUÉ ; un lot d'une   */
  /* seule empreinte a pour sous-racine cette empreinte même.           */
  /* ------------------------------------------------------------------ */

  var LONGUEURS_EMP = { 64: "SHA-256", 128: "SHA-512", 40: "SHA-1" };

  function analyserLot(texte) {
    var valides = [];
    var invalides = [];
    String(texte || "").split("\n").forEach(function (brut, i) {
      var v = normaliserEmpreinte(brut);
      if (!v) { return; }
      if (!/^[0-9a-f]+$/.test(v)) {
        invalides.push({ ligne: i + 1, valeur: brut.trim(), motif: "caractères non hexadécimaux" });
      } else if (!LONGUEURS_EMP[v.length]) {
        invalides.push({ ligne: i + 1, valeur: brut.trim(), motif: "longueur " + v.length + " — aucun format reconnu (64, 128 ou 40)" });
      } else {
        valides.push(v);
      }
    });
    return { empreintes: valides, invalides: invalides };
  }

  function niveauMerkle(elements) {
    if (elements.length === 1) { return Promise.resolve(elements[0]); }
    var paires = [];
    for (var i = 0; i < elements.length; i += 2) {
      var g = elements[i];
      var d = i + 1 < elements.length ? elements[i + 1] : elements[i];
      paires.push(sha256Texte(g + d));
    }
    return Promise.all(paires).then(niveauMerkle);
  }

  function racineMerkleLot(empreintes) {
    var triees = empreintes.slice().sort();
    if (!triees.length) { return Promise.resolve(null); }
    return niveauMerkle(triees);
  }

  function composerBonLot(lot) {
    var lignes = [
      "BON DE LOT — Répertoire public des empreintes (SoPHIa)",
      "==============================================================",
      "Empreintes au lot : " + lot.empreintesTriees.length,
      "Date              : " + lot.date,
      "Étiquette         : " + (lot.etiquette || "(aucune)"),
      "",
      "Empreintes du lot (triées — l'ordre des feuilles de l'arbre) :"
    ];
    lot.empreintesTriees.forEach(function (e, i) { lignes.push("  " + (i + 1) + ". " + e); });
    lignes.push("");
    lignes.push("Sous-racine de Merkle du lot : " + lot.racine);
    lignes.push("");
    lignes.push("LA RÈGLE DE L'ARBRE : feuilles = les empreintes triées ;");
    lignes.push("chaque nœud = SHA-256(hex du gauche + hex du droite) ; si un");
    lignes.push("niveau compte un nombre impair d'éléments, le dernier est");
    lignes.push("dupliqué. Avec la liste ci-dessus, n'importe qui recalcule la");
    lignes.push("sous-racine à l'identique — et une seule empreinte changée la");
    lignes.push("change entièrement.");
    if (lot.entreeDemo) {
      lignes.push("");
      lignes.push("ENTRÉE CHAÎNÉE DU LOT (démonstration locale) :");
      lignes.push("Entrée nº        : " + lot.entreeDemo.seq);
      lignes.push("Empreinte versée : " + lot.entreeDemo.empreinte + " (la sous-racine)");
      lignes.push("Sceau de l'entrée : " + lot.entreeDemo.sceau);
      lignes.push("Borne : chaîne de démonstration, sur cet appareil seulement —");
      lignes.push("pas une inscription publique. Elle montre la forme que prendra");
      lignes.push("l'entrée unique du lot au registre public.");
    }
    return lignes.join("\n");
  }

  function verserLotDemo(empreintes, etiquette, date) {
    return racineMerkleLot(empreintes).then(function (racineLot) {
      var d = {
        algo: "SHA-256", empreinte: racineLot, date: date,
        etiquette: bornerEtiquette(etiquette || ("Lot de " + empreintes.length + " empreintes"))
      };
      return verserDemo(d).then(function (entree) {
        return {
          racine: racineLot,
          empreintesTriees: empreintes.slice().sort(),
          entreeDemo: entree
        };
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Chargement du registre public (même origine).                      */
  /* ------------------------------------------------------------------ */

  function chargerRegistre() {
    return fetch(URL_REGISTRE).then(function (r) {
      if (!r.ok) { throw new Error("registre illisible (HTTP " + r.status + ")"); }
      return r.text();
    }).then(analyserRegistre);
  }

  var API = {
    URL_REGISTRE: URL_REGISTRE,
    GENESE: GENESE,
    hacherOctets: hacherOctets,
    hacherTexte: hacherTexte,
    canonique: canonique,
    calculerSceau: calculerSceau,
    analyserRegistre: analyserRegistre,
    verifierRegistre: verifierRegistre,
    racine: racine,
    normaliserEmpreinte: normaliserEmpreinte,
    chercher: chercher,
    bornerEtiquette: bornerEtiquette,
    composerBonDepot: composerBonDepot,
    composerRecu: composerRecu,
    analyserLot: analyserLot,
    racineMerkleLot: racineMerkleLot,
    composerBonLot: composerBonLot,
    verserLotDemo: verserLotDemo,
    chargerDemo: chargerDemo,
    verserDemo: verserDemo,
    chargerRegistre: chargerRegistre
  };

  if (typeof module !== "undefined" && module.exports) { module.exports = API; }
  if (typeof window !== "undefined") { window.RepertoireEmpreintes = API; }

  /* ------------------------------------------------------------------ */
  /* Partie page (gardée par la présence du DOM).                       */
  /* ------------------------------------------------------------------ */

  if (typeof document === "undefined") { return; }

  function $(id) { return document.getElementById(id); }

  function texte(id, t) { var el = $(id); if (el) { el.textContent = t; } }

  var dernierRecuTexte = null;
  var dernierRecuNom = "recu-de-depot.txt";
  var dernierRecuDemoTexte = null;
  var dernierLot = null;

  function rendreRegistre(entrees) {
    var zone = $("registre-liste");
    if (!zone) { return; }
    zone.innerHTML = "";
    entrees.forEach(function (e) {
      var bloc = document.createElement("div");
      bloc.className = "entree-registre";
      var titre = document.createElement("p");
      titre.innerHTML = "";
      var fort = document.createElement("strong");
      fort.textContent = "nº " + e.seq + " — " + e.etiquette;
      titre.appendChild(fort);
      var emp = document.createElement("p");
      emp.className = "empreinte-ligne";
      emp.textContent = e.algo + " · " + e.empreinte;
      var meta = document.createElement("p");
      meta.className = "meta-ligne";
      meta.textContent = "Déposée le " + e.date + " · Source : " + e.source;
      bloc.appendChild(titre); bloc.appendChild(emp); bloc.appendChild(meta);
      var actions = document.createElement("p");
      actions.className = "actions-outil";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Émettre le reçu de dépôt (preuve portable)";
      btn.addEventListener("click", function () {
        dernierRecuTexte = composerRecu("Registre public des empreintes", entrees, e,
          new Date().toISOString().slice(0, 10));
        dernierRecuNom = "recu-de-depot-entree-" + e.seq + ".txt";
        texte("recu-depot", dernierRecuTexte);
      });
      actions.appendChild(btn);
      bloc.appendChild(actions);
      zone.appendChild(bloc);
    });
  }

  function rendreDemo() {
    var zone = $("demo-liste");
    if (!zone) { return; }
    var entrees = chargerDemo();
    zone.innerHTML = "";
    if (!entrees.length) {
      zone.textContent = "Aucun versement de démonstration sur cet appareil pour l’instant.";
      return;
    }
    entrees.forEach(function (e) {
      var p = document.createElement("p");
      p.className = "empreinte-ligne";
      p.textContent = "démo nº " + e.seq + " · " + e.algo + " · " + e.empreinte + " · " + e.date +
        (e.etiquette ? " · " + e.etiquette : "");
      zone.appendChild(p);
    });
  }

  function auChargement() {
    var dernierBon = null;

    chargerRegistre().then(function (entrees) {
      rendreRegistre(entrees);
      texte("registre-racine", racine(entrees));
      texte("registre-compte", String(entrees.length));
      return verifierRegistre(entrees).then(function (v) {
        texte("registre-verdict", v.ok
          ? "MATCH — la chaîne du répertoire recalcule au complet : " + entrees.length +
            " entrées, aucune rupture, racine " + v.racine
          : "ÉCART à l’entrée nº " + (v.erreurs[0] ? v.erreurs[0].seq : "?") + " — " +
            (v.erreurs[0] ? v.erreurs[0].motif : "à revérifier"));
        return entrees;
      });
    }).then(function (entrees) {
      var btnChercher = $("btn-chercher");
      if (btnChercher) {
        btnChercher.addEventListener("click", function () {
          var saisie = $("champ-recherche").value;
          var trouve = chercher(entrees, saisie);
          texte("recherche-resultat", trouve
            ? "Au registre depuis le " + trouve.date + " — entrée nº " + trouve.seq +
              " : « " + trouve.etiquette + " » (" + trouve.algo + ", source : " + trouve.source + ")."
            : "Absente du registre : aucune entrée ne porte cette empreinte. " +
              "Si elle vient d’être calculée, elle le sera dès son inscription publique.");
        });
      }
    }).catch(function (err) {
      texte("registre-verdict", "Le registre n’a pas pu être lu depuis cette page (" + err.message +
        "). Son fichier vit à assets/repertoire-empreintes.jsonl — il se revérifie aussi hors du navigateur.");
    });

    var btnCalculer = $("btn-calculer-depot");
    if (btnCalculer) {
      btnCalculer.addEventListener("click", function () {
        var algo = document.querySelector("input[name='algo-depot']:checked");
        algo = algo ? algo.value : "SHA-256";
        var fichier = $("depot-fichier").files && $("depot-fichier").files[0];
        var promesse = fichier
          ? fichier.arrayBuffer().then(function (buf) { return hacherOctets(buf, algo); })
          : hacherTexte($("depot-texte").value || "", algo);
        promesse.then(function (empreinte) {
          var d = {
            algo: algo, empreinte: empreinte,
            date: new Date().toISOString().slice(0, 10),
            etiquette: bornerEtiquette($("depot-etiquette").value)
          };
          dernierBon = d;
          texte("bon-depot", composerBonDepot(d) +
            "\n\nGarde ce bon : c’est ta pièce. Quand le service de dépôt ouvrira, " +
            "cette empreinte s’inscrira au registre public sous cette date de dépôt — " +
            "le registre ne recevra ni ton fichier, ni ton texte, ni ton nom.");
          var btnVerser = $("btn-verser-demo");
          if (btnVerser) { btnVerser.disabled = false; }
        }).catch(function (err) {
          texte("bon-depot", "Le calcul a échoué sur cet appareil (" + err.message + ").");
        });
      });
    }

    var btnTelecharger = $("btn-telecharger-bon");
    if (btnTelecharger) {
      btnTelecharger.addEventListener("click", function () {
        if (!dernierBon) { texte("bon-depot", "Calcule d’abord l’empreinte de ton dépôt."); return; }
        var blob = new Blob([composerBonDepot(dernierBon) + "\n"], { type: "text/plain;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "bon-de-depot-empreinte.txt";
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      });
    }

    var btnVerser = $("btn-verser-demo");
    if (btnVerser) {
      btnVerser.addEventListener("click", function () {
        if (!dernierBon) { return; }
        verserDemo(dernierBon).then(function (entree) {
          rendreDemo();
          texte("demo-message", "Versé à la démonstration locale : chaîné sur cet appareil seulement. " +
            "Ce n’est PAS une inscription publique — le registre public ci-dessus n’a pas bougé.");
          var chaineDemo = chargerDemo();
          dernierRecuDemoTexte = composerRecu("Chaîne de démonstration locale — sur cet appareil seulement",
            chaineDemo, entree, new Date().toISOString().slice(0, 10));
          texte("recu-demo", dernierRecuDemoTexte);
        });
      });
    }

    function telecharger(nom, contenu) {
      var blob = new Blob([contenu], { type: "text/plain;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = nom;
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    }

    var btnRecu = $("btn-telecharger-recu");
    if (btnRecu) {
      btnRecu.addEventListener("click", function () {
        if (!dernierRecuTexte) { texte("recu-depot", "Émets d’abord un reçu depuis une entrée du registre, ci-dessus."); return; }
        telecharger(dernierRecuNom, dernierRecuTexte + "\n");
      });
    }

    var btnRecuDemo = $("btn-telecharger-recu-demo");
    if (btnRecuDemo) {
      btnRecuDemo.addEventListener("click", function () {
        if (!dernierRecuDemoTexte) { texte("recu-demo", "Verse d’abord un dépôt à la démonstration locale : son reçu s’émettra ici."); return; }
        telecharger("recu-de-depot-demonstration.txt", dernierRecuDemoTexte + "\n");
      });
    }

    /* ---------------- Le dépôt par lot ---------------- */

    var btnLot = $("btn-composer-lot");
    if (btnLot) {
      btnLot.addEventListener("click", function () {
        var fichier = $("lot-fichier").files && $("lot-fichier").files[0];
        var lire = fichier
          ? fichier.text()
          : Promise.resolve($("lot-texte").value || "");
        lire.then(function (contenu) {
          var analyse = analyserLot(contenu);
          if (analyse.invalides.length) {
            dernierLot = null;
            var btnVerserLot = $("btn-verser-lot");
            if (btnVerserLot) { btnVerserLot.disabled = true; }
            var detail = analyse.invalides.map(function (inv) {
              return "ligne " + inv.ligne + " : « " + inv.valeur + " » — " + inv.motif;
            }).join("\n");
            texte("bon-lot", "LOT REFUSÉ — aucune empreinte n’a été versée.\n" +
              "Empreinte(s) invalide(s), nommée(s) :\n" + detail + "\n\n" +
              "Corrige la liste et recompose le lot : un lot ne se verse jamais en partie.");
            texte("lot-message", "Lot refusé : " + analyse.invalides.length + " empreinte(s) invalide(s) sur " +
              (analyse.empreintes.length + analyse.invalides.length) + ".");
            return;
          }
          if (!analyse.empreintes.length) {
            texte("bon-lot", "Aucune empreinte dans la liste. Colle au moins une empreinte, une par ligne.");
            texte("lot-message", "");
            return;
          }
          return racineMerkleLot(analyse.empreintes).then(function (racineLot) {
            dernierLot = {
              empreintesTriees: analyse.empreintes.slice().sort(),
              racine: racineLot,
              date: new Date().toISOString().slice(0, 10),
              etiquette: bornerEtiquette($("lot-etiquette").value),
              entreeDemo: null
            };
            texte("bon-lot", composerBonLot(dernierLot));
            texte("lot-message", "Bon de lot composé : " + dernierLot.empreintesTriees.length +
              " empreinte(s), une seule sous-racine. Tu peux le télécharger, ou verser le lot " +
              "à la démonstration locale pour voir son entrée chaînée unique.");
            var btnVerserLot = $("btn-verser-lot");
            if (btnVerserLot) { btnVerserLot.disabled = false; }
          });
        }).catch(function (err) {
          texte("bon-lot", "La lecture du lot a échoué sur cet appareil (" + err.message + ").");
        });
      });
    }

    var btnVerserLot = $("btn-verser-lot");
    if (btnVerserLot) {
      btnVerserLot.addEventListener("click", function () {
        if (!dernierLot) { return; }
        verserLotDemo(dernierLot.empreintesTriees, dernierLot.etiquette, dernierLot.date)
          .then(function (res) {
            dernierLot.entreeDemo = res.entreeDemo;
            texte("bon-lot", composerBonLot(dernierLot));
            rendreDemo();
            texte("lot-message", "Lot versé à la démonstration locale : UNE entrée chaînée, " +
              "dont l’empreinte est la sous-racine du lot. Ce n’est PAS une inscription publique.");
          });
      });
    }

    var btnBonLot = $("btn-telecharger-lot");
    if (btnBonLot) {
      btnBonLot.addEventListener("click", function () {
        if (!dernierLot) { texte("bon-lot", "Compose d’abord un bon de lot."); return; }
        telecharger("bon-de-lot-empreintes.txt", composerBonLot(dernierLot) + "\n");
      });
    }

    rendreDemo();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", auChargement);
  } else { auChargement(); }
})();
