// Les domaines, le registre des modèles de questions et les différentes façons de répondre.
import { melange, uniques, net, fmt, fix, pick, ri, html } from './outils.js';

// Les classes sont numérotées à partir du CE1 (0) : le CP, ajouté ensuite, porte le numéro -1. Les sauvegardes d'avant restent donc valables.
export const CLASSES = ['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6e'], CP = -1;
export const nomClasse = c => CLASSES[c - CP];
// Un palier L va de -3 à 14 : trois paliers par classe (-3 à -1 CP, 0-2 CE1, 3-5 CE2, 6-8 CM1, 9-11 CM2, 12-14 6e).
export const PALIER_MIN = -3, PALIER_MAX = 14;
export const DOMAINES = [
  { id: 'nombres', nom: 'Les nombres', ile: 'Île des Nombres' },
  { id: 'calcul', nom: 'Le calcul mental', ile: 'Phare Éclair' },
  { id: 'poses', nom: 'Les opérations posées', cp: 'Additions et soustractions', ile: 'Chantier naval' },
  { id: 'fractions', nom: 'Partages et fractions', cp: 'Doubles, moitiés, partages', ile: 'Îlots du Partage' },
  { id: 'tresor', nom: 'Monnaie et décimaux', cp: 'La monnaie', ile: 'Île au Trésor' },
  { id: 'mesures', nom: 'Grandeurs et mesures', ile: 'Baie des Mesures' },
  { id: 'formes', nom: 'La géométrie', ile: 'Récif des Formes' },
  { id: 'problemes', nom: 'Les problèmes', ile: 'Grotte aux Énigmes' },
  { id: 'logique', nom: 'Logique et données', ile: 'Volcan Logique' },
];
export const RECETTES = [];
// Un modèle de question : identifiant, domaine, paliers couverts, notion (pour les parents), fabrique.
export const R = (id, dom, min, max, notion, fait) => RECETTES.push({ id, dom, min, max, notion, fait });
export const c = L => Math.floor(L / 3);
export const s = L => (L % 3 + 3) % 3;

// ---- Façons de répondre ----
export const qcm = (t, bon, faux, o = {}) => {
  const f = uniques(faux.map(String)).filter(x => x !== String(bon));
  const choix = melange([String(bon), ...melange(f).slice(0, o.nb || 3)]);
  return { type: 'choix', t, choix, bon: choix.indexOf(String(bon)), ...o };
};
export const fixe = (t, choix, bon, o = {}) => ({ type: 'choix', t, choix, bon, fixe: true, ...o });
export const vraiFaux = (t, vrai, o = {}) => fixe(t, ['Vrai', 'Faux'], vrai ? 0 : 1, o);
export const num = (t, rep, o = {}) => ({ type: 'saisie', t, champs: [{ rep: net(rep), av: o.av || '', ap: o.ap || '' }], ...o });
export const nums = (t, champs, o = {}) => ({ type: 'saisie', t, champs: champs.map(x => ({ av: '', ap: '', ...x, rep: net(x.rep) })), ...o });
// Une fraction égale est acceptée, sauf avec exact.
export const frac = (t, a, b, o = {}) => ({ type: 'saisie', t, frac: true, champs: [{ rep: a }, { rep: b }], ...o });
export const ordre = (t, items, sens = 1, o = {}) => ({ type: 'ordre', t, items: melange(items), sens, ...o });      // items : {x, v}
export const multi = (t, items, o = {}) => ({ type: 'multi', t, items: melange(items), ...o });                       // items : {x, ok}
export const paires = (t, p, o = {}) => ({ type: 'paires', t, paires: p, ...o });

// Mauvaises réponses proches d'un nombre entier.
export const pres = n => uniques([n + 1, n - 1, n + 10, n - 10, n + 2, n - 2, ...(n > 200 ? [n + 100, n - 100] : [])].filter(x => x > 0));
export const chiffres = n => String(n).split('').map(Number);

