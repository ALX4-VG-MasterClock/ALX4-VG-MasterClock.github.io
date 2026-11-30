/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Identité-somme et témoin externe.
 * Directive d'Alex du 30 novembre 2026, 11 h 22 : « on peut être son
 * témoin externe — stocker les SHA-256 de ses décisions, y affilier un
 * SHA-256 de son identité ; tout ce qu'on a accumulé dès sa première
 * visite crée son identité ; le cerveau coquillage et le site web font
 * comme une poignée de main, genre MATCH, quand lui il a besoin ; on ne
 * connaît rien — on le reconnaît par le SHA, on le mémorise par le SHA,
 * on peut l'aider par le SHA ; ça devient une chaîne crypto, un peu
 * comme Bitcoin ; je veux que son identité fasse partie de l'évolution. »
 *
 * LE MÉCANISME, exactement :
 * — Genèse : une graine secrète de 32 octets, tirée de l'aléa
 *   cryptographique du navigateur, naît sur l'appareil et n'en sort
 *   jamais (sauf dans l'export de sauvegarde, chiffré si l'utilisateur
 *   fournit une phrase secrète). Elle n'est jamais affichée.
 * — Identité : identité₀ = SHA-256(UTF-8(graine_hex)). C'est la seule
 *   chose que le monde extérieur peut connaître : une empreinte.
 * — Couches : l'identité ÉVOLUE par accumulation. Chaque couche est
 *   hachée dans la chaîne :
 *     têteₙ = SHA-256(têteₙ₋₁ + "|" + type + "|" + contenu_sha256 + "|" + date_iso)
 *   avec tête₋₁ := identité₀. Une chaîne sans couche a pour tête
 *   l'identité elle-même. Types : « profil » (l'empreinte revérifiée
 *   d'un profil de choix de la page Mes choix), « recu » (l'empreinte
 *   d'un fichier ou d'un texte), « visite » (l'empreinte du JSON
 *   canonique {date, appareil, lieu}).
 * — Témoin externe : le site ne garde QUE des empreintes et l'heure —
 *   un dépôt = {identite, tete, date}. La poignée de main : la chaîne
 *   locale est recalculée au complet, sa tête comparée au dépôt →
 *   MATCH (le site te reconnaît ; tes choix existaient à cette date)
 *   ou ÉCART nommé. À ce stade du chantier, le registre du témoin est
 *   une DÉMONSTRATION locale (stockage du navigateur, étiqueté comme
 *   tel) ; le vrai point de dépôt est spécifié à part
 *   (spec-temoin-externe-20261130.md) et ne sera déployé que sur
 *   décision d'Alex. Le Worker relais existant n'est pas touché.
 * — Borne dite : perdre la graine sans export = identité
 *   irréconstructible. Le témoin ne garde alors qu'une empreinte
 *   orpheline : une preuve datée, rien de plus.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

