// Feuille « Voix » : la distribution des rôles
import { el, feuille, dire, couleur, pastille, fermer } from './outils.js';
import { garderLivre } from '../base.js';
import { NARRATEUR, distribuer, moteur } from '../voix/distribution.js';

export async function ouvrirVoix(livre, lecteur, change) {
  lecteur.arreter();
  const voix = await distribuer(livre), m = moteur(), d = livre.voix[m.id];
  if (!voix.length) return feuille('Voix', [el('p', {}, 'Aucune voix française n’est disponible ici. Ajoutes-en une dans les réglages du téléphone, ou choisis les voix neuronales dans les réglages de Conteur.')]);
  const TONS = [[.74, 'Très grave'], [.86, 'Grave'], [1, 'Naturel'], [1.14, 'Aigu'], [1.26, 'Très aigu']];
  const garder = async () => { await garderLivre(livre); change(); };
  const ecouter = async nom => {
    m.stop(); m.debloquer();
    const s = livre.segments.flat().find(x => (x.qui || NARRATEUR) === nom && x.t.length > 15) || { t: 'Voici ma voix.' };
    try { await m.dire({ segs: [s], unite: { de: 0, a: 0 }, depart: 0, voix: d[nom].voix, ton: d[nom].ton, vitesse: 1, livre: livre.id, surPhrase() {} }); } catch (e) { dire(e.message); }
  };
  const ligne = (nom, affiche, nb, genre) => {
    d[nom] ||= { voix: voix[0].id, ton: 1 };
    return el('div', { className: 'perso' },
      el('div', { className: 'ligne' }, pastille(couleur(livre, nom)), el('strong', {}, affiche),
        el('span', { className: 'doux' }, nb ? `${nb} réplique${nb > 1 ? 's' : ''}` : ''), el('button', { className: 'secondaire', 'aria-label': `Écouter la voix de ${affiche}`, onclick: () => ecouter(nom) }, 'Écouter')),
      el('div', { className: 'reglage' },
        el('select', { 'aria-label': `Voix de ${affiche}`, onchange: e => { d[nom].voix = e.target.value; garder(); } },
          ...voix.map(v => el('option', { value: v.id, selected: v.id === d[nom].voix }, `${v.nom} (${v.genre === 'f' ? 'femme' : 'homme'})`))),
        el('select', { 'aria-label': `Hauteur de ${affiche}`, onchange: e => { d[nom].ton = +e.target.value; garder(); } },
          ...TONS.map(([t, n]) => el('option', { value: t, selected: t === d[nom].ton }, n)))),
      genre && el('button', { className: 'lien', onclick: async () => {
        const p = livre.personnages.find(p => p.nom === nom); p.genre = p.genre === 'f' ? 'm' : 'f'; delete d[nom]; await distribuer(livre); change(); ouvrirVoix(livre, lecteur, change);
      } }, genre === 'f' ? 'C’est un homme' : 'C’est une femme'));
  };
  const hors = m.id !== 'azure' ? null : el('button', { className: 'secondaire', onclick: async e => {
    const b = e.target; b.disabled = true;
    const c = lecteur.chapitre, segs = livre.segments[c], us = m.unites(segs);
    try {
      for (let i = 0; i < us.length; i++) { b.textContent = `Enregistrement : ${i + 1} sur ${us.length}`; const v = d[segs[us[i].de].qui || NARRATEUR] || d[NARRATEUR]; await m.preparer({ segs, unite: us[i], voix: v.voix, ton: v.ton }, livre.id); }
      b.textContent = 'Chapitre disponible hors connexion';
    } catch (x) { b.disabled = false; b.textContent = 'Garder ce chapitre hors connexion'; dire(x.message); }
  } }, 'Garder ce chapitre hors connexion');
  feuille('Voix', [hors, ligne(NARRATEUR, 'Narrateur'), ...livre.personnages.map(p => ligne(p.nom, p.nom, p.repliques, p.genre)),
    el('button', { className: 'secondaire', onclick: async () => { await distribuer(livre, true); change(); ouvrirVoix(livre, lecteur, change); } }, 'Redistribuer toutes les voix')]);
}

// Corriger qui dit la phrase en cours (toute la réplique du même paragraphe suit)
export function corriger(livre, lecteur, change) {
  lecteur.arreter();
  const segs = lecteur.segs, i = lecteur.i, s = segs[i];
  if (!s) return;
  const mettre = async qui => {
    const avant = s.qui;
    if (qui && !livre.personnages.some(p => p.nom === qui)) livre.personnages.push({ nom: qui, genre: 'f', repliques: 0 });
    for (const pas of [-1, 1]) for (let k = pas < 0 ? i : i + 1; segs[k]?.p === s.p; k += pas) {
      if (segs[k].qui === avant && (avant || k === i)) segs[k].qui = qui; else if (!avant) break;
    }
    for (const [n, x] of [[avant, -1], [qui, 1]]) { const p = livre.personnages.find(p => p.nom === n); if (p) p.repliques = Math.max(0, p.repliques + x); }
    await distribuer(livre); change(); fermer();
  };
  const option = (nom, affiche) => el('button', { className: 'choix', 'aria-current': String((s.qui || null) === nom), onclick: () => mettre(nom) }, pastille(couleur(livre, nom)), affiche);
  const nouveau = el('input', { type: 'text', placeholder: 'Autre personnage', 'aria-label': 'Nom du nouveau personnage' });
  feuille('Qui parle ici ?', [el('p', { className: 'doux' }, s.t.trim()), option(null, 'Narrateur'), ...livre.personnages.map(p => option(p.nom, p.nom)),
    el('div', { className: 'reglage', style: 'display:flex;gap:8px;margin-top:14px' }, nouveau, el('button', { className: 'secondaire', onclick: () => nouveau.value.trim() && mettre(nouveau.value.trim()) }, 'Ajouter'))]);
}
