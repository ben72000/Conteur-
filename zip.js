// Lecteur ZIP minimal (un ePub est un ZIP). Aucune bibliothèque externe.
export async function ouvrirZip(buffer) {
  const v = new DataView(buffer), octets = new Uint8Array(buffer);
  let fin = -1;
  for (let i = buffer.byteLength - 22; i >= Math.max(0, buffer.byteLength - 65557); i--)
    if (v.getUint32(i, true) === 0x06054b50) { fin = i; break; }
  if (fin < 0) throw new Error("Ce fichier n'est pas un ePub valide.");
  const nb = v.getUint16(fin + 10, true);
  let p = v.getUint32(fin + 16, true);
  const entrees = new Map();
  for (let n = 0; n < nb; n++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error("L'ePub est abîmé.");
    const methode = v.getUint16(p + 10, true), taille = v.getUint32(p + 20, true);
    const ln = v.getUint16(p + 28, true), lx = v.getUint16(p + 30, true), lc = v.getUint16(p + 32, true);
    const nom = new TextDecoder().decode(octets.subarray(p + 46, p + 46 + ln));
    entrees.set(nom, { methode, taille, pos: v.getUint32(p + 42, true) });
    p += 46 + ln + lx + lc;
  }
  const trouver = nom => {
    if (entrees.has(nom)) return entrees.get(nom);
    for (const [k, e] of entrees) if (k.toLowerCase() === nom.toLowerCase()) return e;
  };
  const lire = async nom => {
    const e = trouver(nom);
    if (!e) return null;
    const debut = e.pos + 30 + v.getUint16(e.pos + 26, true) + v.getUint16(e.pos + 28, true);
    const brut = octets.subarray(debut, debut + e.taille);
    if (e.methode === 0) return brut.slice();
    if (e.methode !== 8) throw new Error('Compression non prise en charge.');
    const flux = new Blob([brut]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(flux).arrayBuffer());
  };
  const texte = async nom => {
    const o = await lire(nom);
    if (!o) return null;
    const tete = new TextDecoder('latin1').decode(o.subarray(0, 200));
    let enc = tete.match(/encoding=["']([\w-]+)/i)?.[1] || 'utf-8';
    if (o[0] === 0xff && o[1] === 0xfe) enc = 'utf-16le';
    if (o[0] === 0xfe && o[1] === 0xff) enc = 'utf-16be';
    try { return new TextDecoder(enc).decode(o); } catch { return new TextDecoder().decode(o); }
  };
  return { lire, texte };
}
