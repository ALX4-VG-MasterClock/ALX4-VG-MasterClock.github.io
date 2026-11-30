/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Compilation du livre du corpus : assemble l'état actuel du
 * corpus du site en un ouvrage structuré (page de titre, sommaire,
 * textes avec leurs empreintes, racine de Merkle, notice d'auteur),
 * prêt à imprimer ou à déposer. La compilation est mécanique : elle
 * assemble et cite, elle n'écrit aucun texte nouveau.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

function compilerLivre(corpusData, dateISO) {
  const entrees = corpusData.entrees || [];
  const sommaire = entrees.map((e, i) => `<li><a href="#p${i}">${(e.titre || e.page)}</a></li>`).join('\n');
  const corps = entrees.map((e, i) => `
<section id="p${i}">
<h2>${(e.titre || e.page)}</h2>
<p><small>Page : ${e.page} — empreinte du texte : ${e.sha256}</small></p>
<p>${(e.extrait || '')}</p>
</section>`).join('\n');
  return `<!DOCTYPE html>
<html lang="fr-CA">
<head><meta charset="utf-8">
<title>Le livre du corpus — SoPHIa</title>
</head>
<body>
<header>
<h1>Le livre du corpus</h1>
<p>L'état des connaissances du site « Tes données et la Loi 25 », compilé mécaniquement le ${dateISO}.</p>
<p>Auteur : <strong>Alexandre Vautour Gagnon</strong> — ORCID : https://orcid.org/0009-0006-9124-4407 — Sainte-Martine, Québec, Canada.<br>
© Alexandre Vautour Gagnon — tous droits réservés.</p>
<p>Racine de Merkle du corpus : <code>${corpusData.racineMerkle || ''}</code><br>
${entrees.length} pages compilées. Chaque texte porte l'empreinte de sa version au moment de la compilation ; le site vivant reste la référence.</p>
</header>
<nav><h2>Sommaire</h2><ol>
${sommaire}
</ol></nav>
<main>
${corps}
</main>
</body>
</html>`;
}

export { compilerLivre };
