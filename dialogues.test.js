import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyserLivre, phrases, pourLaVoix } from '../js/analyse/dialogues.js';
const qui = (...paras) => analyserLivre([{ titre: 'x', paras }]).segments[0].map(s => [s.qui, s.t.trim()]);

test('incise avec un nom', () => assert.deepEqual(qui('— Viens, dit Paul, il est tard.'), [['Paul', '— Viens,'], [null, 'dit Paul,'], ['Paul', 'il est tard.']]));
test('alternance', () => assert.equal(qui('— A ! dit Paul.', '— Et toi ? dit Marie.', '— Rien du tout.')[4][0], 'Paul'));
test('le récit reprend après la réplique', () => assert.equal(qui('— Bien, dit Paul. Il prit sa veste.').at(-1)[0], null));
test('la parole continue après l’incise', () => assert.equal(qui('— Bien, dit Paul. Il fait froid.').at(-1)[0], 'Paul'));
test('un mot entre guillemets reste au narrateur', () => assert.ok(qui('Le mot « bonheur » est beau.').every(x => x[0] === null)));
test('annonce par deux-points', () => assert.equal(qui('— Oui, dit Anna.', 'Anna leva la tête : « Tu viens avec nous ? »').at(-1)[0], 'Anna'));
test('titre et pronom', () => assert.equal(qui('— Vous voilà, M. Dupont, dit Mme Lenoir.', '— Merci, dit-il.')[2][0], 'M. Dupont'));
test('personne interpellée', () => assert.notEqual(qui('— Non, dit Paul.', '— Viens, dit Marie.', '— Paul, arrête !').at(-1)[0], 'Paul'));
test('rôle avec article', () => assert.equal(qui('« Entrez ! » cria une vieille femme.')[0][0], 'Vieille femme'));
test('abréviations et nombres', () => assert.equal(phrases('M. Durand a payé 3.50 euros. Il part.').length, 2));
test('rien ne se perd', () => { const t = 'Une phrase, '.repeat(60) + 'fin.'; assert.equal(phrases(t).join(''), t); });
test('texte pour la voix', () => assert.equal(pourLaVoix('— « Bonjour ! »'), 'Bonjour !'));
