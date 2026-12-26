import { el, feuille, dire } from './outils.js';
import { reglages, garderReglages } from '../base.js';
import { moteurs, moteur } from '../voix/distribution.js';

export function ouvrirReglages(change) {
  const zone = el('div');
  const champ = (nom, cle, type, aide) => el('label', { className: 'champ' }, el('span', {}, nom),
    el('input', { type, value: reglages[cle], autocomplete: 'off', autocapitalize: 'off', onchange: e => { reglages[cle] = e.target.value.trim(); garderReglages(); moteurs.azure.oublier(); change(); } }), aide && el('p', { className: 'doux' }, aide));
  const afficher = () => zone.replaceChildren(...(reglages.moteur !== 'azure' ? [] : [
    champ('Clé Azure Speech', 'cle', 'password', 'Elle reste sur cet appareil et ne sert qu’à parler à Azure.'), champ('Région', 'region', 'text', 'Par exemple francecentral ou westeurope.')]));
  const radio = (id, titre, texte) => el('label', { className: 'radio' }, el('input', { type: 'radio', name: 'moteur', checked: reglages.moteur === id,
    onchange: () => { reglages.moteur = id; garderReglages(); afficher(); change(); } }), el('span', {}, el('strong', {}, titre), el('p', { className: 'doux' }, texte)));
  afficher();
  const taille = el('input', { type: 'range', min: 15, max: 28, value: reglages.taille, style: 'width:100%', oninput: e => { reglages.taille = +e.target.value; garderReglages(); change(); } });
  feuille('Réglages', [
    radio('appareil', 'Voix de l’appareil', 'Aucun compte, aucune connexion. La qualité dépend du téléphone et la lecture s’arrête si l’écran se verrouille.'),
    radio('azure', 'Voix neuronales Azure', 'Voix naturelles avec ta propre ressource. Le texte lu est envoyé à Microsoft ; chaque passage est ensuite gardé sur l’appareil.'),
    zone,
    el('button', { className: 'secondaire', onclick: essayer }, 'Écouter un essai'),
    el('label', { className: 'champ' }, el('span', {}, 'Taille du texte'), taille)]);
}
async function essayer() {
  const m = moteur(); m.stop(); m.debloquer();
  try {
    const v = (await m.voix('fr'))[0];
    if (!v) return dire('Aucune voix française trouvée sur cet appareil.');
    await m.dire({ segs: [{ t: 'Bonsoir. Installe-toi, je vais te raconter une histoire.', qui: null }], unite: { de: 0, a: 0 }, depart: 0, voix: v.id, ton: 1, vitesse: 1, livre: 'essai', surPhrase() {} });
  } catch (e) { dire(e.message); }
}
