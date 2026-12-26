// Le lecteur : enchaîne les passages, prépare les suivants, gère l'écran verrouillé et la minuterie.
import { reglages, garderLivre } from './base.js';
import { moteur, voixDe } from './voix/distribution.js';

export class Lecteur {
  constructor(evts) { this.evts = evts; this.jeton = 0; this.joue = false; }
  ouvrir(livre) { this.arreter(); this.livre = livre; this.chapitre = Math.min(livre.position.c, livre.segments.length - 1); this.i = livre.position.i; }
  get segs() { return this.livre.segments[this.chapitre]; }
  options(unite, depart = unite.de) {
    const v = voixDe(this.livre, this.segs[unite.de].qui);
    return { segs: this.segs, unite, depart, voix: v.voix, ton: v.ton, vitesse: reglages.vitesse, livre: this.livre.id };
  }
  async lire(i = this.i) {
    this.moteur?.stop();
    const jeton = ++this.jeton, m = this.moteur = moteur();
    this.i = Math.max(0, i); this.joue = true;
    m.debloquer(); this.evts.etat(); this.controles();
    try {
      while (jeton === this.jeton) {
        if (this.i >= this.segs.length) {
          if (this.finChapitre) { this.finChapitre = false; return this.arreter(); }
          if (this.chapitre + 1 >= this.livre.segments.length) { this.i = 0; return this.arreter(); }
          this.chapitre++; this.i = 0; this.evts.chapitre(); this.controles(); continue;
        }
        const us = m.unites(this.segs), k = us.findIndex(u => this.i <= u.a), u = us[k];
        for (const s of us.slice(k + 1, k + 4)) m.preparer(this.options(s), this.livre.id)?.catch?.(() => {});
        await m.dire({ ...this.options(u, this.i), surPhrase: n => { if (jeton === this.jeton) { this.i = n; this.evts.phrase(); this.memoriser(); } } });
        if (jeton !== this.jeton) return;
        this.i = u.a + 1;
      }
    } catch (e) { if (jeton === this.jeton) { this.arreter(); this.evts.erreur(e.message); } }
  }
  arreter() { this.jeton++; this.joue = false; this.moteur?.stop(); if (this.livre) this.memoriser(true); this.evts.etat(); if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused'; }
  basculer() { this.joue ? this.arreter() : this.lire(); }
  aller(c, i = 0) { const j = this.joue; if (j) this.arreter(); this.chapitre = c; this.i = i; this.memoriser(true); this.evts.chapitre(); if (j) this.lire(); }
  sauter(n) {
    const i = Math.min(Math.max(this.i + n, 0), this.segs.length - 1);
    if (this.joue) this.lire(i); else { this.i = i; this.memoriser(); this.evts.phrase(); }
  }
  vitesse(v) { reglages.vitesse = v; if (this.joue) { if (this.moteur.id === 'azure') this.moteur.vitesse(v); else this.lire(); } }
  minuterie(min) {
    clearTimeout(this.minuteur); this.finChapitre = min === 'chapitre';
    if (min > 0) this.minuteur = setTimeout(() => this.arreter(), min * 60000);
  }
  memoriser(vite) {
    this.livre.position = { c: this.chapitre, i: this.i };
    if (!vite && this.attente) return;
    clearTimeout(this.attente);
    const l = this.livre;
    this.attente = setTimeout(() => { this.attente = null; garderLivre(l).catch(() => {}); }, vite ? 0 : 4000);
  }
  controles() {
    const ms = navigator.mediaSession;
    if (!ms || !globalThis.MediaMetadata) return;
    ms.metadata = new MediaMetadata({ title: this.livre.chapitres[this.chapitre].titre, artist: this.livre.auteur || this.livre.titre, album: this.livre.titre, artwork: [{ src: new URL('icones/icone-512.png', document.baseURI).href, sizes: '512x512', type: 'image/png' }] });
    ms.playbackState = 'playing';
    const lier = (a, f) => { try { ms.setActionHandler(a, f); } catch {} };
    lier('play', () => this.lire()); lier('pause', () => this.arreter());
    lier('previoustrack', () => this.sauter(-1)); lier('nexttrack', () => this.sauter(1));
  }
}
