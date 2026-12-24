// Outils communs : hasard, nombres écrits à la française, petit balisage des énoncés.
let tirage = Math.random;
export const alea = () => tirage();
// Une graine rend le hasard reproductible (pour les vérifications).
export const semer = g => {
  if (g == null) { tirage = Math.random; return; }
  let a = g >>> 0;
  tirage = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
};
export const ri = (a, b) => a + Math.floor(alea() * (b - a + 1));
export const pick = t => t[ri(0, t.length - 1)];
export const chance = p => alea() < p;
export const melange = t => { const r = [...t]; for (let i = r.length - 1; i > 0; i--) { const j = ri(0, i); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const prendre = (t, n) => melange(t).slice(0, n);
export const suite = (n, f = i => i) => Array.from({ length: n }, (_, i) => f(i));
export const uniques = t => [...new Set(t)];
export const somme = t => t.reduce((a, b) => a + b, 0);
export const borne = (x, a, b) => Math.max(a, Math.min(b, x));
export const net = n => Number.isInteger(n) ? n : Math.round(n * 1e6) / 1e6;            // efface les poussières de calcul
export const pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a);
export const ppcm = (a, b) => a * b / pgcd(a, b);
export const diviseurs = n => suite(n, i => i + 1).filter(d => n % d === 0);

export const fmt = n => {
  const r = net(n); let [e, d] = String(Math.abs(r)).split('.');
  e = e.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  return (r < 0 ? '−' : '') + e + (d ? ',' + d : '');
};
// Nombre avec un nombre fixe de décimales : fix(2.5, 2) → 2,50
export const fix = (n, p) => { const [e, d] = Math.abs(net(n)).toFixed(p).split('.'); return e.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + (d ? ',' + d : ''); };
export const euros = c => c % 100 ? fix(c / 100, 2) + ' €' : fmt(c / 100) + ' €';
export const F = (a, b) => `⟦${a}/${b}⟧`;                     // fraction dans un énoncé
export const pl = (n, mot, pluriel) => `${fmt(n)} ${n >= 2 ? pluriel || mot + 's' : mot}`;
export const de = nom => /^[aeiouéèêâîïôAEIOUÉÈ]/.test(nom) ? 'd’' + nom : 'de ' + nom;
export const que = nom => /^[aeiouéèêâîïôAEIOUÉÈ]/.test(nom) ? 'qu’' + nom : 'que ' + nom;
export const maj = s => s[0].toUpperCase() + s.slice(1);
export const hm = m => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? ' ' + String(r).padStart(2, '0') : ''}` : `${r} min`; };
export const heure = m => { m = (m + 1440) % 1440; return `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`; };

const U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const DIZ = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
const l99 = (n, fin) => {
  if (n < 20) return U[n];
  if (n < 70) { const u = n % 10; return DIZ[Math.floor(n / 10)] + (u === 1 ? '-et-un' : u ? '-' + U[u] : ''); }
  if (n < 80) return n === 71 ? 'soixante-et-onze' : 'soixante-' + U[n - 60];
  if (n === 80) return fin ? 'quatre-vingts' : 'quatre-vingt';
  return 'quatre-vingt-' + U[n - 80];
};
const l999 = (n, fin) => {
  const c = Math.floor(n / 100), r = n % 100; if (!c) return l99(r, fin);
  const C = c === 1 ? 'cent' : U[c] + '-cent' + (r === 0 && fin ? 's' : '');
  return r ? C + '-' + l99(r, fin) : C;
};
export const lettres = n => {
  if (n === 0) return 'zéro';
  const p = [], G = Math.floor(n / 1e9), M = Math.floor(n / 1e6) % 1000, K = Math.floor(n / 1000) % 1000, r = n % 1000;
  if (G) p.push(l999(G, true) + '-milliard' + (G > 1 ? 's' : ''));
  if (M) p.push(l999(M, true) + '-million' + (M > 1 ? 's' : ''));
  if (K) p.push(K === 1 ? 'mille' : l999(K, false) + '-mille');
  if (r) p.push(l999(r, true));
  return p.join('-');
};
const ORD = { 1: 'premier', 5: 'cinquième', 9: 'neuvième' };
export const ordinal = n => ORD[n] || (l => (/neuf$/.test(l) ? l.replace(/neuf$/, 'neuv') : /cinq$/.test(l) ? l + 'u' : l.replace(/e$/, '').replace(/(vingt|cent)s$/, '$1')) + 'ième')(lettres(n));
export const nomFraction = (b, n = 1) => ({ 2: 'demi', 3: 'tiers', 4: 'quart' }[b] || ordinal(b)) + (n > 1 && b !== 3 ? 's' : '');
export const fractionMots = (a, b) => `${lettres(a)} ${nomFraction(b, a)}`;

export const PRENOMS = [
  ...['Lina', 'Zoé', 'Inès', 'Jade', 'Manon', 'Awa', 'Chloé', 'Nora', 'Léa', 'Mia', 'Fatou', 'Rose', 'Alice', 'Emma', 'Salomé', 'Romane'].map(n => ({ n, il: 'elle', e: 'e' })),
  ...['Léo', 'Malik', 'Tom', 'Noé', 'Adam', 'Enzo', 'Yanis', 'Paul', 'Amadou', 'Jules', 'Karim', 'Victor', 'Gabin', 'Samuel', 'Ousmane', 'Basile'].map(n => ({ n, il: 'il', e: '' }))];
export const enfants = n => prendre(PRENOMS, n);

// ---- Balisage : ⟦a/b⟧ fraction, □ nombre à trouver, \n nouvelle ligne ----
// Un nombre reste collé à son unité, et la ponctuation double à son mot.
const colle = s => ((s.match(/\d [÷×+−] \d/g) || []).length === 1 ? s.replace(/(\d) ([÷×+−]) (?=\d)/, '$1\u00a0$2\u00a0') : s).replace(/(\d) (?=(?:€|c|%|°|[kcmdh]?m[²³]?|dam|[kdm]?g|[hdcm]?L|t|h|min|s)(?![\wéèêà]))/g, '$1\u00a0').replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/-(t-)?(ils?|elles?|on|tu|ce)(?![\wéè])/g, (_, a, b) => '\u2011' + (a ? 't\u2011' : '') + b);
const echappe = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const html = t => echappe(colle(String(t)))
  .replace(/⟦([^/⟧]*)\/([^⟧]*)⟧/g, (_, a, b) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`)
  .replace(/□/g, '<span class="trou">?</span>').replace(/\n/g, '<br>');
