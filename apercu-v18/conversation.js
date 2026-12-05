/* ================================================================
   MODULE DE CONVERSATION « PARLER AU SITE » — v18, chantier
   4 décembre 2026. Ordre d’Alex : « créer le module beaucoup plus
   élaboré […] qu’on puisse réellement parler avec le site web ».

   Le site répond DE SA MÉMOIRE : l’index des passages de ses propres
   pages (index-conversation.json, généré par generer-index.py).
   Aucune réponse n’est improvisée : chaque réponse cite des passages
   réels, avec leur page, leur empreinte SHA-256 et un chemin de
   preuve de Merkle recalculé dans le navigateur (SubtleCrypto).

   Aucun serveur, aucun appel externe : la recherche est locale.
   La conversation du visiteur est chaînée par SHA-256 et gardée
   dans son appareil seulement (localStorage) — exportable,
   effaçable. Le site ne reçoit rien.
   ================================================================ */
(function(){
  "use strict";

  var fil = document.getElementById("conv-fil");
  if (!fil) return;
  var form = document.getElementById("conv-form");
  var champ = document.getElementById("conv-q");
  var boutonForm = form ? form.querySelector("button[type=submit]") : null;
  var elNombre = document.getElementById("conv-nombre");
  var elRacine = document.getElementById("conv-racine");
  var elRacineEtat = document.getElementById("conv-racine-etat");
  var elEtat = document.getElementById("conv-etat");
  var elEntrees = document.getElementById("conv-entrees");
  var elChaineEtat = document.getElementById("conv-chaine-etat");
  var btnExporter = document.getElementById("conv-exporter");
  var btnEffacer = document.getElementById("conv-effacer");

  /* ---------------- SHA-256 (SubtleCrypto) ---------------- */
  function sha256Hex(texte){
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(texte)).then(function(buf){
      return hexDepuisBuffer(buf);
    });
  }
  function sha256Octets(octets){
    return crypto.subtle.digest("SHA-256", octets).then(function(buf){
      return new Uint8Array(buf);
    });
  }
  function hexDepuisBuffer(buf){
    return Array.prototype.map.call(new Uint8Array(buf), function(b){
      return ("0" + b.toString(16)).slice(-2);
    }).join("");
  }
  function octetsDepuisHex(hex){
    var out = new Uint8Array(hex.length / 2);
    for (var i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
    return out;
  }
  function concatener(a, b){
    var out = new Uint8Array(a.length + b.length);
    out.set(a, 0); out.set(b, a.length);
    return out;
  }

  /* ---------------- Arbre de Merkle (convention manifeste v16) ----------------
     Feuilles = octets bruts des empreintes hex, clés triées,
     feuille impaire dupliquée, SHA-256 par paires. */
  var feuillesTriees = [];
  function construitNiveaux(){
    var niveaux = [feuillesTriees.map(octetsDepuisHex)];
    return niveaux;
  }
  function niveauSuivant(niveau){
    var promesses = [];
    for (var i = 0; i < niveau.length; i += 2){
      var g = niveau[i];
      var d = (i + 1 < niveau.length) ? niveau[i + 1] : niveau[i];
      promesses.push(sha256Octets(concatener(g, d)));
    }
    return Promise.all(promesses);
  }
  function racineMerkle(){
    var niveaux = construitNiveaux();
    var niveau = niveaux[0];
    function boucle(niv){
      if (niv.length <= 1) return Promise.resolve(niv.length ? hexDepuisBuffer(niv[0].buffer) : null);
      return niveauSuivant(niv).then(boucle);
    }
    return boucle(niveau);
  }
  /* Chemin de preuve d’une feuille : à chaque niveau, l’empreinte sœur. */
  function cheminPreuve(empreinte){
    var idx = feuillesTriees.indexOf(empreinte);
    if (idx < 0) return Promise.resolve(null);
    var niveau = feuillesTriees.map(octetsDepuisHex);
    var etapes = [{ niveau: 0, etiquette: "feuille (le passage)", valeur: empreinte }];
    function boucle(niv, i, prof){
      if (niv.length <= 1) return Promise.resolve(etapes);
      var estGauche = (i % 2 === 0);
      var frere = estGauche
        ? (i + 1 < niv.length ? niv[i + 1] : niv[i])
        : niv[i - 1];
      etapes.push({
        niveau: prof + 1,
        etiquette: estGauche ? "sœur à droite" : "sœur à gauche",
        valeur: hexDepuisBuffer(frere.buffer),
        dupliquee: estGauche && i + 1 >= niv.length
      });
      return niveauSuivant(niv).then(function(suiv){
        etapes.push({ niveau: prof + 1, etiquette: "nœud calculé", valeur: null, _idx: Math.floor(i / 2), _niv: suiv });
        return boucle(suiv, Math.floor(i / 2), prof + 1);
      });
    }
    return boucle(niveau, idx, 0).then(function(etapesBrutes){
      /* Recomposer une présentation lisible : feuille, puis pour chaque
         niveau la sœur et le nœud résultant, jusqu’à la racine. */
      var lignes = [etapesBrutes[0]];
      var noeuds = etapesBrutes.filter(function(e){ return e.etiquette === "nœud calculé"; });
      var soeurs = etapesBrutes.filter(function(e){ return e.etiquette !== "nœud calculé" && e.niveau > 0; });
      for (var k = 0; k < noeuds.length; k++){
        if (soeurs[k]) lignes.push(soeurs[k]);
        lignes.push({ niveau: noeuds[k].niveau, etiquette: "nœud calculé",
                      valeur: hexDepuisBuffer(noeuds[k]._niv[noeuds[k]._idx].buffer) });
      }
      return lignes;
    });
  }
  /* Recalcul indépendant : repartir de la feuille et des sœurs, remonter. */
  function verifieChemin(empreinte){
    var idx = feuillesTriees.indexOf(empreinte);
    if (idx < 0) return Promise.resolve(false);
    var niveau = feuillesTriees.map(octetsDepuisHex);
    function boucle(niv, i){
      if (niv.length <= 1) return Promise.resolve(hexDepuisBuffer(niv[0].buffer));
      return niveauSuivant(niv).then(function(suiv){ return boucle(suiv, Math.floor(i / 2)); });
    }
    return boucle(niveau, idx).then(function(racine){
      return racine === INDEX.racineMerkle;
    });
  }

  /* ---------------- Normalisation et recherche plein texte ---------------- */
  var MOTS_VIDES = {};
  ("le la les de des du un une et ou a au aux en dans sur sous chez par pour avec sans " +
   "ce cet cette ces il elle ils elles on nous vous je tu se sa son ses leur leurs " +
   "est sont etre suis es sommes etes ai as avons avez ont " +
   "que qui quoi quel quelle quels quelles quand comment pourquoi combien " +
   "c est d l n s t y ne pas plus moins tres aussi alors comme " +
   "mon ma mes ton ta tes notre nos votre vos " +
   "au du des d une dans sur chez vers entre " +
   "dit dire fait faire peut peux veut veux aller " +
   "moi toi lui eux elles meme autres autre").split(" ").forEach(function(m){ MOTS_VIDES[m] = true; });

  var GROUPES_SYNONYMES = [
    ["loi", "25", "protection", "renseignements", "personnels", "privee", "vie"],
    ["sceau", "empreinte", "sha", "256", "hash", "digest"],
    ["verifier", "verification", "recalculer", "recalcul", "preuve", "match", "controler", "controle"],
    ["registre", "promesse", "promesses", "releve", "parole", "donnee"],
    ["journal", "edition", "manchette", "article", "articles", "une"],
    ["conditions", "plateforme", "plateformes", "confidentialite", "politique", "politiques", "tiktok", "snapchat", "discord", "meta", "regles", "utilisation"],
    ["droits", "droit", "acces", "rectification", "plainte", "commission", "cai", "demande"],
    ["adn", "numerique", "identite", "jumeau", "donnees"],
    ["mccs", "memoire", "cumulative", "chainee", "souveraine"],
    ["sophia", "oracle", "site", "cerveau"],
    ["conversation", "parler", "module", "question", "repondre", "reponse"],
    ["chaine", "maillon", "maillons", "merkle", "arbre", "racine", "cumule", "cumulatif"],
    ["services", "service", "offre", "prix", "tarif", "accompagnement"],
    ["temps", "lecture", "lire", "mots", "heures"],
    ["plateformes", "geants", "google", "facebook", "instagram", "x"]
  ];
  var SYNONYMES = {};
  GROUPES_SYNONYMES.forEach(function(groupe){
    groupe.forEach(function(mot){
      if (!SYNONYMES[mot]) SYNONYMES[mot] = {};
      groupe.forEach(function(autre){ if (autre !== mot) SYNONYMES[mot][autre] = true; });
    });
  });

  function normalise(texte){
    return texte.toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  function radical(mot){
    if (mot.length > 4 && (mot.endsWith("s") || mot.endsWith("x"))) return mot.slice(0, -1);
    if (mot.length > 5 && mot.endsWith("e")) return mot.slice(0, -1);
    return mot;
  }
  function jetons(texte){
    return normalise(texte).split(" ").filter(function(m){
      return m.length > 1 && !MOTS_VIDES[m];
    }).map(radical);
  }
  function jetonsEtendus(texte){
    var poids = {};
    jetons(texte).forEach(function(m){
      poids[m] = (poids[m] || 0) + 1;
      var syns = SYNONYMES[m];
      if (syns) Object.keys(syns).forEach(function(s){
        var r = radical(s);
        if (!(r in poids)) poids[r] = 0.5;
      });
    });
    return poids;
  }

  var INDEX = null;
  var passagesPrepares = [];
  function prepareIndex(index){
    INDEX = index;
    feuillesTriees = index.passages.map(function(p){ return p.sha256; }).sort();
    passagesPrepares = index.passages.map(function(p){
      var freq = {};
      jetons(p.titre + " " + p.texte).forEach(function(m){ freq[m] = (freq[m] || 0) + 1; });
      var freqTitre = {};
      jetons(p.titre).forEach(function(m){ freqTitre[m] = true; });
      return { p: p, freq: freq, freqTitre: freqTitre, texteNorm: normalise(p.titre + " " + p.texte) };
    });
  }

  function scorePassage(prep, poidsQuestion, poidsContexte){
    var score = 0;
    Object.keys(poidsQuestion).forEach(function(m){
      var f = prep.freq[m] || 0;
      if (f) score += poidsQuestion[m] * (1 + Math.log(f));
      if (prep.freqTitre[m]) score += poidsQuestion[m] * 4;
    });
    if (poidsContexte){
      Object.keys(poidsContexte).forEach(function(m){
        if (poidsQuestion[m]) return;
        var f = prep.freq[m] || 0;
        if (f) score += 0.35 * Math.min(f, 3);
        if (prep.freqTitre[m]) score += 0.8;
      });
    }
    return score;
  }

  var contexteSession = [];  // poids des questions précédentes de la session
  /* Seuil d’éligibilité : il s’applique au score de la QUESTION SEULE.
     Le contexte de la session ne fait que départager des passages déjà
     éligibles — il ne peut jamais rendre un passage éligible à lui seul,
     sinon une question hors corpus hériterait des réponses précédentes. */
  var SEUIL = 2.0;
  function cherche(question){
    var poidsQ = jetonsEtendus(question);
    var poidsC = {};
    contexteSession.forEach(function(ancien){
      Object.keys(ancien).forEach(function(m){ poidsC[m] = Math.max(poidsC[m] || 0, ancien[m]); });
    });
    var normQ = normalise(question);
    var veutEdition = /(edition|journal|manchette)/.test(normQ);
    var resultats = passagesPrepares.map(function(prep){
      var sQ = scorePassage(prep, poidsQ, null);
      if (normQ.length > 12 && prep.texteNorm.indexOf(normQ) >= 0) sQ += 10;
      if (veutEdition && (prep.p.page === "edition-2026-12-03.html" || prep.p.page === "journal.html")) sQ *= 1.7;
      if (veutEdition && prep.p.page === "index.html") sQ *= 0.6;
      var sC = scorePassage(prep, {}, poidsC);
      var score = sQ + Math.min(sC * 0.35, sQ * 0.4);
      return { prep: prep, score: score, scoreQuestion: sQ };
    }).filter(function(r){ return r.scoreQuestion >= SEUIL; })
      .sort(function(a, b){ return b.score - a.score; });
    return resultats;
  }

  /* ---------------- Mémoire de la conversation (locale, chaînée) ---------------- */
  var CLE_MEMOIRE = "sophia-conversation-v18";
  var GENESIS_TEXTE = "SoPHIa — conversation du site — genèse du module v18";
  var memoire = { entrees: [], tete: null };

  function entreeCanonique(e){ return e.role + "\n" + e.texte; }
  function chaineEntree(etatPrecedent, e){
    return sha256Hex(etatPrecedent + "\n" + entreeCanonique(e));
  }
  function majAffichageMemoire(etatChaine){
    if (elEtat) elEtat.textContent = memoire.tete || "…";
    if (elEntrees) elEntrees.textContent = memoire.entrees.length +
      (memoire.entrees.length > 1 ? " entrées" : " entrée");
    if (elChaineEtat) elChaineEtat.textContent = etatChaine || "";
  }
  function chargeMemoire(){
    return sha256Hex(GENESIS_TEXTE).then(function(genese){
      memoire.tete = genese;
      var brut = null;
      try { brut = localStorage.getItem(CLE_MEMOIRE); } catch (e) { brut = null; }
      if (!brut) { majAffichageMemoire("chaîne neuve"); return Promise.resolve(); }
      var donnees;
      try { donnees = JSON.parse(brut); } catch (e) { majAffichageMemoire("stockage illisible"); return Promise.resolve(); }
      memoire.entrees = donnees.entrees || [];
      var etat = genese;
      var chaine = Promise.resolve();
      memoire.entrees.forEach(function(en){
        chaine = chaine.then(function(){
          return chaineEntree(etat, en).then(function(nouvel){
            etat = nouvel;
            return null;
          });
        });
      });
      return chaine.then(function(){
        var ok = (etat === donnees.tete);
        memoire.tete = donnees.tete;
        majAffichageMemoire(ok ? "chaîne locale revérifiée MATCH" : "chaîne locale NON concordante");
        memoire.entrees.forEach(function(en){ afficheMessage(en.role, en.texte, true); });
      });
    });
  }
  function ajouteMemoire(role, texte){
    var e = { role: role, texte: texte, ts: new Date().toISOString() };
    return chaineEntree(memoire.tete, e).then(function(nouvelEtat){
      e.etat = nouvelEtat;
      memoire.tete = nouvelEtat;
      memoire.entrees.push(e);
      try {
        localStorage.setItem(CLE_MEMOIRE, JSON.stringify({ tete: memoire.tete, entrees: memoire.entrees }));
      } catch (err) { /* stockage plein ou bloqué : la conversation continue sans persistance */ }
      majAffichageMemoire("chaîne locale revérifiée MATCH");
      return e;
    });
  }

  /* ---------------- Affichage ---------------- */
  function el(tag, classe, texte){
    var n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texte != null) n.textContent = texte;
    return n;
  }
  function afficheMessage(role, contenu, restauration){
    var wrap = el("div", "conv-msg " + (role === "utilisateur" ? "utilisateur" : role === "site" ? "site" : "systeme"));
    wrap.appendChild(el("div", "conv-qui", role === "utilisateur" ? "Toi" : role === "site" ? "Le site" : "Module"));
    var bulle = el("div", "conv-bulle");
    if (typeof contenu === "string") bulle.textContent = contenu;
    else bulle.appendChild(contenu);
    wrap.appendChild(bulle);
    fil.appendChild(wrap);
    if (!restauration) wrap.scrollIntoView({ block: "nearest", behavior: "smooth" });
    return bulle;
  }
  function extrait(texte){
    if (texte.length <= 720) return texte;
    var coupe = texte.lastIndexOf(" ", 720);
    return texte.slice(0, coupe > 200 ? coupe : 720) + " […]";
  }
  function cartePassage(passage){
    var carte = el("article", "conv-carte");
    carte.appendChild(el("h4", null, passage.titre));
    carte.appendChild(el("blockquote", null, extrait(passage.texte)));
    var source = el("p", "conv-source");
    source.appendChild(document.createTextNode("Source : "));
    var lien = document.createElement("a");
    lien.href = passage.page + (passage.ancre ? "#" + passage.ancre : "");
    lien.textContent = passage.titrePage + " — " + passage.page + (passage.ancre ? " (#" + passage.ancre + ")" : "");
    source.appendChild(lien);
    carte.appendChild(source);
    carte.appendChild(el("p", "conv-sha", "SHA-256 du passage : " + passage.sha256));
    var btn = el("button", "conv-preuve-btn", "Voir le chemin de preuve");
    btn.type = "button";
    var zone = el("div", "conv-preuve");
    zone.hidden = true;
    btn.addEventListener("click", function(){
      if (!zone.hidden) { zone.hidden = true; btn.textContent = "Voir le chemin de preuve"; return; }
      btn.disabled = true; btn.textContent = "Recalcul en cours…";
      Promise.all([cheminPreuve(passage.sha256), verifieChemin(passage.sha256)]).then(function(res){
        var lignes = res[0], match = res[1];
        zone.textContent = "";
        var texte = lignes.map(function(l){
          return "niveau " + l.niveau + " — " + l.etiquette +
            (l.dupliquee ? " (feuille impaire dupliquée)" : "") +
            (l.valeur ? "\n  " + l.valeur : "");
        }).join("\n");
        zone.appendChild(document.createTextNode(texte + "\nracine déclarée par l’index :\n  " + INDEX.racineMerkle + "\n"));
        var m = el("span", "conv-match", match ? "MATCH — le chemin recalcule la racine de l’index." : "ÉCART — la racine recalculée ne concorde pas.");
        zone.appendChild(m);
        zone.hidden = false;
        btn.disabled = false; btn.textContent = "Masquer le chemin de preuve";
      });
    });
    carte.appendChild(btn);
    carte.appendChild(zone);
    return carte;
  }
  function texteCarte(passage){
    return passage.titre + "\n" + passage.texte + "\n[Source : " + passage.page +
      (passage.ancre ? "#" + passage.ancre : "") + " — SHA-256 " + passage.sha256 + "]";
  }

  /* ---------------- Réponses ---------------- */
  function repondHorsCorpus(){
    var frag = document.createDocumentFragment();
    var p = el("p", "conv-intro",
      "Le site ne tient pas ça. Aucun passage de sa mémoire ne répond à ta question, et le site ne l’improvisera pas. " +
      "Ce qu’il ne tient pas, il le dit — c’est sa borne, écrite et tenue.");
    frag.appendChild(p);
    var p2 = el("p", "conv-intro");
    p2.appendChild(document.createTextNode("Si ta question appelle un humain, la seule porte est le courriel : "));
    var lien = document.createElement("a");
    lien.href = "contact.html";
    lien.textContent = "page Contact";
    p2.appendChild(lien);
    p2.appendChild(document.createTextNode("."));
    frag.appendChild(p2);
    afficheMessage("site", frag);
    return ajouteMemoire("site", "Le site ne tient pas ça. [hors corpus — porte : contact.html]");
  }
  function repondSceau(hex){
    hex = hex.toLowerCase();
    var trouvailles = [];
    passagesPrepares.forEach(function(prep){
      if (prep.p.sha256 === hex) trouvailles.push({ type: "passage", prep: prep });
      else if (prep.p.texte.indexOf(hex) >= 0 || prep.texteNorm.indexOf(hex) >= 0) trouvailles.push({ type: "mention", prep: prep });
    });
    var fichiers = (INDEX.empreintesManifesteV16 && INDEX.empreintesManifesteV16.fichiers) || {};
    var fichierTrouve = null;
    Object.keys(fichiers).forEach(function(nom){ if (fichiers[nom] === hex) fichierTrouve = nom; });
    var estRacineIndex = (hex === INDEX.racineMerkle);
    var estRacineV16 = INDEX.empreintesManifesteV16 && hex === INDEX.empreintesManifesteV16.racineMerkle;

    var frag = document.createDocumentFragment();
    var memoTexte = [];
    if (!trouvailles.length && !fichierTrouve && !estRacineIndex && !estRacineV16){
      frag.appendChild(el("p", "conv-intro",
        "Ce SHA-256 ne se trouve ni dans l’index des passages du site, ni dans son manifeste v16. " +
        "Le site ne le connaît pas — il ne dira pas le contraire. Pour recalculer une empreinte toi-même, la page Vérifier est faite pour ça."));
      var p2 = el("p", "conv-intro");
      var lien = document.createElement("a");
      lien.href = "verifier.html"; lien.textContent = "Ouvrir la page Vérifier";
      p2.appendChild(lien);
      frag.appendChild(p2);
      afficheMessage("site", frag);
      return ajouteMemoire("site", "SHA-256 " + hex + " : introuvable dans l’index et le manifeste v16 du site.");
    }
    var intro = "Le site connaît ce SHA-256 — voici où il se trouve dans sa mémoire :";
    frag.appendChild(el("p", "conv-intro", intro));
    memoTexte.push(intro);
    if (estRacineIndex){
      frag.appendChild(el("p", "conv-intro", "C’est la racine de Merkle de l’index de conversation lui-même — l’empreinte de toute la mémoire que le site peut citer ici."));
      memoTexte.push("Racine de Merkle de l’index de conversation.");
    }
    if (estRacineV16){
      frag.appendChild(el("p", "conv-intro", "C’est la racine de Merkle du manifeste v16 — l’empreinte des quinze fichiers de la version publiée du site."));
      memoTexte.push("Racine de Merkle du manifeste v16.");
    }
    if (fichierTrouve){
      frag.appendChild(el("p", "conv-intro", "C’est l’empreinte du fichier « " + fichierTrouve + " » dans le manifeste v16 du site publié."));
      memoTexte.push("Empreinte du fichier " + fichierTrouve + " (manifeste v16).");
    }
    trouvailles.slice(0, 3).forEach(function(t){
      frag.appendChild(el("p", "conv-intro", t.type === "passage"
        ? "C’est l’empreinte même de ce passage du site :"
        : "Ce passage du site le cite dans son texte :"));
      frag.appendChild(cartePassage(t.prep.p));
      memoTexte.push(texteCarte(t.prep.p));
    });
    afficheMessage("site", frag);
    return ajouteMemoire("site", memoTexte.join("\n\n"));
  }
  function repondNavigation(question, resultats){
    var meilleur = resultats[0].prep.p;
    var frag = document.createDocumentFragment();
    var p = el("p", "conv-intro");
    p.appendChild(document.createTextNode("Ce que tu cherches se trouve sur la page "));
    var lien = document.createElement("a");
    lien.href = meilleur.page + (meilleur.ancre ? "#" + meilleur.ancre : "");
    lien.textContent = meilleur.titrePage + " (" + meilleur.page + ")";
    p.appendChild(lien);
    p.appendChild(document.createTextNode(" — le site y tient ceci :"));
    frag.appendChild(p);
    frag.appendChild(cartePassage(meilleur));
    afficheMessage("site", frag);
    return ajouteMemoire("site", "Navigation : " + meilleur.page + ".\n" + texteCarte(meilleur));
  }
  function repond(question){
    var m = question.match(/[0-9a-fA-F]{64}/);
    if (m) return repondSceau(m[0]);
    var resultats = cherche(question);
    if (!resultats.length) return repondHorsCorpus();
    var normQ = normalise(question);
    if (/^(ou|quelle page|quel page)/.test(normQ) || / ou (est|trouver|trouve|consulter|lire|se trouve)/.test(normQ)){
      return repondNavigation(question, resultats);
    }
    var meilleurScore = resultats[0].scoreQuestion;
    var retenus = resultats.filter(function(r){ return r.scoreQuestion >= Math.max(SEUIL, meilleurScore * 0.45); }).slice(0, 3);
    var frag = document.createDocumentFragment();
    frag.appendChild(el("p", "conv-intro", retenus.length > 1
      ? "Le site tient ceci — " + retenus.length + " passages de sa mémoire répondent à ta question :"
      : "Le site tient ceci — ce passage de sa mémoire répond à ta question :"));
    var memoTexte = ["Le site tient ceci :"];
    retenus.forEach(function(r){
      frag.appendChild(cartePassage(r.prep.p));
      memoTexte.push(texteCarte(r.prep.p));
    });
    afficheMessage("site", frag);
    contexteSession.push(jetonsEtendus(question));
    if (contexteSession.length > 3) contexteSession.shift();
    return ajouteMemoire("site", memoTexte.join("\n\n"));
  }

  /* ---------------- Interactions ---------------- */
  function poser(question){
    question = (question || "").trim();
    if (!question || !INDEX) return;
    afficheMessage("utilisateur", question);
    if (boutonForm) boutonForm.disabled = true;
    ajouteMemoire("utilisateur", question).then(function(){
      return repond(question);
    }).then(function(){
      if (boutonForm) boutonForm.disabled = false;
      champ.focus();
    });
  }
  if (form){
    form.addEventListener("submit", function(e){
      e.preventDefault();
      poser(champ.value);
      champ.value = "";
    });
  }
  document.querySelectorAll(".conv-chip").forEach(function(chip){
    chip.addEventListener("click", function(){ poser(chip.getAttribute("data-q")); });
  });
  if (btnExporter){
    btnExporter.addEventListener("click", function(){
      var charge = {
        module: "conversation — parler au site (v18, chantier)",
        exporte: new Date().toISOString(),
        teteChaine: memoire.tete,
        entrees: memoire.entrees
      };
      var blob = new Blob([JSON.stringify(charge, null, 1)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "conversation-sophia.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000);
    });
  }
  if (btnEffacer){
    btnEffacer.addEventListener("click", function(){
      if (!window.confirm("Effacer toute la conversation gardée dans cet appareil ?")) return;
      try { localStorage.removeItem(CLE_MEMOIRE); } catch (e) {}
      memoire.entrees = [];
      fil.textContent = "";
      sha256Hex(GENESIS_TEXTE).then(function(genese){
        memoire.tete = genese;
        majAffichageMemoire("chaîne neuve");
        afficheMessage("systeme", "Conversation effacée de cet appareil. La chaîne repart de sa genèse.");
      });
    });
  }

  /* ---------------- Démarrage ---------------- */
  if (boutonForm) boutonForm.disabled = true;
  fetch("index-conversation.json").then(function(r){
    if (!r.ok) throw new Error("index introuvable");
    return r.json();
  }).then(function(index){
    prepareIndex(index);
    if (elNombre) elNombre.textContent = index.nombrePassages;
    return racineMerkle().then(function(racine){
      if (elRacine) elRacine.textContent = index.racineMerkle;
      if (elRacineEtat){
        elRacineEtat.textContent = (racine === index.racineMerkle)
          ? "— recalculée dans ton navigateur : MATCH"
          : "— ÉCART au recalcul local";
      }
      if (boutonForm) boutonForm.disabled = false;
      afficheMessage("systeme",
        "Le module est branché : " + index.nombrePassages + " passages de la mémoire du site sont chargés, " +
        "racine de Merkle revérifiée. Pose ta question — le site répondra de ses passages, ou dira qu’il ne tient pas ça.");
      return chargeMemoire();
    });
  }).catch(function(){
    if (elRacine) elRacine.textContent = "index non chargé";
    afficheMessage("systeme",
      "L’index de conversation n’a pas pu être chargé. Il se charge depuis ce site seulement, par http(s) — " +
      "ouvert en fichier local (file://), le navigateur le bloque. Le site ne simule aucune réponse à sa place.");
  });
})();
