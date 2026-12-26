export const $ = s => document.querySelector(s);
export function el(nom, props = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(props)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k in e && k !== 'style' ? e[k] = v : e.setAttribute(k, v);
  e.append(...enfants.filter(x => x != null)); return e;
}
let t;
export function dire(texte, duree = 5000) { const m = $('#message'), f = $('#feuille'); (f.open ? f : document.body).append(m); m.textContent = texte; m.classList.add('vu'); clearTimeout(t); if (duree) t = setTimeout(() => m.classList.remove('vu'), duree); }
export function feuille(titre, contenu) {
  const f = $('#feuille'); f.querySelector('h2').textContent = titre;
  f.querySelector('.contenu').replaceChildren(...[contenu].flat().filter(Boolean));
  if (!f.open) f.showModal(); f.scrollTop = 0;
}
export const fermer = () => $('#feuille').close();
$('#feuille').addEventListener('close', () => document.body.append($('#message')));
$('#feuille').addEventListener('click', e => { if (e.target.id === 'feuille' || e.target.closest('[data-fermer]')) fermer(); });
const COULEURS = ['#c2571a', '#2f74c0', '#8a4bb0', '#2c8a4b', '#c23a68', '#a07c00', '#1b8c99', '#7a6a55', '#5a63c9', '#6b8a1f'];
export const couleur = (livre, qui) => { const i = livre.personnages.findIndex(p => p.nom === qui); return i < 0 ? 'var(--doux)' : COULEURS[i % COULEURS.length]; };
export const pastille = c => el('i', { className: 'pastille', style: `--c:${c}` });