(function () {
  "use strict";

  var CLE_ETAT = "sophia-identite-temoin-v1";
  var CLE_TEMOIN = "sophia-temoin-demo-v1";
  var TYPE_EXPORT = "identite-somme-sophia";
  var TYPE_PROFIL = "profil-de-choix-sophia";
  var ITERATIONS_PBKDF2 = 150000;
  var MOTIF_HEX64 = /^[0-9a-f]{64}$/;

  /* ------------------------------------------------------------------ */
  /* Octets, hex, base64, SHA-256.                                      */
  /* ------------------------------------------------------------------ */

  function octetsVersHex(octets) {
    return Array.prototype.map.call(octets, function (b) {
      return ("0" + b.toString(16)).slice(-2);
    }).join("");
  }

  function hexVersOctets(hex) {
    var out = new Uint8Array(hex.length / 2);
    for (var i = 0; i < out.length; i++) {
      out[i] = parseInt(hex.substr(i * 2, 2), 16);
    }
    return out;
  }

  function texteVersOctets(texte) {
    return new TextEncoder().encode(texte);
  }

  function octetsVersBase64(octets) {
    var bin = "";
    var morceaux = 0x8000;
    for (var i = 0; i < octets.length; i += morceaux) {
      bin += String.fromCharCode.apply(null, octets.subarray(i, i + morceaux));
    }
    return btoa(bin);
  }

  function base64VersOctets(b64) {
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) { out[i] = bin.charCodeAt(i); }
    return out;
  }

  async function sha256HexOctets(octets) {
    var buf = await crypto.subtle.digest("SHA-256", octets);
    return octetsVersHex(new Uint8Array(buf));
  }

  async function sha256Hex(texte) {
    return sha256HexOctets(texteVersOctets(texte));
  }

  function aleaHex(nOctets) {
    var o = new Uint8Array(nOctets);
    crypto.getRandomValues(o);
    return octetsVersHex(o);
  }

  /* ------------------------------------------------------------------ */
  /* Genèse et chaîne.                                                  */
  /* ------------------------------------------------------------------ */

  async function creerIdentite() {
    var graine = aleaHex(32);
    var identite = await sha256Hex(graine);
    return { version: 1, graine: graine, identite: identite, couches: [] };
  }

  function teteActuelle(etat) {
    if (!etat || !etat.couches || etat.couches.length === 0) {
      return etat ? etat.identite : null;
    }
    return etat.couches[etat.couches.length - 1].tete;
  }

  async function calculerTete(prev, type, contenuSha256, dateIso) {
    return sha256Hex(prev + "|" + type + "|" + contenuSha256 + "|" + dateIso);
  }

  async function ajouterCouche(etat, type, contenuSha256, dateIso, meta) {
    var couche = {
      seq: etat.couches.length,
      type: type,
      contenu_sha256: contenuSha256,
      date: dateIso,
      tete: await calculerTete(teteActuelle(etat), type, contenuSha256, dateIso),
      meta: meta || {}
    };
    etat.couches.push(couche);
    return couche;
  }

  /* Revérification complète : tout recalculer depuis la graine. Le    */
  /* premier seq fautif est nommé ; l'identité elle-même d'abord.       */
  async function reverifierChaine(etat) {
    if (!etat || typeof etat.graine !== "string" || !MOTIF_HEX64.test(etat.graine)) {
      return { match: false, seq: -1, raison: "Pas de graine lisible : la chaîne ne peut pas être revérifiée." };
    }
    var identite = await sha256Hex(etat.graine);
    if (identite !== etat.identite) {
      return { match: false, seq: -1, raison: "L'empreinte d'identité ne correspond pas à la graine." };
    }
    var prev = etat.identite;
    var couches = etat.couches || [];
    for (var i = 0; i < couches.length; i++) {
      var c = couches[i];
      var tete = await calculerTete(prev, c.type, c.contenu_sha256, c.date);
      if (tete !== c.tete) {
        return { match: false, seq: c.seq, raison: "La couche nº " + c.seq + " (« " + c.type + " », " + c.date + ") ne recalcule pas : ÉCART." };
      }
      prev = c.tete;
    }
    return { match: true, tete: prev, nombre: couches.length };
  }

  /* ------------------------------------------------------------------ */
  /* Contenus des couches.                                              */
  /* ------------------------------------------------------------------ */

  async function contenuRecuTexte(texte) {
    return sha256Hex(texte);
  }

  async function contenuRecuOctets(octets) {
    return sha256HexOctets(octets);
  }

  function canoniqueVisite(date, appareil, lieu) {
    return JSON.stringify({ date: date, appareil: appareil, lieu: lieu || "" });
  }

  async function contenuVisite(date, appareil, lieu) {
    return sha256Hex(canoniqueVisite(date, appareil, lieu));
  }

  /* Profil de choix (page Mes choix) : l'empreinte est revérifiée      */
  /* AVANT le chaînage, sur l'objet canonique reconstruit sans le       */
  /* champ empreinte — ordre des clés : type, version_catalogue,        */
  /* cree_le, options (module-mes-choix.js écrit toujours les options   */
  /* triées). ÉCART → refus : on ne chaîne pas un profil modifié.        */
  async function verifierProfilChoix(profil) {
    if (!profil || typeof profil !== "object") {
      return { ok: false, raison: "Ce fichier n'est pas un profil lisible." };
    }
    if (profil.type !== TYPE_PROFIL) {
      return { ok: false, raison: "Ce fichier n'est pas un profil de choix SoPHIa." };
    }
    if (typeof profil.empreinte_sha256 !== "string" || !MOTIF_HEX64.test(profil.empreinte_sha256)) {
      return { ok: false, raison: "Profil incomplet : son empreinte est absente ou illisible." };
    }
    if (!Array.isArray(profil.options) || typeof profil.cree_le !== "string") {
      return { ok: false, raison: "Profil incomplet : il manque la date ou les options." };
    }
    var objet = {
      type: profil.type,
      version_catalogue: profil.version_catalogue,
      cree_le: profil.cree_le,
      options: profil.options
    };
    var recalculee = await sha256Hex(JSON.stringify(objet));
    return {
      ok: recalculee === profil.empreinte_sha256,
      empreinte: profil.empreinte_sha256,
      recalculee: recalculee,
      creeLe: profil.cree_le,
      versionCatalogue: profil.version_catalogue || "(non déclarée)",
      options: profil.options.slice()
    };
  }

  /* ------------------------------------------------------------------ */
  /* Témoin externe — dépôt et poignée de main.                         */
  /* Le dépôt ne contient QUE des empreintes et l'heure.                */
  /* ------------------------------------------------------------------ */

  function faireDepot(etat, dateIso) {
    return { identite: etat.identite, tete: teteActuelle(etat), date: dateIso };
  }

  async function poigneeDeMain(etat, depot) {
    var rev = await reverifierChaine(etat);
    if (!rev.match) {
      return { match: false, raison: "Ta chaîne locale ne revérifie pas : " + rev.raison };
    }
    if (!depot || typeof depot.tete !== "string") {
      return { match: false, raison: "Aucun dépôt chez le témoin : la poignée de main n'a rien à comparer." };
    }
    if (depot.identite !== etat.identite) {
      return { match: false, raison: "Le dépôt du témoin porte une autre identité que la tienne : ÉCART." };
    }
    if (depot.tete !== rev.tete) {
      return { match: false, raison: "La tête recalculée ne correspond pas à l'empreinte déposée le " + depot.date + " : ÉCART — quelque chose a changé, ou ce n'est pas la même chaîne." };
    }
    return {
      match: true,
      tete: rev.tete,
      depotDate: depot.date,
      message: "MATCH — le site te reconnaît : ta chaîne recalcule exactement l'empreinte déposée le " + depot.date + ". Tes choix existaient à cette date, et le témoin peut l'attester sans rien connaître de toi."
    };
  }

  /* ------------------------------------------------------------------ */
  /* Sauvegarde chiffrée (WebCrypto) : le bloc sensible                 */
  /* {graine, metas des couches} sous PBKDF2-SHA-256 → AES-GCM 256.     */
  /* ------------------------------------------------------------------ */

  async function deriverCle(phrase, sel, usage) {
    var mat = await crypto.subtle.importKey("raw", texteVersOctets(phrase), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: sel, iterations: ITERATIONS_PBKDF2, hash: "SHA-256" },
      mat, { name: "AES-GCM", length: 256 }, false, usage);
  }

  async function chiffrerSauvegarde(etat, phrase) {
    var sel = new Uint8Array(16); crypto.getRandomValues(sel);
    var iv = new Uint8Array(12); crypto.getRandomValues(iv);
    var cle = await deriverCle(phrase, sel, ["encrypt"]);
    var clair = texteVersOctets(JSON.stringify({
      graine: etat.graine,
      metas: (etat.couches || []).map(function (c) { return c.meta || {}; })
    }));
    var chiffre = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, cle, clair);
    return {
      algorithme: "AES-GCM-256 / PBKDF2-SHA-256",
      iterations: ITERATIONS_PBKDF2,
      sel: octetsVersBase64(sel),
      iv: octetsVersBase64(iv),
      donnees: octetsVersBase64(new Uint8Array(chiffre))
    };
  }

  async function dechiffrerSauvegarde(bloc, phrase) {
    var cle = await deriverCle(phrase, base64VersOctets(bloc.sel), ["decrypt"]);
    var clair = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: base64VersOctets(bloc.iv) }, cle, base64VersOctets(bloc.donnees));
    return JSON.parse(new TextDecoder().decode(clair));
  }

  /* ------------------------------------------------------------------ */
  /* Export / import.                                                   */
  /* Sans phrase : la graine part en clair, avec un avertissement net.  */
  /* Avec phrase : les couches voyagent SANS leurs métadonnées ; le     */
  /* bloc chiffré porte {graine, metas}.                                */
  /* ------------------------------------------------------------------ */

  var AVERTISSEMENT_CLAIR = "EXPORT EN CLAIR : ce fichier contient ta graine secrète. Quiconque le lit peut reconstruire ton identité-somme. Garde-le comme un mot de passe maître — ou refais l'export avec une phrase secrète.";

  async function construireExport(etat, temoin, phrase, exporteLe) {
    var exp = {
      type: TYPE_EXPORT,
      version: 1,
      exporte_le: exporteLe || new Date().toISOString(),
      identite: etat.identite,
      couches: (etat.couches || []).map(function (c) {
        return { seq: c.seq, type: c.type, contenu_sha256: c.contenu_sha256, date: c.date, tete: c.tete, meta: c.meta || {} };
      }),
      temoin: temoin || null
    };
    if (phrase) {
      exp.couches = exp.couches.map(function (c) {
        return { seq: c.seq, type: c.type, contenu_sha256: c.contenu_sha256, date: c.date, tete: c.tete };
      });
      exp.sauvegarde_chiffree = await chiffrerSauvegarde(etat, phrase);
    } else {
      exp.graine = etat.graine;
      exp.avertissement = AVERTISSEMENT_CLAIR;
    }
    return exp;
  }

  async function importerExport(exp, phrase) {
    if (!exp || typeof exp !== "object" || exp.type !== TYPE_EXPORT) {
      return { ok: false, raison: "Ce fichier n'est pas un export d'identité-somme SoPHIa." };
    }
    var graine = null, metas = null;
    if (exp.sauvegarde_chiffree) {
      if (!phrase) {
        return { ok: false, raison: "Cet export est chiffré : il faut la phrase secrète pour le restaurer." };
      }
      var bloc;
      try {
        bloc = await dechiffrerSauvegarde(exp.sauvegarde_chiffree, phrase);
      } catch (e) {
        return { ok: false, raison: "La phrase secrète ne déchiffre pas cet export (phrase fausse ou fichier altéré)." };
      }
      graine = bloc.graine;
      metas = bloc.metas || [];
    } else {
      graine = exp.graine;
    }
    if (typeof graine !== "string" || !MOTIF_HEX64.test(graine)) {
      return { ok: false, raison: "L'export ne contient pas de graine lisible." };
    }
    var couches = (exp.couches || []).map(function (c, i) {
      return {
        seq: c.seq, type: c.type, contenu_sha256: c.contenu_sha256, date: c.date, tete: c.tete,
        meta: metas ? (metas[i] || {}) : (c.meta || {})
      };
    });
    var etat = { version: 1, graine: graine, identite: exp.identite, couches: couches };
    var rev = await reverifierChaine(etat);
    if (!rev.match) {
      return { ok: false, raison: "L'export importé ne revérifie pas : " + rev.raison, verification: rev };
    }
    return { ok: true, etat: etat, temoin: exp.temoin || null, verification: rev };
  }

  /* ------------------------------------------------------------------ */
  /* Persistance locale (navigateur seulement).                         */
  /* ------------------------------------------------------------------ */

  function stockage() {
    try { return (typeof localStorage !== "undefined") ? localStorage : null; }
    catch (e) { return null; }
  }

  function chargerEtat() {
    var s = stockage(); if (!s) { return null; }
    try {
      var brut = s.getItem(CLE_ETAT);
      return brut ? JSON.parse(brut) : null;
    } catch (e) { return null; }
  }

  function sauverEtat(etat) {
    var s = stockage(); if (!s) { return; }
    try { s.setItem(CLE_ETAT, JSON.stringify(etat)); } catch (e) {}
  }

  function effacerEtat() {
    var s = stockage(); if (!s) { return; }
    try { s.removeItem(CLE_ETAT); } catch (e) {}
  }

  function chargerTemoin() {
    var s = stockage(); if (!s) { return null; }
    try {
      var brut = s.getItem(CLE_TEMOIN);
      return brut ? JSON.parse(brut) : null;
    } catch (e) { return null; }
  }

  function sauverTemoin(depot) {
    var s = stockage(); if (!s) { return; }
    try { s.setItem(CLE_TEMOIN, JSON.stringify(depot)); } catch (e) {}
  }

  function effacerTemoin() {
    var s = stockage(); if (!s) { return; }
    try { s.removeItem(CLE_TEMOIN); } catch (e) {}
  }

  /* ------------------------------------------------------------------ */
  /* API publique.                                                      */
  /* ------------------------------------------------------------------ */

  var API = {
    CLE_ETAT: CLE_ETAT,
    CLE_TEMOIN: CLE_TEMOIN,
    TYPE_EXPORT: TYPE_EXPORT,
    TYPE_PROFIL: TYPE_PROFIL,
    ITERATIONS_PBKDF2: ITERATIONS_PBKDF2,
    AVERTISSEMENT_CLAIR: AVERTISSEMENT_CLAIR,
    sha256Hex: sha256Hex,
    sha256HexOctets: sha256HexOctets,
    aleaHex: aleaHex,
    creerIdentite: creerIdentite,
    teteActuelle: teteActuelle,
    calculerTete: calculerTete,
    ajouterCouche: ajouterCouche,
    reverifierChaine: reverifierChaine,
    contenuRecuTexte: contenuRecuTexte,
    contenuRecuOctets: contenuRecuOctets,
    canoniqueVisite: canoniqueVisite,
    contenuVisite: contenuVisite,
    verifierProfilChoix: verifierProfilChoix,
    faireDepot: faireDepot,
    poigneeDeMain: poigneeDeMain,
    chiffrerSauvegarde: chiffrerSauvegarde,
    dechiffrerSauvegarde: dechiffrerSauvegarde,
    construireExport: construireExport,
    importerExport: importerExport,
    chargerEtat: chargerEtat,
    sauverEtat: sauverEtat,
    effacerEtat: effacerEtat,
    chargerTemoin: chargerTemoin,
    sauverTemoin: sauverTemoin,
    effacerTemoin: effacerTemoin
  };

  if (typeof module !== "undefined" && module.exports) { module.exports = API; }
  if (typeof window !== "undefined") { window.IdentiteTemoin = API; }

  /* ------------------------------------------------------------------ */
  /* Couche page — seulement si un DOM est présent.                     */
  /* ------------------------------------------------------------------ */

  if (typeof document === "undefined") { return; }

  var etatPage = null;

  function el(id) { return document.getElementById(id); }

  function dire(id, texte) {
    var n = el(id);
    if (n) { n.textContent = texte; }
  }

  function lireFichierTexte(fichier) {
    return new Promise(function (resoudre, rejeter) {
      var lecteur = new FileReader();
      lecteur.onload = function () { resoudre(String(lecteur.result || "")); };
      lecteur.onerror = function () { rejeter(new Error("lecture impossible")); };
      lecteur.readAsText(fichier);
    });
  }

  function lireFichierOctets(fichier) {
    return new Promise(function (resoudre, rejeter) {
      var lecteur = new FileReader();
      lecteur.onload = function () { resoudre(new Uint8Array(lecteur.result)); };
      lecteur.onerror = function () { rejeter(new Error("lecture impossible")); };
      lecteur.readAsArrayBuffer(fichier);
    });
  }

  function telecharger(nom, texte) {
    var blob = new Blob([texte], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = nom;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function rafraichir() {
    var aIdentite = !!etatPage;
    el("bloc-identite").hidden = !aIdentite;
    el("btn-creer-identite").hidden = aIdentite;
    dire("etat-identite", aIdentite
      ? "Ton identité-somme existe sur cet appareil. Sa graine ne s'affiche pas, ne se copie pas d'ici : elle ne sort que dans un export de sauvegarde."
      : "Aucune identité sur cet appareil pour l'instant. La genèse la fait naître ici — une graine secrète, une empreinte, et c'est tout ce que le monde verra.");
    if (aIdentite) {
      dire("identite-empreinte", etatPage.identite);
      dire("identite-tete", teteActuelle(etatPage));
      dire("identite-nb-couches", String(etatPage.couches.length));
    }
    /* La chaîne, couche par couche : dates, types, empreintes — jamais de contenu en clair. */
    var liste = el("liste-couches");
    liste.textContent = "";
    if (aIdentite && etatPage.couches.length) {
      etatPage.couches.forEach(function (c) {
        var p = document.createElement("p");
        var titre = document.createElement("strong");
        titre.textContent = "Couche nº " + c.seq + " — " + c.type + " — " + c.date;
        p.appendChild(titre);
        p.appendChild(document.createElement("br"));
        p.appendChild(document.createTextNode("contenu (empreinte) : " + c.contenu_sha256));
        p.appendChild(document.createElement("br"));
        p.appendChild(document.createTextNode("tête après cette couche : " + c.tete));
        if (c.meta && c.meta.nom) {
          p.appendChild(document.createElement("br"));
          p.appendChild(document.createTextNode("repère local (chez toi seulement) : " + c.meta.nom));
        }
        liste.appendChild(p);
      });
    } else {
      var vide = document.createElement("p");
      vide.textContent = aIdentite
        ? "Aucune couche pour l'instant : ta tête de chaîne est ton identité elle-même. Ajoute une couche pour la faire évoluer."
        : "Ta chaîne apparaîtra ici après la genèse.";
      liste.appendChild(vide);
    }
    /* Le dépôt du témoin (démonstration locale). */
    var depot = chargerTemoin();
    dire("depot-actuel", depot
      ? "Dépôt actuel (démonstration locale) :\nidentité : " + depot.identite + "\ntête déposée : " + depot.tete + "\ndéposé le : " + depot.date
      : "Aucun dépôt chez le témoin pour l'instant (démonstration locale).");
  }

  async function apresMutation() {
    sauverEtat(etatPage);
    rafraichir();
  }

  function exigerIdentite(idMessage) {
    if (etatPage) { return true; }
    dire(idMessage, "Crée d'abord ton identité (section 1) : il n'y a encore rien à chaîner.");
    return false;
  }

  function brancher() {
    etatPage = chargerEtat();
    dire("visite-appareil", navigator.userAgent || "(non déclaré)");
    rafraichir();

    el("btn-creer-identite").addEventListener("click", async function () {
      if (etatPage) { return; }
      etatPage = await creerIdentite();
      await apresMutation();
      dire("etat-identite", "Genèse faite. Ton empreinte d'identité est ci-dessous — c'est elle, et seulement elle, que le témoin pourra connaître.");
    });

    /* --- Couche « profil » : revérifier, puis chaîner. --- */
    el("btn-ajouter-profil").addEventListener("click", async function () {
      if (!exigerIdentite("profil-message")) { return; }
      var texte = el("profil-texte").value;
      if (!texte || !texte.trim()) { dire("profil-message", "Colle le contenu d'un fichier profil, ou choisis le fichier."); return; }
      var profil;
      try { profil = JSON.parse(texte); }
      catch (e) { dire("profil-message", "Ce contenu n'est pas un JSON lisible."); return; }
      var verif = await verifierProfilChoix(profil);
      if (!verif.ok) {
        dire("profil-message", "ÉCART — ce profil ne revérifie pas (empreinte recalculée : " + verif.recalculee + "). Il n'est pas chaîné : un profil modifié ne doit rien configurer, ni ici ni ailleurs.");
        return;
      }
      var couche = await ajouterCouche(etatPage, "profil", verif.empreinte, new Date().toISOString(),
        { nom: "Profil de choix du " + verif.creeLe + " (" + verif.options.length + " options)" });
      await apresMutation();
      dire("profil-message", "MATCH — profil intact, chaîné comme couche nº " + couche.seq + ". Nouvelle tête : " + couche.tete);
    });
    el("profil-fichier").addEventListener("change", async function () {
      var f = el("profil-fichier").files && el("profil-fichier").files[0];
      if (!f) { return; }
      el("profil-texte").value = await lireFichierTexte(f);
    });

    /* --- Couche « recu » : empreinte d'un texte ou d'un fichier. --- */
    el("btn-ajouter-recu").addEventListener("click", async function () {
      if (!exigerIdentite("recu-message")) { return; }
      var fichier = el("recu-fichier").files && el("recu-fichier").files[0];
      var contenu, repere;
      if (fichier) {
        contenu = await contenuRecuOctets(await lireFichierOctets(fichier));
        repere = "Reçu — fichier « " + fichier.name + " »";
      } else {
        var texte = el("recu-texte").value;
        if (!texte || !texte.trim()) { dire("recu-message", "Colle un texte, ou choisis un fichier : c'est son empreinte qui sera chaînée, pas son contenu."); return; }
        contenu = await contenuRecuTexte(texte);
        repere = "Reçu — texte collé";
      }
      var couche = await ajouterCouche(etatPage, "recu", contenu, new Date().toISOString(), { nom: repere });
      await apresMutation();
      dire("recu-message", "Reçu chaîné comme couche nº " + couche.seq + " (empreinte du contenu : " + contenu + "). Le contenu lui-même n'est pas conservé par la chaîne : seulement son empreinte.");
    });

    /* --- Couche « visite » : date, appareil déclaré, lieu libre. --- */
    el("btn-ajouter-visite").addEventListener("click", async function () {
      if (!exigerIdentite("visite-message")) { return; }
      var date = new Date().toISOString();
      var appareil = navigator.userAgent || "";
      var lieu = el("visite-lieu").value || "";
      var contenu = await contenuVisite(date, appareil, lieu);
      var couche = await ajouterCouche(etatPage, "visite", contenu, date,
        { nom: "Visite" + (lieu ? " — " + lieu : "") });
      await apresMutation();
      dire("visite-message", "Visite chaînée comme couche nº " + couche.seq + ". Chaque appareil, chaque lieu nourrit l'identité — une couche à la fois, jamais un retour en arrière.");
    });

    /* --- Revérification de la chaîne. --- */
    el("btn-reverifier").addEventListener("click", async function () {
      if (!exigerIdentite("chaine-resultat")) { return; }
      var rev = await reverifierChaine(etatPage);
      dire("chaine-resultat", rev.match
        ? "MATCH — la chaîne entière recalcule depuis la graine : " + rev.nombre + " couche(s), tête " + rev.tete + ". Rien n'a été modifié en silence."
        : "ÉCART — " + rev.raison);
    });

    /* --- Témoin : dépôt et poignée de main. --- */
    el("btn-deposer").addEventListener("click", async function () {
      if (!exigerIdentite("poignee-resultat")) { return; }
      var depot = faireDepot(etatPage, new Date().toISOString());
      sauverTemoin(depot);
      rafraichir();
      dire("poignee-resultat", "Déposé (démonstration locale) : le témoin ne garde que ton empreinte d'identité, ta tête de chaîne et l'heure — rien d'autre n'existe pour lui.");
    });
    el("btn-poignee").addEventListener("click", async function () {
      if (!exigerIdentite("poignee-resultat")) { return; }
      var res = await poigneeDeMain(etatPage, chargerTemoin());
      dire("poignee-resultat", res.message || ("ÉCART — " + res.raison));
    });

    /* --- Export / import. --- */
    el("btn-exporter").addEventListener("click", async function () {
      if (!exigerIdentite("import-message")) { return; }
      var phrase = el("export-phrase").value || "";
      var exp = await construireExport(etatPage, chargerTemoin(), phrase || null);
      el("export-zone").value = JSON.stringify(exp, null, 2);
      dire("import-message", phrase
        ? "Export chiffré composé : la graine et les repères voyagent sous ta phrase secrète. Sans elle, cet export ne se restaure pas."
        : "Export EN CLAIR composé — il contient ta graine. Lis l'avertissement dans le fichier, et garde-le comme un mot de passe maître.");
    });
    el("btn-telecharger-export").addEventListener("click", function () {
      var texte = el("export-zone").value;
      if (!texte || !texte.trim()) { dire("import-message", "Compose d'abord l'export."); return; }
      telecharger("identite-somme-sophia.json", texte);
    });
    el("import-fichier").addEventListener("change", async function () {
      var f = el("import-fichier").files && el("import-fichier").files[0];
      if (!f) { return; }
      el("import-texte").value = await lireFichierTexte(f);
    });
    el("btn-importer").addEventListener("click", async function () {
      var texte = el("import-texte").value;
      if (!texte || !texte.trim()) { dire("import-message", "Colle un export, ou choisis le fichier d'export."); return; }
      var exp;
      try { exp = JSON.parse(texte); }
      catch (e) { dire("import-message", "Ce contenu n'est pas un JSON lisible."); return; }
      var res = await importerExport(exp, el("import-phrase").value || null);
      if (!res.ok) { dire("import-message", "Import refusé — " + res.raison); return; }
      etatPage = res.etat;
      sauverEtat(etatPage);
      if (res.temoin) { sauverTemoin(res.temoin); }
      rafraichir();
      dire("import-message", "Identité restaurée et revérifiée : MATCH, tête " + res.verification.tete + ". L'identité retrouvée est celle de l'export — la somme a repris où elle était.");
    });

    /* --- Départ : tout effacer, ici seulement. --- */
    el("btn-tout-effacer").addEventListener("click", function () {
      if (!etatPage) { dire("depart-message", "Il n'y a aucune identité à effacer sur cet appareil."); return; }
      if (!window.confirm("Effacer définitivement l'identité-somme de cet appareil ? Sans export préalable, elle est irréconstructible. Le dépôt du témoin (démonstration) sera effacé aussi.")) { return; }
      effacerEtat();
      effacerTemoin();
      etatPage = null;
      rafraichir();
      dire("depart-message", "Tout est effacé de cet appareil : identité, chaîne, dépôt de démonstration. Si un export existe ailleurs, l'identité peut renaître de lui — sinon, elle est close.");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", brancher);
  } else {
    brancher();
  }
})();
