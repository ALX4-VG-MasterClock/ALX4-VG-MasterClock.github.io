(function(){
  "use strict";
  var reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PHI = 1.618033988749895;

  function groupe(hex){ return hex.replace(/(.{8})/g, "$1 ").trim(); }
  function sha256Hex(texte){
    if (!window.crypto || !crypto.subtle) return Promise.resolve(null);
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(texte)).then(function(buf){
      return Array.prototype.map.call(new Uint8Array(buf), function(b){
        return ("0" + b.toString(16)).slice(-2);
      }).join("");
    });
  }

  /* ================================================================
     LE FOND VIVANT — la spirale d’or grandit avec le défilement.
     Descendre = accumuler : la fraction dessinée de la spirale suit
     la progression dans la page, et chaque quart de tour franchi
     allume un maillon. Aucun défilement détourné : scroll natif,
     le canvas ne fait que lire la position.
     ================================================================ */
  var canvas = document.getElementById("esprit");
  var hero = document.getElementById("hero");
  var barre = document.getElementById("progres");
  var couche1 = document.getElementById("couche-1");
  var couche2 = document.getElementById("couche-2");

  if (canvas){
    var ctx = canvas.getContext("2d");
    var TH_MAX = Math.PI * 4.75, PAS = 0.02, N = Math.floor(TH_MAX / PAS);
    var R_MAX = Math.pow(PHI, TH_MAX / (Math.PI / 2));
    var points = [];           /* [θ, r normalisé 0..1] */
    for (var i = 0; i <= N; i++){
      var th = i * PAS;
      points.push([th, Math.pow(PHI, th / (Math.PI / 2)) / R_MAX]);
    }
    var MAILLONS = [];         /* un point par quart de tour */
    for (var k = 1; k <= 9; k++){
      var thq = k * Math.PI / 2;
      MAILLONS.push({ th: thq, rn: Math.pow(PHI, k) / R_MAX, frac: thq / TH_MAX });
    }

    var W = 0, H = 0, CX = 0, CY = 0, R = 0;
    function dimensionne(){
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      CX = W * (W > 900 ? 0.68 : 0.5);
      CY = H * 0.52;
      R = Math.min(W, H) * (W > 900 ? 0.47 : 0.44);
    }

    function xy(th, rn, echelle){
      var r = rn * R * echelle;
      return [CX + r * Math.cos(th), CY + r * Math.sin(th)];
    }

    function dessine(progression, respiration){
      ctx.clearRect(0, 0, W, H);
      var ech = 1 + respiration;
      /* Le fantôme : la chaîne à venir, à peine visible */
      ctx.beginPath();
      for (var i = 0; i <= N; i++){
        var p = xy(points[i][0], points[i][1], ech);
        if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      }
      ctx.strokeStyle = "rgba(217,171,85,0.07)";
      ctx.lineWidth = 1;
      ctx.stroke();
      /* La partie accumulée : jusqu’à la fraction du défilement */
      var nDessine = Math.max(2, Math.floor(progression * N));
      ctx.beginPath();
      for (var j = 0; j < nDessine; j++){
        var q = xy(points[j][0], points[j][1], ech);
        if (j === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
      }
      ctx.strokeStyle = "rgba(217,171,85,0.62)";
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.stroke();
      /* La tête de la chaîne : le maillon en cours, lumineux */
      var tete = xy(points[nDessine - 1][0], points[nDessine - 1][1], ech);
      ctx.beginPath();
      ctx.arc(tete[0], tete[1], 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "#e8bf74";
      ctx.shadowColor = "rgba(232,191,116,0.9)";
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.shadowBlur = 0;
      /* Les maillons : allumés quand le défilement les a franchis */
      MAILLONS.forEach(function(m){
        var pos = xy(m.th, m.rn, ech);
        var atteint = progression >= m.frac;
        ctx.beginPath();
        ctx.arc(pos[0], pos[1], atteint ? 4 : 2.4, 0, Math.PI * 2);
        if (atteint){
          ctx.fillStyle = "#0b0d10";
          ctx.fill();
          ctx.strokeStyle = "#d9ab55";
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(pos[0], pos[1], 1.4, 0, Math.PI * 2);
          ctx.fillStyle = "#e8bf74";
          ctx.fill();
        } else {
          ctx.fillStyle = "rgba(167,179,192,0.35)";
          ctx.fill();
        }
      });
    }

    function progressionCible(){
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? window.scrollY / max : 0;
      return Math.min(1, Math.max(0, p));
    }

    if (reduit){
      /* Mouvement réduit : la spirale entière, d’un coup, pour toujours */
      dimensionne();
      dessine(1, 0);
      if (barre) barre.style.width = "100%";
      window.addEventListener("resize", function(){ dimensionne(); dessine(1, 0); });
    } else {
      dimensionne();
      var courant = 0.06, pxCible = 0, pyCible = 0, px = 0, py = 0;
      var dernierDessin = -1, enCours = true;

      if (hero){
        hero.addEventListener("pointermove", function(e){
          var r = hero.getBoundingClientRect();
          pxCible = ((e.clientX - r.left) / r.width - 0.5) * 22;
          pyCible = ((e.clientY - r.top) / r.height - 0.5) * 16;
        });
        hero.addEventListener("pointerleave", function(){ pxCible = 0; pyCible = 0; });
      }

      function boucle(t){
        if (!enCours) return;
        var cible = 0.06 + 0.94 * progressionCible();
        courant += (cible - courant) * 0.075;
        if (Math.abs(cible - courant) < 0.0004) courant = cible;
        px += (pxCible - px) * 0.06;
        py += (pyCible - py) * 0.06;
        if (hero){
          hero.style.setProperty("--px", px.toFixed(2) + "px");
          hero.style.setProperty("--py", py.toFixed(2) + "px");
        }
        var defile = window.scrollY;
        if (couche1) couche1.style.transform = "translate3d(0," + (defile * -0.05).toFixed(1) + "px,0)";
        if (couche2) couche2.style.transform = "translate3d(0," + (defile * -0.11).toFixed(1) + "px,0)";
        if (barre) barre.style.width = (progressionCible() * 100).toFixed(2) + "%";
        /* La spirale respire tant que le haut de page est à l’écran */
        var respire = defile < window.innerHeight ? Math.sin(t * 0.00055) * 0.012 : 0;
        var empreinte = courant.toFixed(4) + "|" + respire.toFixed(4);
        if (empreinte !== dernierDessin){
          dessine(courant, respire);
          dernierDessin = empreinte;
        }
        requestAnimationFrame(boucle);
      }
      requestAnimationFrame(boucle);
      document.addEventListener("visibilitychange", function(){
        if (document.hidden){ enCours = false; }
        else if (!enCours){ enCours = true; requestAnimationFrame(boucle); }
      });
      var minuteur;
      window.addEventListener("resize", function(){
        clearTimeout(minuteur);
        minuteur = setTimeout(function(){ dimensionne(); dernierDessin = -1; }, 150);
      });
    }
  }

  /* ---------- Révélations au défilement ----------
     Passe animation 4 déc. 2026 : les éléments qui entrent ensemble
     dans l’écran — au chargement, le héros et les premiers blocs ;
     au défilement, chaque groupe qui franchit le seuil — arrivent
     en cascade : un délai --d échelonné est posé par lot, dans
     l’ordre de lecture, sauf si la page en a déjà écrit un.
     Le délai posé par lot est retiré une fois l’entrée jouée :
     il ne doit jamais retarder un survol. Mouvement réduit :
     aucun échelonnement, le CSS a déjà tout éteint. */
  if ("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(es){
      var lot = es.filter(function(e){ return e.isIntersecting; });
      lot.sort(function(a, b){
        var pos = a.target.compareDocumentPosition(b.target);
        return (pos & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
      });
      lot.forEach(function(e, i){
        var el = e.target;
        if (!reduit && !el.style.getPropertyValue("--d")){
          var delai = Math.min(i * 0.08, 0.56);
          if (delai > 0){
            el.style.setProperty("--d", delai.toFixed(2) + "s");
            setTimeout(function(){ el.style.removeProperty("--d"); }, delai * 1000 + 1150);
          }
        }
        el.classList.add("vu");
        io.unobserve(el);
      });
    }, { threshold: .15, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".rv").forEach(function(el){ io.observe(el); });
  } else {
    document.querySelectorAll(".rv").forEach(function(el){ el.classList.add("vu"); });
  }

  /* ---------- Compteurs de la chaîne : l’accumulation, une seule fois ---------- */
  function formate(n){ return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function animeCompte(el, cible){
    if (reduit){ el.textContent = formate(cible); return; }
    var debut = null, duree = 1600;
    function pas(t){
      if (!debut) debut = t;
      var p = Math.min((t - debut) / duree, 1);
      var ease = 1 - Math.pow(1 - p, 3);
      el.textContent = formate(Math.round(cible * ease));
      if (p < 1) requestAnimationFrame(pas);
    }
    requestAnimationFrame(pas);
  }
  if ("IntersectionObserver" in window){
    var ioCompte = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (e.isIntersecting){
          animeCompte(e.target, parseInt(e.target.getAttribute("data-compte") || "0", 10));
          ioCompte.unobserve(e.target);
        }
      });
    }, { threshold: .4 });
    document.querySelectorAll("[data-compte]").forEach(function(el){ ioCompte.observe(el); });
  }

  /* ---------- Démo de recalcul SHA-256 libre, dans le navigateur du visiteur ---------- */
  var champ = document.getElementById("recalcul-champ");
  var sortie = document.getElementById("recalcul-sortie");
  function recalcule(){
    sha256Hex(champ.value).then(function(hex){
      sortie.textContent = hex === null
        ? "Votre navigateur ne permet pas le calcul local — la chaîne, elle, se revérifie avec n’importe quel outil SHA-256."
        : groupe(hex);
    });
  }
  if (champ && sortie){
    champ.addEventListener("input", recalcule);
    recalcule();
  }

  /* ---------- Registre : recalculer l’empreinte du relevé, ici ---------- */
  var bouton = document.getElementById("recalculer");
  var bloc = document.getElementById("releve-canonique");
  var sortieReg = document.getElementById("recalcul-sortie");
  if (bouton && bloc && sortieReg){
    bouton.addEventListener("click", function(){
      var texte = bloc.textContent.replace(/\s+/g, " ").trim();
      sha256Hex(texte).then(function(hex){
        var cible = sortieReg.querySelector(".valeur");
        if (cible){
          cible.textContent = hex === null
            ? "Calcul local impossible dans ce navigateur — la même opération se refait avec n’importe quel outil SHA-256."
            : hex;
        }
        sortieReg.hidden = false;
      });
    });
  }

  /* ---------- Conversation : la porte ne simule rien ---------- */
  var form = document.getElementById("form-libre");
  if (form){
    form.addEventListener("submit", function(e){
      e.preventDefault();
      var note = document.getElementById("note-moteur");
      if (note){
        note.setAttribute("tabindex", "-1");
        note.focus();
        note.scrollIntoView({ behavior: reduit ? "auto" : "smooth", block: "center" });
      }
    });
  }

  /* ---------- La chaîne qui descend : elle court sur toute la page ----------
     Demande d’Alex, 4 déc. 2026 : « une chaîne qui descend, qui défile
     lorsqu’on défile la page ». Première version rejetée : marge fixe
     d’une hauteur d’écran, masquée sous 1024 px — invisible sur son
     iPhone. Refonte sur sa vision, verbatim : « pendant que tu
     descends, je veux qu’on voit la chaîne qui continue, qui se suit
     pis qui se connecte. »
     Mécanique : le conteneur #chaine-scroll (vide dans le HTML) est
     un rail absolu sur toute la hauteur du document ; les maillons
     sont construits ici pour la couvrir au complet, au pas de la
     chaîne (17 px sur écran large, 13 px sous 760 px). Chacun attend
     en fantôme, relevé et dévissé (voir style.css). Le front de
     lecture — bas du défilement + 82 % de l’écran — décide combien
     de maillons sont accrochés : quand le front atteint un maillon,
     il reçoit .allume et vient se connecter au précédent. La chaîne
     se suit donc sans rupture, section après section, et chaque
     nouveau maillon s’accroche visiblement au rythme réel de la
     descente. Le dernier accroché est la tête (.tete).
     Économie : un rAF ne part que sur scroll ; le DOM n’est touché
     que lorsque le nombre de maillons accrochés change.
     Mouvement réduit : la chaîne entière, accrochée, immobile.
     Sans JavaScript : pas de chaîne, et la page reste entière.
     — v16, chaînes réalistes (4 déc. 2026, demande d’Alex en
     appel : « des vraies chaînes, pas du dessin », « des deux
     côtés de la page ») : chaque maillon est un <svg> qui
     réemploie l’un des deux symboles maîtres définis une seule
     fois ci-dessous — anneau de face et anneau de profil, métal
     doré à dégradés multiples, reflet haut-gauche, ombre portée
     et ombre de creux dans le dessin même. Le conteneur du HTML
     est cloné en rail droit (.droite) : deux chaînes, des deux
     côtés de la page, qui s’accrochent en miroir sous la même
     progression de défilement.
     — v16, chaînes photoréalistes (4 déc. 2026, « Mieux que
     ça ») : au-dessus de ce système SVG — qui reste le repli
     intégral — une couche PHOTO peut prendre le relais dans les
     deux rails : chaine-photo.webp, photographie générée d’une
     vraie chaîne d’or, répétée verticalement, révélée en pleine
     matière par un masque qui suit le front de lecture, sur un
     fantôme désaturé (voir le bloc « imageChaine » plus bas et
     style.css). L’accrochage devient révélation continue ; la
     descente et les deux états (fantôme → plein) demeurent. */
  var chaineBoite = document.getElementById("chaine-scroll");
  if (chaineBoite){
    var NS_MAILLON = "http://www.w3.org/2000/svg";

    /* Les deux maillons maîtres, définis une seule fois pour
       toute la page : dégradés du métal, filtres de flou, et les
       deux anneaux (face / profil) en symboles. Chaque maillon
       affiché dans les rails n’est qu’un <use> qui les réemploie
       — le poids du réalisme est payé une fois, pas par maillon. */
    if (!document.getElementById("defs-maillons")){
      var defsSvg = document.createElementNS(NS_MAILLON, "svg");
      defsSvg.setAttribute("id", "defs-maillons");
      defsSvg.setAttribute("aria-hidden", "true");
      defsSvg.setAttribute("width", "0");
      defsSvg.setAttribute("height", "0");
      defsSvg.style.position = "absolute";
      defsSvg.innerHTML =
        "<defs>" +
        "<linearGradient id=\"or-face\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">" +
        "<stop offset=\"0\" stop-color=\"#7c5a1a\"/><stop offset=\".22\" stop-color=\"#caa14e\"/>" +
        "<stop offset=\".42\" stop-color=\"#f8e28e\"/><stop offset=\".58\" stop-color=\"#e7c268\"/>" +
        "<stop offset=\".78\" stop-color=\"#a37c2c\"/><stop offset=\"1\" stop-color=\"#66480f\"/>" +
        "</linearGradient>" +
        "<linearGradient id=\"or-profil\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\">" +
        "<stop offset=\"0\" stop-color=\"#503a0d\"/><stop offset=\".28\" stop-color=\"#b98f36\"/>" +
        "<stop offset=\".5\" stop-color=\"#faea9e\"/><stop offset=\".72\" stop-color=\"#c49a3e\"/>" +
        "<stop offset=\"1\" stop-color=\"#453008\"/>" +
        "</linearGradient>" +
        "<radialGradient id=\"or-creux\" cx=\".5\" cy=\".42\" r=\".65\">" +
        "<stop offset=\".55\" stop-color=\"#000000\" stop-opacity=\"0\"/>" +
        "<stop offset=\".85\" stop-color=\"#000000\" stop-opacity=\".26\"/>" +
        "<stop offset=\"1\" stop-color=\"#000000\" stop-opacity=\".48\"/>" +
        "</radialGradient>" +
        "<filter id=\"flou-maillon\" x=\"-40%\" y=\"-40%\" width=\"180%\" height=\"180%\"><feGaussianBlur stdDeviation=\"1.1\"/></filter>" +
        "<filter id=\"flou-fin\" x=\"-40%\" y=\"-40%\" width=\"180%\" height=\"180%\"><feGaussianBlur stdDeviation=\".55\"/></filter>" +
        "</defs>" +
        "<symbol id=\"maillon-face\" viewBox=\"0 0 36 60\">" +
        "<ellipse cx=\"18\" cy=\"54.5\" rx=\"11.5\" ry=\"3.4\" fill=\"#000000\" opacity=\".38\" filter=\"url(#flou-maillon)\"/>" +
        "<path fill-rule=\"evenodd\" fill=\"url(#or-face)\" d=\"M5,29 a13,24 0 1,0 26,0 a13,24 0 1,0 -26,0 Z M11,29 a7,18 0 1,0 14,0 a7,18 0 1,0 -14,0 Z\"/>" +
        "<path fill-rule=\"evenodd\" fill=\"none\" stroke=\"#2e2004\" stroke-opacity=\".5\" stroke-width=\".8\" d=\"M5,29 a13,24 0 1,0 26,0 a13,24 0 1,0 -26,0 Z M11,29 a7,18 0 1,0 14,0 a7,18 0 1,0 -14,0 Z\"/>" +
        "<ellipse cx=\"18\" cy=\"29\" rx=\"7\" ry=\"18\" fill=\"url(#or-creux)\"/>" +
        "<ellipse cx=\"18\" cy=\"29\" rx=\"6.4\" ry=\"17.4\" fill=\"none\" stroke=\"#2a1c02\" stroke-opacity=\".38\" stroke-width=\"1.6\" filter=\"url(#flou-fin)\"/>" +
        "<rect x=\"6.6\" y=\"18\" width=\"2\" height=\"22\" rx=\"1\" fill=\"#ffffff\" opacity=\".26\" filter=\"url(#flou-fin)\"/>" +
        "<path d=\"M8,29 A10,21 0 0 1 21.4,9.3\" fill=\"none\" stroke=\"#fffbe8\" stroke-opacity=\".9\" stroke-width=\"2.4\" stroke-linecap=\"round\" filter=\"url(#flou-fin)\"/>" +
        "<path d=\"M27.4,36.2 A10,21 0 0 1 23.7,46.2\" fill=\"none\" stroke=\"#ffe9a8\" stroke-opacity=\".4\" stroke-width=\"2\" stroke-linecap=\"round\" filter=\"url(#flou-fin)\"/>" +
        "</symbol>" +
        "<symbol id=\"maillon-profil\" viewBox=\"0 0 36 60\">" +
        "<ellipse cx=\"18\" cy=\"54.5\" rx=\"10\" ry=\"3.2\" fill=\"#000000\" opacity=\".38\" filter=\"url(#flou-maillon)\"/>" +
        "<path fill-rule=\"evenodd\" fill=\"url(#or-profil)\" d=\"M18,5 a7.5,7.5 0 0 1 7.5,7.5 v35 a7.5,7.5 0 0 1 -7.5,7.5 a7.5,7.5 0 0 1 -7.5,-7.5 v-35 a7.5,7.5 0 0 1 7.5,-7.5 Z M18,10.5 a3,3 0 0 1 3,3 v33 a3,3 0 0 1 -3,3 a3,3 0 0 1 -3,-3 v-33 a3,3 0 0 1 3,-3 Z\"/>" +
        "<path fill-rule=\"evenodd\" fill=\"none\" stroke=\"#2e2004\" stroke-opacity=\".5\" stroke-width=\".8\" d=\"M18,5 a7.5,7.5 0 0 1 7.5,7.5 v35 a7.5,7.5 0 0 1 -7.5,7.5 a7.5,7.5 0 0 1 -7.5,-7.5 v-35 a7.5,7.5 0 0 1 7.5,-7.5 Z M18,10.5 a3,3 0 0 1 3,3 v33 a3,3 0 0 1 -3,3 a3,3 0 0 1 -3,-3 v-33 a3,3 0 0 1 3,-3 Z\"/>" +
        "<rect x=\"15\" y=\"10.5\" width=\"6\" height=\"39\" rx=\"3\" fill=\"#000000\" opacity=\".14\"/>" +
        "<rect x=\"15.6\" y=\"11\" width=\"4.8\" height=\"38\" rx=\"2.4\" fill=\"none\" stroke=\"#2a1c02\" stroke-opacity=\".35\" stroke-width=\"1.4\" filter=\"url(#flou-fin)\"/>" +
        "<rect x=\"16.6\" y=\"8\" width=\"2.8\" height=\"44\" rx=\"1.4\" fill=\"#ffffff\" opacity=\".34\" filter=\"url(#flou-fin)\"/>" +
        "<rect x=\"10.9\" y=\"10\" width=\"1.8\" height=\"40\" rx=\".9\" fill=\"#1f1402\" opacity=\".32\" filter=\"url(#flou-fin)\"/>" +
        "<rect x=\"23.3\" y=\"10\" width=\"1.8\" height=\"40\" rx=\".9\" fill=\"#1f1402\" opacity=\".22\" filter=\"url(#flou-fin)\"/>" +
        "</symbol>";
      document.body.insertBefore(defsSvg, document.body.firstChild);
    }

    /* Le rail droit : clone du conteneur posé dans le HTML,
       mêmes classes, positionné en miroir par .droite. */
    var chaineDroite = chaineBoite.cloneNode(false);
    chaineDroite.id = "chaine-scroll-d";
    chaineDroite.classList.add("droite");
    chaineBoite.parentNode.insertBefore(chaineDroite, chaineBoite.nextSibling);
    var rails = [
      { boite: chaineBoite, maillons: [] },
      { boite: chaineDroite, maillons: [] }
    ];

    var requeteMobile = window.matchMedia("(max-width: 760px)");
    var PAS_MAILLON = 21;    /* 30 px de haut − 9 px de recouvrement */
    var DECALAGE = 12;       /* marge du premier maillon */
    var allumesActuels = -1;

    function pasChaine(){
      if (requeteMobile.matches){ PAS_MAILLON = 14; DECALAGE = 10; }
      else { PAS_MAILLON = 21; DECALAGE = 12; }
    }

    function hauteurDocument(){
      return Math.max(
        document.documentElement.scrollHeight,
        document.body ? document.body.scrollHeight : 0);
    }

    function construitChaine(){
      pasChaine();
      var hauteur = hauteurDocument();
      var besoin = Math.max(8, Math.ceil((hauteur - DECALAGE) / PAS_MAILLON) + 1);
      rails.forEach(function(rail){
        rail.boite.style.height = hauteur + "px";
        if (besoin === rail.maillons.length) return;
        rail.boite.textContent = "";
        rail.maillons = [];
        for (var i = 0; i < besoin; i++){
          var m = document.createElement("span");
          m.className = "maillon";
          var anneau = document.createElementNS(NS_MAILLON, "svg");
          anneau.setAttribute("viewBox", "0 0 36 60");
          anneau.setAttribute("aria-hidden", "true");
          anneau.setAttribute("focusable", "false");
          var emploi = document.createElementNS(NS_MAILLON, "use");
          emploi.setAttribute("href", i % 2 ? "#maillon-profil" : "#maillon-face");
          emploi.setAttribute("width", "36");
          emploi.setAttribute("height", "60");
          anneau.appendChild(emploi);
          m.appendChild(anneau);
          rail.boite.appendChild(m);
          rail.maillons.push(m);
        }
        /* Le vidage (textContent) a pu emporter les couches
           photo : on les repose, dans l’ordre, au-dessus des
           maillons reconstruits. */
        if (rail.fantome){
          rail.boite.appendChild(rail.fantome);
          rail.boite.appendChild(rail.pleine);
          rail.boite.appendChild(rail.tetePhoto);
        }
      });
      allumesActuels = -1;
    }

    /* Couche photo (voir plus bas) : false tant que l’image
       photoréaliste n’a pas chargé ; la chaîne SVG reste alors
       seule en scène — c’est le repli intégral. */
    var photoPret = false;

    function poseChaine(){
      var hDoc = hauteurDocument();
      var front = reduit ? hDoc
                         : window.scrollY + window.innerHeight * 0.82;
      /* La révélation photo est CONTINUE : elle suit le front
         exact à chaque appel, indépendamment du compteur de
         maillons SVG (qui, lui, ne touche au DOM que lorsqu’il
         change). Le masque de la couche .pleine s’arrête au
         front ; le point d’or de la tête s’y pose. */
      if (photoPret){
        var frontPhoto = Math.max(0, Math.min(hDoc, front));
        rails.forEach(function(rail){
          if (!rail.pleine) return;
          rail.pleine.style.clipPath =
            "inset(0 0 " + (hDoc - frontPhoto) + "px 0)";
          if (rail.tetePhoto){
            rail.tetePhoto.style.top = frontPhoto + "px";
            rail.tetePhoto.style.opacity = reduit ? "0" : "1";
          }
        });
      }
      var cible;
      if (reduit){
        cible = rails[0].maillons.length;
      } else {
        cible = Math.floor((front - DECALAGE) / PAS_MAILLON) + 1;
        cible = Math.max(3, Math.min(rails[0].maillons.length, cible));
      }
      if (cible === allumesActuels) return;
      /* Les deux rails reçoivent la même cible : les chaînes
         s’accrochent en miroir, au même front de lecture. */
      rails.forEach(function(rail){
        rail.maillons.forEach(function(m, i){
          m.classList.toggle("allume", i < cible);
          m.classList.toggle("tete", !reduit && i === cible - 1);
        });
      });
      allumesActuels = cible;
    }

    /* — v16, chaînes PHOTORÉALISTES (4 déc. 2026, « Mieux que
       ça ») : la matière des rails devient une photographie —
       chaine-photo.webp, une période complète d’une vraie chaîne
       d’or générée photoréaliste, raccordée sans couture visible
       et répétée verticalement (voir style.css). On ne bascule
       que si l’image charge pour vrai : à onload, chaque rail
       reçoit ses trois couches (.fantome, .pleine, tête) et la
       classe .photo qui masque les maillons SVG ; à onerror,
       rien ne se pose et la chaîne SVG demeure, intacte — le
       repli n’est pas une rustine, c’est l’état par défaut. */
    var imageChaine = new Image();
    imageChaine.onload = function(){
      rails.forEach(function(rail){
        var fantome = document.createElement("div");
        fantome.className = "chaine-photo fantome";
        fantome.setAttribute("aria-hidden", "true");
        var pleine = document.createElement("div");
        pleine.className = "chaine-photo pleine";
        pleine.setAttribute("aria-hidden", "true");
        var tetePhoto = document.createElement("div");
        tetePhoto.className = "chaine-tete-photo";
        tetePhoto.setAttribute("aria-hidden", "true");
        rail.boite.appendChild(fantome);
        rail.boite.appendChild(pleine);
        rail.boite.appendChild(tetePhoto);
        rail.fantome = fantome;
        rail.pleine = pleine;
        rail.tetePhoto = tetePhoto;
        rail.boite.classList.add("photo");
      });
      photoPret = true;
      poseChaine();
    };
    imageChaine.src = "chaine-photo.webp";

    construitChaine();
    if (reduit){
      poseChaine();
    } else {
      /* Un premier rendu en état d’attente, puis l’accrochage initial
         au cadre suivant : les maillons déjà franchis se connectent
         sous les yeux au lieu d’apparaître déjà posés. */
      requestAnimationFrame(function(){ poseChaine(); });
      var chaineEnAttente = false;
      window.addEventListener("scroll", function(){
        if (chaineEnAttente) return;
        chaineEnAttente = true;
        requestAnimationFrame(function(){
          chaineEnAttente = false;
          poseChaine();
        });
      }, { passive: true });
      var minuteurChaine;
      window.addEventListener("resize", function(){
        clearTimeout(minuteurChaine);
        minuteurChaine = setTimeout(function(){
          construitChaine();
          poseChaine();
        }, 150);
      });
      window.addEventListener("load", function(){
        construitChaine();
        poseChaine();
      });
    }
  }

  /* ================================================================
     DIRECTION v16 — LE SAUT IMMERSIF, 4 décembre 2026 (chantier)
     Quatre comportements, tous en enrichissement : le sommaire
     suit la lecture, les chapitres s’allument, le héros prend de
     la profondeur au défilement, et les éléments répondent à la
     main (aimant, halo, inclinaison — pointeur fin seulement).
     Mouvement réduit ou pas de pointeur fin : rien de tout cela
     ne se pose, la version statique reste entière.
     ================================================================ */
  var pointeurFin = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Le sommaire suit la lecture ---------- */
  var nav = document.querySelector("nav.sommaire-nav");
  if (nav){
    var majNav = function(){
      nav.classList.toggle("defile", window.scrollY > 24);
    };
    window.addEventListener("scroll", majNav, { passive: true });
    majNav();
    /* Sur l’accueil, les chapitres de la une éclairent l’entrée du
       sommaire qui mène à leur page (Journal, Registre, Conversation). */
    var correspondances = { journal: "journal.html", registre: "registre.html", conversation: "conversation.html" };
    var sectionsSpy = Object.keys(correspondances)
      .map(function(id){ return document.getElementById(id); })
      .filter(Boolean);
    if (sectionsSpy.length && "IntersectionObserver" in window){
      var liensNav = {};
      nav.querySelectorAll("a[href]").forEach(function(a){
        liensNav[a.getAttribute("href")] = a;
      });
      var ioSpy = new IntersectionObserver(function(es){
        es.forEach(function(e){
          if (!e.isIntersecting) return;
          var lien = liensNav[correspondances[e.target.id]];
          if (!lien) return;
          Object.keys(liensNav).forEach(function(k){ liensNav[k].classList.remove("en-cours"); });
          lien.classList.add("en-cours");
        });
      }, { rootMargin: "-42% 0px -50% 0px" });
      sectionsSpy.forEach(function(s){ ioSpy.observe(s); });
    }
  }

  /* ---------- Les chapitres s’allument : l’ambiance des sections ---------- */
  var chapitres = document.querySelectorAll("section.plein, section.bloc, div.bloc, .devise, .entete-page");
  if ("IntersectionObserver" in window){
    var ioChap = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (e.isIntersecting){
          e.target.classList.add("actif");
          ioChap.unobserve(e.target);
        }
      });
    }, { threshold: .12, rootMargin: "0px 0px -8% 0px" });
    chapitres.forEach(function(s){ ioChap.observe(s); });
  } else {
    chapitres.forEach(function(s){ s.classList.add("actif"); });
  }

  /* ---------- Héros : la profondeur au défilement ---------- */
  if (hero && !reduit){
    var heroEnAttente = false;
    var majHero = function(){
      heroEnAttente = false;
      var y = window.scrollY, h = window.innerHeight;
      if (y > h * 1.4) return;
      hero.style.setProperty("--psy", (y * 0.14).toFixed(1) + "px");
      hero.style.setProperty("--fondu", (Math.min(y / h, 1) * 0.85).toFixed(3));
    };
    window.addEventListener("scroll", function(){
      if (heroEnAttente) return;
      heroEnAttente = true;
      requestAnimationFrame(majHero);
    }, { passive: true });
    majHero();
  }

  /* ---------- Micro-interactions : aimant, halo, inclinaison ---------- */
  if (pointeurFin && !reduit){
    document.querySelectorAll(".cta, .libre button").forEach(function(el){
      el.addEventListener("pointermove", function(e){
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--mtx", (dx * 7).toFixed(1) + "px");
        el.style.setProperty("--mty", (dy * 5).toFixed(1) + "px");
      });
      el.addEventListener("pointerleave", function(){
        el.style.setProperty("--mtx", "0px");
        el.style.setProperty("--mty", "0px");
      });
    });
    document.querySelectorAll(".sceau-boite, .spirale-cadre, .porte, .card").forEach(function(el){
      var inclinable = el.classList.contains("sceau-boite") || el.classList.contains("spirale-cadre");
      el.addEventListener("pointermove", function(e){
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        if (inclinable){
          el.style.setProperty("--ry", ((px - 0.5) * 5).toFixed(2) + "deg");
          el.style.setProperty("--rx", ((0.5 - py) * 5).toFixed(2) + "deg");
        }
      });
      el.addEventListener("pointerleave", function(){
        if (inclinable){
          el.style.setProperty("--rx", "0deg");
          el.style.setProperty("--ry", "0deg");
        }
      });
    });
  }
})();
