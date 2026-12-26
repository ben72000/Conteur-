// Repère les répliques, les incises (« dit Marie ») et qui parle.
// Règles d'écriture françaises : tirets, guillemets, inversion verbe-sujet, alternance des répliques.

const VERBES = `dit|dis|fit|fis|demanda|demandai|demande|répondit|répondis|répond|répliqua|répliquai|ajouta|ajoutai|ajoute|reprit|repris|reprend|poursuivit|continua|cria|criai|crie|hurla|murmura|murmurai|murmure|chuchota|chuchotai|souffla|soufflai|souffle|soupira|soupirai|soupire|s'exclama|exclama|exclamai|écria|écriai|écrie|lança|lançai|lance|déclara|déclarai|déclare|affirma|assura|expliqua|expliquai|explique|précisa|précisai|insista|insistai|rétorqua|rétorquai|riposta|protesta|protestai|objecta|admit|avoua|avouai|reconnut|confirma|annonça|annonçai|conclut|remarqua|remarquai|observa|nota|suggéra|proposa|proposai|ordonna|commanda|supplia|implora|gémit|grogna|grommela|marmonna|bougonna|bredouilla|balbutia|bégaya|gronda|ricana|plaisanta|ironisa|railla|songea|pensa|pensai|interrogea|interrompit|coupa|renchérit|acquiesça|approuva|appela|sanglota|glissa|lâcha|articula|enchaîna|commenta|compléta|corrigea|rappela|répéta|répétai|promit|jura|menaça|prévint|avertit|s'enquit|enquit|étonna|inquiéta|indigna|emporta|impatienta|excusa|esclaffa|moqua|disait|demandait|répondait|criait|murmurait|ajoutait|répétait|soupirait|questionna|tonna|rugit|siffla|susurra|sourit|rit`.replace(/s'/g, '');
const PARTICIPES = `dit|fait|demandé|répondu|répliqué|ajouté|repris|crié|hurlé|murmuré|chuchoté|soufflé|soupiré|lancé|déclaré|expliqué|précisé|insisté|rétorqué|protesté|avoué|annoncé|conclu|remarqué|proposé|répété|exclamé|écrié|continué|poursuivi|grogné`;
const TITRES = `M\\.|Mr\\.?|Mme|Mlle|Monsieur|Madame|Mademoiselle|Docteur|Dr|Maître|Père|Mère|Frère|Sœur|Oncle|Tante|Capitaine|Commissaire|Inspecteur|Inspectrice|Lord|Lady|Sir|Miss|Mister|Mrs\\.?`;
const NOM = `(?:(?:${TITRES})\\s+)?\\p{Lu}[\\p{L}'’-]+(?:\\s+(?:de\\s+|d['’]|du\\s+|van\\s+|von\\s+|Le\\s+|La\\s+)?\\p{Lu}[\\p{L}'’-]+){0,2}`;
const ADJ = `vieux|vieil|vieille|jeune|petit|petite|grand|grande|gros|grosse|bon|bonne|pauvre|autre|premier|première|seconde?`;
const ROLE = `(?:(?:le|la|les|un|une|son|sa|mon|ma|ton|ta|notre|votre|leur)\\s+|l['’])(?:(?:${ADJ})\\s+)?[\\p{Ll}-]{3,}`;
const PRON = 'ils|elles|il|elle|je|on';
const CLIT = `(?:(?:se|me|te|lui|leur|nous|vous)\\s+|[smtl]['’]\\s*){0,2}`;
const INCISE = new RegExp(`^(?:${CLIT}(?:${VERBES})(?:-t)?-(?<p1>${PRON})|${CLIT}(?:a|ai|avait|avais|est|était|suis|étais)(?:-t)?-(?<p2>${PRON})\\s+(?:${PARTICIPES})|${CLIT}(?:${VERBES})\\s+(?:(?:alors|enfin|aussitôt|doucement|soudain|encore|simplement|à son tour)\\s+)?(?<q1>${NOM}|${ROLE})|${CLIT}(?:a|avait)\\s+(?:${PARTICIPES})\\s+(?<q2>${NOM}|${ROLE}))(?![\\p{L}])`, 'u');
const SUITE_INCISE = /^\s*(?:en\s+\p{L}+ant\b|tout en\b|d['’]une?\s+(?:ton|voix|air|petite|geste|signe)|d['’]un\b|la voix\b|le regard\b|les yeux\b|l['’]air\b|avant de\b|après avoir\b|puis\b|tandis que\b|qui\b|sans \p{L}+er\b)/u;
const ABREV = /(?:^|[\s(«])(?:M|MM|Mr|Mrs|Dr|St|Ste|etc|cf|p|vol|av|\p{Lu})\.$/u;
const PASSE = /^(?:(?:se|le|la|les|lui|leur|y|en|ne)\s+|[slnm]['’])*(?:(?!\p{L}*(?:er|[^aeiou]ir|dr|vr|ur|rr)a\b)\p{L}{3,}a|prit|reprit|mit|sourit|sortit|sentit|vit|tendit|rendit|entendit|descendit|ouvrit|partit|voulut|parut|eut|fut|vint|revint|tint|secoua|haussa|hocha)(?![\p{L}])/u;

const PRENOMS_F = new Set('marie jeanne anne louise emma julie sophie claire camille alice léa manon chloé inès sarah laura lucie juliette charlotte élise hélène catherine isabelle nathalie sylvie valérie véronique martine monique françoise jacqueline nicole christine sandrine céline aurélie émilie élodie pauline mathilde margaux agathe rose jade lola zoé éva nina anna clara victoire adèle suzanne simone odette yvette colette ginette madeleine marguerite thérèse germaine henriette joséphine agnès brigitte dominique florence delphine caroline virginie stéphanie karine béatrice bénédicte solène maëlle gaëlle cosette fantine éponine emily elizabeth mary jane kate susan helen margaret hermione ginny amélie estelle iris ines esther judith muriel'.split(' '));
const PRENOMS_M = new Set('pierre jean paul jacques louis michel andré philippe claude antoine nicolas thomas alexandre julien guillaume maxime lucas hugo léo gabriel arthur jules adam raphaël ethan noah tom théo mathieu matthieu luc marc étienne françois charles henri georges marcel rené robert roger raymond bernard gérard daniel christian patrick alain stéphane laurent frédéric olivier éric bruno pascal didier thierry sébastien david benjamin vincent romain baptiste clément victor émile gustave auguste edmond maurice lucien fernand gaston basile côme john james william harry george peter david sam jack ben joe mike dominique andrea luca nikita sacha joshua elie jérémie'.split(' '));
const ROLES_F = /^(?:femme|fille|fillette|mère|sœur|grand-mère|tante|cousine|dame|reine|vieille|amie|épouse|voisine|infirmière|serveuse)$/;

const net = s => s.replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const maj = s => s[0].toUpperCase() + s.slice(1);

// --- Découpage en phrases (le texte d'origine est conservé tel quel) ---
export function phrases(t, max = 230) {
  const res = [];
  let debut = 0;
  const re = /(?:[.!?…]+[\s\u00a0\u202f]*[»”")]*|:)\s+(?=[\p{Lu}«“"(—–\d])/gu;
  for (let m; (m = re.exec(t));) {
    const avant = t.slice(debut, m.index + 1);
    if (t[m.index] === '.' && ABREV.test(avant)) continue;
    if (avant.trim().length < 2) continue;
    res.push(t.slice(debut, m.index + m[0].length)); debut = m.index + m[0].length;
  }
  if (debut < t.length) res.push(t.slice(debut));
  return res.flatMap(p => {
    const out = [];
    while (p.length > max) {
      let c = Math.max(p.lastIndexOf(', ', max), p.lastIndexOf('; ', max), p.lastIndexOf(': ', max));
      if (c < max * .35) c = p.lastIndexOf(' ', max);
      if (c <= 0) break;
      const f = p[c] === ' ' ? c + 1 : c + 2;
      out.push(p.slice(0, f)); p = p.slice(f);
    }
    if (p) out.push(p);
    return out;
  });
}

const finIncise = (t, i) => {
  for (let j = i; j < t.length; j++) {
    const c = t[j];
    if (c === '.' && ABREV.test(t.slice(0, j + 1)) && /^\.\s+\p{Lu}/u.test(t.slice(j))) continue;
    if (c === ',') { if (SUITE_INCISE.test(t.slice(j + 1))) continue; return j + 1; }
    if ('.!?…:;'.includes(c)) { while ('.!?…'.includes(t[j + 1] || '#')) j++; return j + 1; }
    if ((c === '—' || c === '–') && t[j - 1] === ' ') return j;
    if (c === '»') return j;
  }
  return t.length;
};
const sujet = m => m.groups.p1 || m.groups.p2 ? { pron: m.groups.p1 || m.groups.p2 } : { nom: net(m.groups.q1 || m.groups.q2) };

// Découpe une réplique en parole / incise. Renvoie [{ t, tour }] ; tour = null pour le narrateur.
function parole(t, tour, sortie) {
  let debut = 0, m;
  const re = /(?:[,?!…—–]|\.\.\.)[\s\u00a0\u202f]+/gu;
  while ((m = re.exec(t))) {
    const i = m.index + m[0].length, tete = INCISE.exec(t.slice(i));
    if (tete) {
      const f = finIncise(t, i + tete[0].length);
      if (i > debut) sortie.push({ t: t.slice(debut, i), tour });
      sortie.push({ t: t.slice(i, f), tour: null });
      tour.sujet ||= sujet(tete);
      debut = re.lastIndex = f;
      // « — Viens, dit Paul. Il prit sa veste. » : le récit reprend
      const s = t.slice(f).match(/^\s*(?:Il|Elle|Ils|Elles|\p{Lu}\p{Ll}+)\s+(.*)$/su);
      if (/[.!?…]$/.test(t.slice(0, f)) && s && PASSE.test(s[1])) {
        const n = t.slice(f).search(/\s[—–]\s/);
        const g = n < 0 ? t.length : f + n + 1;
        sortie.push({ t: t.slice(f, g), tour: null });
        debut = re.lastIndex = g;
      }
    } else if (/[—–]/.test(m[0]) && /[.!?…»]\s*$/.test(t.slice(debut, m.index)) && /^\p{Lu}/u.test(t.slice(i))) {
      sortie.push({ t: t.slice(debut, m.index), tour });               // deux répliques sur une même ligne
      debut = m.index; tour = { }; 
    }
  }
  if (debut < t.length) sortie.push({ t: t.slice(debut), tour });
}

function decouper(p) {
  const s = [];
  if (/^[—–―-][\s\u00a0\u202f]*\S/.test(p) && !/^-\d/.test(p)) { parole(p, {}, s); return s; }
  const re = /«([^»]*)(»|$)|“([^”]*)(”|$)|"([^"]*)(")/gu;
  let debut = 0, tour = null;
  for (let m; (m = re.exec(p));) {
    const dedans = net(m[1] ?? m[3] ?? m[5] ?? ''), avant = p.slice(debut, m.index), apres = p.slice(re.lastIndex);
    const inc = apres.match(/^[\s\u00a0\u202f]*,?[\s\u00a0\u202f]*/)[0].length, tete = INCISE.exec(apres.slice(inc));
    const annonce = /:\s*$/.test(avant);
    if (!(tete || annonce || (dedans.split(' ').length > 3 && /[.!?…,]$/.test(dedans)) || (!avant.trim() && /[.!?…,]$/.test(dedans)))) continue;
    if (avant) s.push({ t: avant, tour: null });
    if (!tour || (avant.trim() && !tour.incise)) tour = {};           // même locuteur de part et d'autre d'une incise
    else tour.incise = false;
    if (annonce) tour.annonce = avant;
    parole(m[0], tour, s);
    debut = re.lastIndex;
    if (tete) {
      tour.sujet ||= sujet(tete); tour.incise = true;
      const f = debut + finIncise(apres, inc + tete[0].length);
      s.push({ t: p.slice(debut, f), tour: null });
      debut = re.lastIndex = f;
    }
  }
  if (debut < p.length) s.push({ t: p.slice(debut), tour: null });
  return s;
}

// --- Personnages ---
const reTitre = new RegExp(`^(${TITRES})\\s+`, 'u');
export function genre(nom) {
  const titre = nom.match(reTitre)?.[1] || '';
  if (/^(Mme|Mlle|Madame|Mademoiselle|Mère|Sœur|Tante|Lady|Miss|Mrs|Inspectrice)/.test(titre)) return 'f';
  if (titre && !/^(Docteur|Dr|Maître|Capitaine|Commissaire)/.test(titre)) return 'm';
  const p = nom.replace(reTitre, '').split(/[\s-]/)[0].toLowerCase();
  if (PRENOMS_F.has(p)) return 'f';
  if (PRENOMS_M.has(p)) return 'm';
  return /(?:a|ine|ette|elle|ie|ée|ise|anne|enne|ille|ance)$/.test(p) ? 'f' : 'm';
}
function depuisRole(r) {
  const m = r.match(/^((?:les|le|la|une|un|son|sa|mon|ma|ton|ta|notre|votre|leur)(?=\s)|l['’])\s*(.*)$/u);
  const nom = maj(m[2]);
  return { nom, genre: /^(la|une|sa|ma|ta)$/.test(m[1]) || ROLES_F.test(m[2].split(' ').at(-1)) ? 'f' : 'm' };
}
const estRole = n => /^\p{Ll}/u.test(n);

export function analyserLivre(chapitres) {
  const decoupes = chapitres.map(c => c.paras.map(decouper));
  // 1. Noms rencontrés dans les incises
  const vus = new Map();
  for (const ch of decoupes) for (const p of ch) for (const x of p) {
    const n = x.tour && !x.tour.lu && x.tour.sujet?.nom;
    if (x.tour) x.tour.lu = true;
    if (n) { const e = estRole(n) ? depuisRole(n) : { nom: n, genre: genre(n) }; const v = vus.get(e.nom) || { ...e, n: 0 }; v.n++; vus.set(e.nom, v); }
  }
  // Noms précédés d'un titre (« M. Dupont »), même s'ils ne parlent jamais dans une incise
  const reTitres = new RegExp(`(?<!\\p{L})(?:${TITRES})\\s+\\p{Lu}[\\p{L}'’-]+`, 'gu');
  for (const c of chapitres) for (const p of c.paras) for (const m of p.matchAll(reTitres)) { const n = net(m[0]); if (!vus.has(n)) vus.set(n, { nom: n, genre: genre(n), n: 0 }); }
  // 2. « Paul » et « Paul Durand » sont une même personne si aucun autre nom ne correspond
  const alias = new Map(), mots = n => n.replace(reTitre, '').split(' ');
  for (const a of vus.keys()) {
    if (reTitre.test(a)) continue;
    const plus = [...vus.keys()].filter(b => b !== a && mots(b).length + (reTitre.test(b) ? 1 : 0) > mots(a).length && mots(a).every(x => mots(b).includes(x)));
    if (plus.length === 1) alias.set(a, plus[0]);
  }
  const canon = n => { const s = new Set(); while (alias.has(n) && !s.has(n)) { s.add(n); n = alias.get(n); } return n; };
  const persos = new Map();
  const ajouter = (nom, g) => { if (!persos.has(nom)) persos.set(nom, { nom, genre: g, repliques: 0 }); return nom; };
  const connus = [...vus.keys()].filter(n => /^\p{Lu}/u.test(n)).sort((a, b) => b.length - a.length);
  const reConnus = connus.length ? new RegExp(`(?<!\\p{L})(${connus.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?!\\p{L})`, 'gu') : null;
  const cites = t => reConnus ? [...t.matchAll(reConnus)].map(m => canon(m[1])) : [];

  // « Paul, viens ! » : Paul est interpellé, ce n'est donc pas lui qui parle
  const interpelles = t => reConnus ? [...t.matchAll(reConnus)].filter(m => /(?:^|[,—–«!?.…])[\s\u00a0\u202f]*$/.test(t.slice(0, m.index)) && /^[\s\u00a0\u202f]*[,!?.…»]/.test(t.slice(m.index + m[0].length))).map(m => canon(m[1])) : [];

  // 3. Qui parle ?
  for (const ch of decoupes) {
    let recentM = null, recentF = null, serie = [], ecart = 9, dernierCite = null, recitAvant = '';
    const retenir = n => { const g = (persos.get(n) || vus.get(n))?.genre; g === 'f' ? recentF = n : recentM = n; };
    const cloreSerie = () => {
      for (const pas of [-2, 2]) for (let k = 0; k < serie.length; k++) {
        const i = pas < 0 ? k : serie.length - 1 - k;
        if (!serie[i].qui && serie[i + pas]?.qui && !serie[i].exclus.includes(serie[i + pas].qui) && serie[i + pas].qui !== serie[i - 1]?.qui && serie[i + pas].qui !== serie[i + 1]?.qui) serie[i].qui = serie[i + pas].qui;
      }
      serie = [];
    };
    for (const p of ch) {
      const tours = [...new Set(p.filter(x => x.tour).map(x => x.tour))];
      if (!tours.length) {
        if (++ecart > 1) cloreSerie();
        const t = p.map(x => x.t).join(''), c = cites(t);
        c.forEach(retenir); dernierCite = c.at(-1) || null; recitAvant = t; continue;
      }
      for (const t of tours) {
        t.exclus = interpelles(p.filter(x => x.tour === t).map(x => x.t).join(''));
        const s = t.sujet, avant = serie.at(-1)?.qui;
        const annonce = t.annonce || (/:\s*$/.test(recitAvant) ? recitAvant : '');
        if (s?.nom) { const e = estRole(s.nom) ? depuisRole(s.nom) : { nom: canon(s.nom) }; t.qui = ajouter(e.nom, (vus.get(e.nom) || e).genre); }
        else if (s?.pron === 'je') t.qui = ajouter('Moi (je)', 'm');
        else if (s?.pron) {
          const f = s.pron.startsWith('elle'), r = f ? recentF : recentM;
          const p2 = serie.at(-2)?.qui, ok = n => n && (persos.get(n) || vus.get(n))?.genre === (f ? 'f' : 'm');
          t.qui = r && (r !== avant || ecart) ? ajouter(r, vus.get(r)?.genre) : ok(p2) ? p2 : ajouter(f ? 'Une femme' : 'Un homme', f ? 'f' : 'm');
        } else if (annonce) {
          const c = cites(phrases(annonce).at(-1) || '');
          const pr = !c.length && (phrases(annonce).at(-1) || '').match(/(?:^|\s)(il|elle)\s/i)?.[1].toLowerCase();
          const q = c[0] || (pr === 'elle' ? recentF : pr === 'il' ? recentM : null);
          if (q) t.qui = ajouter(q, vus.get(q)?.genre);
        } else if (dernierCite && ecart && !t.exclus.includes(dernierCite)) t.qui = ajouter(dernierCite, vus.get(dernierCite)?.genre);
        if (t.qui && t.qui !== 'Moi (je)') retenir(t.qui);
        t.exclus.forEach(retenir);
        serie.push(t); ecart = 0; recitAvant = ''; dernierCite = null;
      }
    }
    cloreSerie();
  }
  // 4. Phrases prêtes à lire
  const segments = decoupes.map(ch => {
    const segs = [];
    ch.forEach((p, ip) => {
      const comptes = new Set();
      for (const x of p) {
        let qui = null;
        if (x.tour) {
          qui = x.tour.qui || ajouter('Voix non identifiée', 'm');
          if (!comptes.has(x.tour)) { comptes.add(x.tour); persos.get(qui).repliques++; }
        }
        for (const t of phrases(x.t)) {
          if (!/[\p{L}\p{N}]/u.test(t)) { if (segs.at(-1)?.p === ip) segs.at(-1).t += t; continue; }
          segs.push({ p: ip, t, qui });
        }
      }
    });
    return segs;
  });
  return { segments, personnages: [...persos.values()].filter(p => p.repliques).sort((a, b) => b.repliques - a.repliques) };
}

export const pourLaVoix = t => net(t.replace(/^[\s—–―-]+/, '').replace(/[«»“”"]/g, ' ').replace(/\s[—–]\s/g, ', '));