// ---- Correction ----
export const lire = x => { const v = String(x ?? '').replace(/[\s\u202f]/g, '').replace(',', '.'); return v === '' || v === '.' ? NaN : Number(v); };
export const juste = (q, r) => {
  switch (q.type) {
    case 'choix': return r === q.bon;
    case 'saisie':
      if (q.frac) { const [a, b] = r.map(lire), [x, y] = q.champs.map(z => z.rep); return b > 0 && (q.exact ? a === x && b === y : a * y === b * x); }
      if (q.chancesSur) { const [a, b] = r.map(lire), [x, y] = q.champs.map(z => z.rep); return b > 0 && a * y === b * x; }   // 1 chance sur 2 = 3 chances sur 6
      return q.champs.every((ch, i) => net(lire(r[i])) === ch.rep);
    case 'cases': return r.join('').replace(/^0+(?=\d)/, '') === q.res.replace(/^0+(?=\d)/, '');
    case 'ordre': return r.length === q.items.length && r.every((k, i) => !i || (q.items[k].v - q.items[r[i - 1]].v) * q.sens >= 0);
    case 'multi': {
      if (q.cible) { const v = r.map(k => q.items[k].v); return v.length === 2 && net(q.cible.op === '×' ? v[0] * v[1] : v[0] + v[1]) === net(q.cible.v); }
      return q.items.every((it, k) => it.ok === r.includes(k));
    }
    case 'droite': return r === q.bon;
    case 'colorie': return r.length === q.n;
    case 'horloge': return r.h % 12 === q.h % 12 && r.m === q.m;
    case 'monnaie': return r.reduce((a, b) => a + b, 0) === q.montant;
    case 'grille': return r.length === q.sol.length && q.sol.every(k => r.includes(k));
    case 'paires': return r === 0;
  }
};
// Une bonne réponse, au format attendu par juste().
export const corrige = q => {
  switch (q.type) {
    case 'choix': return q.bon;
    case 'saisie': return q.champs.map(x => fmt(x.rep));
    case 'cases': return q.res.split('');
    case 'ordre': return q.items.map((_, i) => i).sort((a, b) => (q.items[a].v - q.items[b].v) * q.sens);
    case 'multi':
      if (q.cible) { for (let i = 0; i < q.items.length; i++) for (let j = i + 1; j < q.items.length; j++) if (juste(q, [i, j])) return [i, j]; return []; }
      return q.items.map((x, i) => x.ok ? i : -1).filter(i => i >= 0);
    case 'droite': return q.bon;
    case 'colorie': return Array.from({ length: q.n }, (_, i) => i);
    case 'horloge': return { h: q.h, m: q.m };
    case 'monnaie': return rendu(q.montant, q.pieces);
    case 'grille': return q.sol;
    case 'paires': return 0;
  }
};
// La bonne réponse écrite en toutes lettres pour l'enfant.
export const reponse = q => {
  if (q.sol && typeof q.sol === 'string') return html(q.sol);
  switch (q.type) {
    case 'choix': return q.images ? '' : html(q.choix[q.bon]);
    case 'saisie': if (q.chancesSur) return html(`${fmt(q.champs[0].rep)} chance${q.champs[0].rep > 1 ? 's' : ''} sur ${fmt(q.champs[1].rep)}`); return q.frac ? html(`⟦${q.champs[0].rep}/${q.champs[1].rep}⟧`) : q.champs.map(x => html(`${x.av ? x.av + ' ' : ''}${/€/.test(x.ap) && !Number.isInteger(x.rep) ? fix(x.rep, 2) : fmt(x.rep)}${/^(e|er|°)$/.test(x.ap) ? '' : ' '}${x.ap}`.trim())).join(q.champs.some(x => /^[a-zé]{4}/.test(x.av)) ? ' ; ' : ' ');
    case 'cases': return html(fmt(Number(q.res.replace(',', '.'))));
    case 'ordre': return corrige(q).map(i => html(q.items[i].x)).join(q.sens > 0 ? ' &lt; ' : ' &gt; ');
    case 'multi': return corrige(q).map(i => html(q.items[i].x)).join(q.cible ? ' et ' : ' ; ');
    default: return '';
  }
};
// Compose un montant (en centimes) avec le moins de pièces possible.
export const rendu = (m, pieces) => { const r = []; for (const p of [...pieces].sort((a, b) => b - a)) while (m >= p) { r.push(p); m -= p; } return m ? null : r; };
export { fmt, pick, ri };
