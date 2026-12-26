// ePub -> { titre, auteur, langue, couverture, chapitres: [{ titre, paras: [texte] }] }
import { ouvrirZip } from './zip.js';

const xml = s => new DOMParser().parseFromString(s, 'application/xml');
const tous = (n, nom) => [...n.getElementsByTagNameNS('*', nom)];
const net = s => (s || '').replace(/[ \t\r\n]+/g, ' ').trim();
const chemin = (base, href) => {
  const parts = base.split('/').slice(0, -1);
  let h = href; try { h = decodeURIComponent(href); } catch {}
  for (const m of h.split('/')) m === '..' ? parts.pop() : m !== '.' && m && parts.push(m);
  return parts.join('/');
};

function page(source) {
  const d = new DOMParser().parseFromString(source, 'application/xhtml+xml');
  if (!d.getElementsByTagName('parsererror').length) return d;
  const s = source.replace(/<(title|script|style|a|div|span|p|i|b|em|strong)\b([^>]*)\/>/gi, '<$1$2></$1>');
  return new DOMParser().parseFromString(s, 'text/html');
}

const BLOCS = new Set('p div section article blockquote li ul ol h1 h2 h3 h4 h5 h6 table tr td th figure figcaption aside header footer main body dl dt dd pre hr'.split(' '));
const IGNORES = new Set('script style head nav svg img rt rp'.split(' '));

// Parcourt une page ; appelle ancre(id) et para(texte, estTitre) dans l'ordre de lecture.
function parcourir(racine, ancre, para) {
  let tampon = '';
  const vider = titre => {
    for (const l of tampon.split('\n')) { const t = net(l); if (/[\p{L}\p{N}]/u.test(t)) para(t, titre); }
    tampon = '';
  };
  const aller = (n, titre) => {
    if (n.nodeType === 3) { tampon += n.data.replace(/\s*\n\s*/g, ' '); return; }
    if (n.nodeType !== 1) return;
    const nom = n.localName.toLowerCase();
    if (IGNORES.has(nom)) return;
    const type = n.getAttribute('epub:type') || n.getAttributeNS?.('http://www.idpf.org/2007/ops', 'type') || '';
    if (/noteref|pagebreak/.test(type)) return;                       // appels de note et numéros de page
    if (nom === 'sup' && /^[\s\[\(]*[\d*]+[\s\]\)]*$/.test(n.textContent)) return;
    if (nom === 'br') { tampon += '\n'; return; }
    const bloc = BLOCS.has(nom);
    if (bloc) vider(titre);
    if (n.id) ancre(n.id, () => vider(titre));
    const t = titre || /^h[1-6]$/.test(nom);
    for (const e of n.childNodes) aller(e, t);
    if (bloc) vider(t);
  };
  aller(racine, false); vider(false);
}

