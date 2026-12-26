// Stockage local (IndexedDB) : livres et audio restent sur l'appareil.
let base;
const ouvrir = () => base ||= new Promise((ok, ko) => {
  const r = indexedDB.open('conteur', 1);
  r.onupgradeneeded = () => {
    r.result.createObjectStore('livres', { keyPath: 'id' });
    r.result.createObjectStore('audio').createIndex('livre', 'livre');
  };
  r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
});
const faire = async (magasin, mode, f) => {
  const b = await ouvrir();
  return new Promise((ok, ko) => {
    const t = b.transaction(magasin, mode), r = f(t.objectStore(magasin));
    t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => ko(t.error);
  });
};
export const livres = () => faire('livres', 'readonly', s => s.getAll());
export const garderLivre = l => faire('livres', 'readwrite', s => s.put(l));
export const lireAudio = cle => faire('audio', 'readonly', s => s.get(cle));
export const garderAudio = (cle, livre, son) => faire('audio', 'readwrite', s => s.put({ livre, son }, cle));
export async function effacerAudio(livre) {
  await faire('audio', 'readwrite', s => {
    s.index('livre').openKeyCursor(IDBKeyRange.only(livre)).onsuccess = e => { const c = e.target.result; if (c) { s.delete(c.primaryKey); c.continue(); } };
  });
}
export async function effacerLivre(id) { await effacerAudio(id); await faire('livres', 'readwrite', s => s.delete(id)); }

const DEFAUTS = { moteur: 'appareil', vitesse: 1, region: 'francecentral', cle: '', taille: 19 };
export const reglages = { ...DEFAUTS };
try { Object.assign(reglages, JSON.parse(localStorage.getItem('conteur') || '{}')); } catch {}
export const garderReglages = () => { try { localStorage.setItem('conteur', JSON.stringify(reglages)); } catch {} };
