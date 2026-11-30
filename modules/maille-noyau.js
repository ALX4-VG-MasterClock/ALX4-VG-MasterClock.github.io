/*!
 * ============================================================================
 * PROJET : SoPHIa — Tes données et la Loi 25
 * AUTEUR : Alexandre Vautour Gagnon (Sainte-Martine, Québec, Canada)
 * ORCID  : https://orcid.org/0009-0006-9124-4407
 * © 2026 Alexandre Vautour Gagnon — TOUS DROITS RÉSERVÉS.
 * Noyau du réseau maillé (discussion et relais, sans serveur) :
 * paquets chiffrés pour le destinataire, chaînés par SHA-256,
 * transport en attente (store-and-forward) de téléphone à téléphone.
 * La couche radio (Bluetooth LE via conteneur natif, Wi-Fi Direct,
 * LoRa) transporte ces paquets sans jamais les lire.
 * ============================================================================
 * © 2026 Alexandre Vautour Gagnon — Mémoire Cumulative Chaînée Souveraine. Tous droits réservés.
 * Œuvre originale d'Alexandre Vautour Gagnon ; reproduction et réutilisation interdites sans licence écrite.
 */

// SHA-256 hex via WebCrypto (crypto.subtle), disponible navigateur et conteneur natif.
async function sha256Hex(texte) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Un paquet de discussion maillée.
// contenuChiffre : enveloppe chiffrée pour le destinataire (le relais ne peut pas l'ouvrir).
// sceau : SHA-256(prevSceau + expediteur + destinataire + horodatage + contenuChiffre)
// — chaque paquet enchaîne le précédent de SON auteur : la conversation est une chaîne.
async function creerPaquet({ expediteur, destinataire, contenuChiffre, prevSceau, horodatage }) {
  const corps = [prevSceau, expediteur, destinataire, horodatage, contenuChiffre].join('|');
  const sceau = await sha256Hex(corps);
  return { version: 1, expediteur, destinataire, horodatage, contenuChiffre, prevSceau, sceau };
}

async function verifierPaquet(paquet) {
  const corps = [paquet.prevSceau, paquet.expediteur, paquet.destinataire, paquet.horodatage, paquet.contenuChiffre].join('|');
  return (await sha256Hex(corps)) === paquet.sceau;
}

// File d'attente du relais (store-and-forward) : un téléphone garde les paquets
// qui ne sont pas pour lui, sans pouvoir les lire, et les rediffuse à chaque rencontre.
// Persistance prévue : IndexedDB du coffre local. Ici, la logique pure.
class FileRelais {
  constructor() { this.file = new Map(); } // sceau -> paquet
  async recevoir(paquet) {
    if (!(await verifierPaquet(paquet))) return false; // intégrité d'abord : anti-pourriel
    if (!this.file.has(paquet.sceau)) this.file.set(paquet.sceau, paquet);
    return true;
  }
  pourDestinataire(id) { return [...this.file.values()].filter(p => p.destinataire === id); }
  aDiffuser() { return [...this.file.values()]; }
  retirer(sceau) { this.file.delete(sceau); }
}

export { sha256Hex, creerPaquet, verifierPaquet, FileRelais };