export async function lireEpub(buffer) {
  const zip = await ouvrirZip(buffer);
  const cont = await zip.texte('META-INF/container.xml');
  if (!cont) throw new Error("Ce fichier n'est pas un ePub valide.");
  const chiffre = await zip.texte('META-INF/encryption.xml');
  if (chiffre) {
    const algos = tous(xml(chiffre), 'EncryptionMethod').map(e => e.getAttribute('Algorithm') || '');
    if (algos.some(a => !/font|obfuscation|RC/.test(a)))
      throw new Error("Ce livre est protégé par un verrou numérique (DRM) : l'application ne peut pas l'ouvrir.");
  }
  const cheminOpf = tous(xml(cont), 'rootfile')[0]?.getAttribute('full-path');
  const opf = xml(await zip.texte(cheminOpf) || '');
  const meta = n => net(tous(opf, n)[0]?.textContent);
  const items = new Map(tous(opf, 'item').map(i => [i.getAttribute('id'), {
    href: chemin(cheminOpf, i.getAttribute('href') || ''), type: i.getAttribute('media-type') || '', props: i.getAttribute('properties') || '' }]));

  // Table des matières : ePub 3 (nav) puis ePub 2 (ncx)
  const toc = new Map();                                              // fichier -> Map(ancre -> titre)
  const noter = (base, href, titre) => {
    if (!href || !titre) return;
    const [f, a = ''] = href.split('#'), c = f ? chemin(base, f) : base;
    if (!toc.has(c)) toc.set(c, new Map());
    if (!toc.get(c).has(a)) toc.get(c).set(a, titre);
  };
  const nav = [...items.values()].find(i => /\bnav\b/.test(i.props));
  if (nav) {
    const d = page(await zip.texte(nav.href) || '<html/>');
    const navs = tous(d, 'nav');
    const n = navs.find(x => /toc/.test(x.getAttribute('epub:type') || x.getAttributeNS('http://www.idpf.org/2007/ops', 'type') || '')) || navs[0];
    if (n) for (const a of tous(n, 'a')) noter(nav.href, a.getAttribute('href'), net(a.textContent));
  }
  const ncx = items.get(tous(opf, 'spine')[0]?.getAttribute('toc')) || [...items.values()].find(i => /ncx/.test(i.type));
  if (!toc.size && ncx) {
    const d = xml(await zip.texte(ncx.href) || '<x/>');
    for (const p of tous(d, 'navPoint'))
      noter(ncx.href, tous(p, 'content')[0]?.getAttribute('src'), net(tous(p, 'text')[0]?.textContent));
  }

  const chapitres = [];
  for (const ref of tous(opf, 'itemref')) {
    const it = items.get(ref.getAttribute('idref'));
    if (!it || !/html/.test(it.type) || ref.getAttribute('linear') === 'no') continue;
    const src = await zip.texte(it.href);
    if (!src) continue;
    const d = page(src), corps = tous(d, 'body')[0];
    if (!corps) continue;
    const ancres = toc.get(it.href) || new Map();
    let ch = { titre: ancres.get('') || '', paras: [], suite: !toc.has(it.href) && toc.size > 0 };
    const fermer = () => { if (ch.paras.length) chapitres.push(ch); };
    parcourir(corps, (id, vider) => {
      if (!ancres.has(id)) return;
      vider();
      if (ch.paras.length) { fermer(); ch = { titre: ancres.get(id), paras: [] }; }
      else ch.titre = ancres.get(id);
    }, (t, titre) => { if (titre && !ch.titre && !ch.paras.length) ch.titre = t.slice(0, 90); ch.paras.push(t); });
    fermer();
  }
  // Un fichier absent de la table des matières prolonge le chapitre précédent
  const reunis = [];
  for (const c of chapitres) {
    if (c.suite && !c.titre && reunis.length) for (const p of c.paras) reunis.at(-1).paras.push(p);
    else reunis.push({ titre: c.titre || `Partie ${reunis.length + 1}`, paras: c.paras });
  }
  if (!reunis.length) throw new Error("Aucun texte trouvé : ce livre est peut-être composé uniquement d'images.");

  const idCouv = tous(opf, 'meta').find(m => m.getAttribute('name') === 'cover')?.getAttribute('content');
  const couv = [...items.values()].find(i => /cover-image/.test(i.props)) || items.get(idCouv);
  let couverture = null;
  if (couv && /^image\//.test(couv.type)) { const o = await zip.lire(couv.href); if (o) couverture = new Blob([o], { type: couv.type }); }
  return { titre: meta('title') || 'Sans titre', auteur: meta('creator'), langue: (meta('language') || 'fr').slice(0, 2).toLowerCase(), couverture, chapitres: reunis };
}

export function lireTexte(txt, nom) {
  const chapitres = [];
  let ch = { titre: 'Début', paras: [] };
  const brut = txt.replace(/\r\n?/g, '\n');
  // Textes à lignes coupées : les paragraphes sont séparés par une ligne vide
  const lignes = brut.split('\n'), longues = lignes.filter(l => l.length > 50 && l.length < 85).length;
  const paras = longues > lignes.length * .4 ? brut.split(/\n\s*\n/) : lignes;
  for (const l of paras) {
    const t = net(l);
    if (!t) continue;
    if (/^(chapitre|partie|prologue|épilogue)\b.{0,60}$/i.test(t)) { if (ch.paras.length) chapitres.push(ch); ch = { titre: t, paras: [] }; }
    ch.paras.push(t);
  }
  if (ch.paras.length) chapitres.push(ch);
  if (!chapitres.length) throw new Error('Ce fichier est vide.');
  return { titre: nom.replace(/\.\w+$/, ''), auteur: '', langue: 'fr', couverture: null, chapitres };
}
