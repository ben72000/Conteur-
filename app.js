import { $, el, dire, feuille, fermer, couleur, pastille } from './ui/outils.js';
import { ouvrirReglages } from './ui/reglages.js';
import { ouvrirVoix, corriger } from './ui/voix.js';
import { livres, garderLivre, effacerLivre, reglages, garderReglages } from './base.js';
import { lireEpub, lireTexte } from './livre/epub.js';
import { DEMO } from './livre/demo.js';
import { analyserLivre } from './analyse/dialogues.js';
import { distribuer } from './voix/distribution.js';
import { Lecteur } from './lecteur.js';

const LIRE = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
let livre = null, spans = [];

const lecteur = new Lecteur({
  etat() { $('#jouer').innerHTML = lecteur.joue ? PAUSE : LIRE; $('#jouer').setAttribute('aria-label', lecteur.joue ? 'Pause' : 'Lecture'); veille(); },
  phrase: () => montrer(true), chapitre: () => afficherChapitre(), erreur: m => dire(m, 8000),
});

// Avec les voix du téléphone, l'écran doit rester allumé
let verrou = null;
async function veille() {
  const utile = lecteur.joue && lecteur.moteur?.id === 'appareil';
  try { if (utile && !verrou) { verrou = await navigator.wakeLock?.request('screen'); verrou?.addEventListener('release', () => { verrou = null; }); if (!lecteur.joue) verrou?.release(); } else if (!utile) verrou?.release(); } catch {}
}

// --- Bibliothèque ---
async function afficherLivres() {
  const l = (await livres()).sort((a, b) => b.vu - a.vu);
  $('#livres').replaceChildren(...l.map(b => {
    const url = b.couverture && URL.createObjectURL(b.couverture);
    const total = b.segments.reduce((n, s) => n + s.length, 0), fait = b.segments.slice(0, b.position.c).reduce((n, s) => n + s.length, 0) + b.position.i;
    return el('div', { className: 'livre' },
      el('button', { className: 'ouvrir', onclick: () => ouvrir(b) },
        url ? el('img', { className: 'couv', src: url, alt: '', onload: () => URL.revokeObjectURL(url) }) : el('span', { className: 'couv' }, b.titre[0]),
        el('span', { style: 'min-width:0' }, el('strong', {}, b.titre), el('span', { className: 'doux' }, [b.auteur, `${Math.round(fait / total * 100)} % lu`].filter(Boolean).join(', ')))),
      el('button', { className: 'lien', 'aria-label': `Supprimer ${b.titre}`, onclick: () => supprimer(b) }, 'Retirer'));
  }));
  if (!l.length) $('#livres').append(el('p', { className: 'vide' }, 'Ajoute un ePub sans DRM : Conteur repère les dialogues et donne une voix à chaque personnage. Le livre reste sur ton appareil.'));
  $('#essai').hidden = l.some(b => b.id === 'demo');
}
function supprimer(b) {
  feuille('Retirer ce livre ?', [el('p', {}, `« ${b.titre} », ses voix et ses enregistrements seront effacés de cet appareil.`),
    el('button', { className: 'secondaire danger', onclick: async () => { await effacerLivre(b.id); fermer(); afficherLivres(); } }, 'Retirer le livre')]);
}
async function ajouter(donnees, id = crypto.randomUUID()) {
  const { segments, personnages } = analyserLivre(donnees.chapitres);
  const b = { id, titre: donnees.titre, auteur: donnees.auteur, langue: donnees.langue, couverture: donnees.couverture, vu: Date.now(),
    chapitres: donnees.chapitres.map(c => ({ titre: c.titre })), segments, personnages, voix: {}, position: { c: 0, i: 0 } };
  await garderLivre(b); navigator.storage?.persist?.(); await ouvrir(b);
}
$('#fichier').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  dire('Lecture du livre et repérage des personnages…', 0);
  await new Promise(r => setTimeout(r, 50));
  try {
    const o = await f.arrayBuffer(), zip = new Uint8Array(o, 0, Math.min(2, o.byteLength));
    const d = zip[0] === 80 && zip[1] === 75 ? await lireEpub(o) : lireTexte(new TextDecoder().decode(o), f.name);
    await ajouter(d);
    const n = livre.personnages.length;
    dire(n ? `${n} personnage${n > 1 ? 's' : ''} repéré${n > 1 ? 's' : ''}.` : 'Aucun dialogue repéré : le narrateur lira tout.');
  } catch (x) { console.error(x); dire(x.name === 'QuotaExceededError' ? 'Plus assez de place sur l’appareil.' : x.message, 9000); }
});
$('#essai').addEventListener('click', () => ajouter({ ...lireTexte(DEMO, 'Le phare'), auteur: 'Histoire d’essai' }, 'demo').catch(x => dire(x.message)));

