/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Module — Pré-audit Loi 25 d'une page : lit le code source d'une page
 * qu'on lui donne et signale ce qui s'y voit — mention du responsable de
 * la protection des renseignements personnels, politique de
 * confidentialité, traceurs tiers connus, bandeau de témoins.
 * Borne, écrite : un navigateur ne peut pas aller lire le site d'un
 * autre domaine (CORS) — le pré-audit analyse la page fournie (code
 * source collé) ; il signale des présences visibles, il ne certifie pas
 * une conformité.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

const TRACEURS = [
  { motif: 'googletagmanager.com', nom: 'Google Tag Manager' },
  { motif: 'google-analytics.com', nom: 'Google Analytics' },
  { motif: 'analytics.google.com', nom: 'Google Analytics' },
  { motif: 'connect.facebook.net', nom: 'Pixel Meta (Facebook)' },
  { motif: 'doubleclick.net', nom: 'Google DoubleClick' },
  { motif: 'hotjar.com', nom: 'Hotjar' },
  { motif: 'clarity.ms', nom: 'Microsoft Clarity' },
  { motif: 'ads.linkedin.com', nom: 'LinkedIn Insight' },
  { motif: 'static.ads-twitter.com', nom: 'Pixel X (Twitter)' },
  { motif: 'tiktok.com/i18n/pixel', nom: 'Pixel TikTok' },
  { motif: 'matomo', nom: 'Matomo (auto-hébergé possible)' },
  { motif: 'plausible.io', nom: 'Plausible' }
];

function preAuditer(html) {
  const source = String(html || '');
  const minuscules = source.toLowerCase();
  const trouvailles = [];
  const aRPRP = /responsable de la protection des renseignements personnels|rprp|privacy officer|chief privacy/.test(minuscules);
  trouvailles.push({ point: 'Mention du responsable de la protection des renseignements personnels (RPRP)', etat: aRPRP ? 'présente dans la page fournie' : 'NON repérée dans la page fournie' });
  const aPolitique = /politique de confidentialité|privacy policy|politique-de-confidentialite|privacy-policy/.test(minuscules);
  trouvailles.push({ point: 'Politique de confidentialité (mention ou lien)', etat: aPolitique ? 'présente' : 'NON repérée' });
  const aBandeau = /cookie|témoin|consentement|consent/.test(minuscules) && /accepter|refuser|accept|refuse/.test(minuscules);
  trouvailles.push({ point: 'Bandeau de témoins avec choix visible', etat: aBandeau ? 'indices présents' : 'NON repéré' });
  const traceurs = TRACEURS.filter((t) => minuscules.includes(t.motif)).map((t) => t.nom);
  trouvailles.push({ point: 'Traceurs tiers repérés dans le code', etat: traceurs.length ? traceurs.join(' ; ') : 'aucun des traceurs connus repéré' });
  const formulaires = (source.match(/<form/g) || []).length;
  trouvailles.push({ point: 'Formulaires dans la page', etat: formulaires ? String(formulaires) + ' formulaire(s) — chacun recueille des renseignements à encadrer' : 'aucun' });
  return trouvailles;
}

export { preAuditer, TRACEURS };