const UNITES = [['km²', 'kilomètres carrés'], ['cm²', 'centimètres carrés'], ['dm²', 'décimètres carrés'], ['m²', 'mètres carrés'], ['cm³', 'centimètres cubes'], ['km', 'kilomètres'], ['hm', 'hectomètres'], ['dam', 'décamètres'], ['dm', 'décimètres'], ['cm', 'centimètres'], ['mm', 'millimètres'], ['kg', 'kilogrammes'], ['mg', 'milligrammes'], ['hL', 'hectolitres'], ['dL', 'décilitres'], ['cL', 'centilitres'], ['mL', 'millilitres'], ['min', 'minutes'], ['h', 'heures'], ['m', 'mètres'], ['g', 'grammes'], ['L', 'litres'], ['t', 'tonnes'], ['s', 'secondes']];
export const parole = t => {
  let s = String(t).replace(/\u202f/g, '').replace(/⟦(\d+)\/(\d+)⟧/g, (_, a, b) => ` ${a} ${+b <= 20 || +b === 100 || +b === 1000 ? nomFraction(+b, +a) : 'sur ' + b} `).replace(/⟦([^/⟧]*)\/([^⟧]*)⟧/g, ' $1 sur $2 ').replace(/□/g, /signe/i.test(t) ? ' … ' : ' combien ');
  s = s.replace(/×/g, ' fois ').replace(/÷/g, ' divisé par ').replace(/−/g, ' moins ').replace(/\+/g, ' plus ').replace(/=/g, ' égale ').replace(/</g, ' plus petit que ').replace(/>/g, ' plus grand que ').replace(/€/g, 'euros').replace(/%/g, 'pour cent');
  for (const [u, m] of UNITES) s = s.replace(new RegExp(`(\\d|combien) +${u}(?![\\wéèà²³])`, 'g'), `$1 ${m}`);
  return s.replace(/([.?!:;,…]?)[ \u00a0]*\n/g, (_, p) => (p || '.') + ' ').replace(/\s+/g, ' ').trim();
};