// --- Lecture ---
async function ouvrir(b) {
  livre = b; b.vu = Date.now();
  lecteur.ouvrir(b);
  $('#bibliotheque').hidden = true; $('#lecture').hidden = false;
  afficherChapitre();
  const v = await distribuer(b);
  if (!v.length) dire('Aucune voix française trouvée. Ouvre les réglages pour en choisir une.');
}
function afficherChapitre() {
  const c = lecteur.chapitre; $('#titre-chapitre').textContent = livre.chapitres[c].titre;
  const art = $('#texte'); art.replaceChildren(); spans = [];
  let p, n = -1;
  lecteur.segs.forEach((s, i) => {
    if (s.p !== n) { p = el('p'); art.append(p); n = s.p; }
    const x = el('span', {}, s.t); x.dataset.i = i;
    if (s.qui) { x.dataset.qui = s.qui; x.style.setProperty('--c', couleur(livre, s.qui)); }
    spans.push(x); p.append(x);
  });
  window.scrollTo(0, 0); montrer(lecteur.i > 0);
}
function montrer(defiler) {
  $('#texte .actif')?.classList.remove('actif');
  const x = spans[lecteur.i], s = lecteur.segs[lecteur.i];
  if (!x) return;
  x.classList.add('actif');
  $('#qui-parle').replaceChildren(pastille(couleur(livre, s.qui)), s.qui || 'Narrateur');
  $('#qui-parle').setAttribute('aria-label', `${s.qui || 'Narrateur'}. Corriger qui parle`);
  const r = x.getBoundingClientRect();
  if (defiler && !document.hidden && (r.top < 90 || r.bottom > innerHeight - 190)) window.scrollBy({ top: r.top - innerHeight * .3, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
const apres = () => { const y = scrollY; afficherChapitre(); scrollTo(0, y); };
$('#texte').addEventListener('click', e => { const i = e.target.dataset?.i; if (i !== undefined) lecteur.lire(+i); });
$('#jouer').addEventListener('click', () => lecteur.basculer());
$('#precedent').addEventListener('click', () => lecteur.sauter(-1));
$('#suivant').addEventListener('click', () => lecteur.sauter(1));
$('#retour').addEventListener('click', () => { lecteur.arreter(); $('#lecture').hidden = true; $('#bibliotheque').hidden = false; scrollTo(0, 0); afficherLivres(); });
$('#qui-parle').addEventListener('click', () => corriger(livre, lecteur, apres));
$('#ouvrir-voix').addEventListener('click', () => ouvrirVoix(livre, lecteur, () => {}));
$('#titre-chapitre').addEventListener('click', () => feuille('Chapitres', livre.chapitres.map((c, i) =>
  el('button', { className: 'choix', 'aria-current': String(i === lecteur.chapitre), onclick: () => { fermer(); lecteur.aller(i); } }, c.titre))));
const ecrireVitesse = () => { $('#vitesse').textContent = String(reglages.vitesse).replace('.', ',') + '×'; };
$('#vitesse').addEventListener('click', () => feuille('Vitesse', [.7, .8, .9, 1, 1.1, 1.25, 1.5, 1.75, 2].map(v =>
  el('button', { className: 'choix', 'aria-current': String(v === reglages.vitesse), onclick: () => { lecteur.vitesse(v); garderReglages(); ecrireVitesse(); fermer(); } }, String(v).replace('.', ',') + '×'))));
$('#minuterie').addEventListener('click', () => feuille('Arrêter la lecture', [[0, 'Jamais'], [10, 'Dans 10 minutes'], [20, 'Dans 20 minutes'], [30, 'Dans 30 minutes'], [60, 'Dans 1 heure'], ['chapitre', 'À la fin du chapitre']].map(([v, t]) =>
  el('button', { className: 'choix', onclick: () => { lecteur.minuterie(v); $('#minuterie').classList.toggle('actif', !!v); fermer(); } }, t))));

const appliquer = () => document.documentElement.style.setProperty('--taille', reglages.taille + 'px');
$('#ouvrir-reglages').addEventListener('click', () => ouvrirReglages(appliquer));
document.addEventListener('visibilitychange', () => { if (document.hidden && livre) lecteur.memoriser(true); else veille(); });

appliquer(); ecrireVitesse(); $('#jouer').innerHTML = LIRE;
afficherLivres().catch(() => dire('Le stockage est bloqué : la navigation privée empêche de garder des livres.', 0));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
