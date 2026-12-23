// Île des Nombres : lire, décomposer, comparer, placer les nombres entiers ; multiples et diviseurs.
import { ri, pick, chance, melange, prendre, suite, uniques, fmt, lettres, ordinal, F, diviseurs, pgcd, ppcm, somme, enfants, pl, de, borne } from './outils.js';
import { R, c, s, qcm, fixe, num, nums, ordre, multi, paires, chiffres } from './base.js';
import * as D from './dessins.js';

const MAX = [199, 599, 999, 2999, 6999, 9999, 9999, 99999, 999999, 999999, 9999999, 999999999, 99999999, 9999999999, 999999999999];
const MIN = [60, 120, 200, 1000, 1000, 2000, 2000, 10000, 100000, 10000, 1000000, 10000000, 1000000, 100000000, 1000000000];
// Un nombre du palier, avec des zéros intercalés de temps en temps et pas trop de chiffres « au hasard » s'il est très grand.
export const nat = L => {
  let n = ri(MIN[L], MAX[L]);
  if (n >= 1e6) { const g = 10 ** Math.max(0, String(n).length - ri(3, 5)); n = Math.floor(n / g) * g; if (chance(.4)) n += ri(1, 999) * (chance(.5) ? 1000 : 1); return Math.min(n, MAX[L]); }
  if (n > 200 && chance(.35)) { const p = 10 ** ri(0, String(n).length - 2); n -= (Math.floor(n / p) % 10) * p; }
  return Math.max(n, 11);
};
const RANGS = ['unités', 'dizaines', 'centaines', 'unités de mille', 'dizaines de mille', 'centaines de mille', 'unités de millions', 'dizaines de millions', 'centaines de millions', 'unités de milliards', 'dizaines de milliards', 'centaines de milliards'];
const NOMU = [['unité', 'unités'], ['dizaine', 'dizaines'], ['centaine', 'centaines'], ['millier', 'milliers'], ['dizaine de milliers', 'dizaines de milliers'], ['centaine de milliers', 'centaines de milliers']];
const u = (n, r) => `${fmt(n)} ${NOMU[r][n > 1 ? 1 : 0]}`;
const decomp = n => chiffres(n).map((d, i, t) => d * 10 ** (t.length - 1 - i)).filter(x => x).map(fmt).join(' + ');
const et = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
const voisins = n => { // confusions courantes : chiffres échangés, zéro oublié ou déplacé, 60/70, 80/90
  const t = String(n).split(''), r = []; for (let i = 0; i + 1 < t.length; i++) { const x = [...t]; [x[i], x[i + 1]] = [x[i + 1], x[i]]; if (x[0] !== '0') r.push(+x.join('')); }
  const z = t.indexOf('0'); if (z > 0) r.push(+t.filter((_, i) => i !== z).join(''), +(t.join('') + '0') / 1);
  r.push(n + 10, n + 100, n % 100 >= 10 ? n - 10 : n + 20); return uniques(r).filter(x => x !== n && x > 0 && x < 1e12);
};

R('n_lettres', 'nombres', 0, 14, 'Écrire un nombre en chiffres', L => { const n = nat(L); return num(`Écris ce nombre en chiffres :\n« ${lettres(n)} »`, n, { indice: n > 999 ? 'Repère les mots « mille », « million » : ils séparent les groupes de trois chiffres.' : 'Combien de centaines ? de dizaines ? d’unités ? Pense aux zéros.', expl: `${fmt(n)} = ${decomp(n)}` }); });
R('n_mots', 'nombres', 0, 11, 'Lire un nombre', L => { const n = nat(L); return qcm(`Comment se lit ${fmt(n)} ?`, lettres(n), voisins(n).map(lettres), { indice: 'Lis d’abord les centaines, puis ce qui reste.', expl: `${fmt(n)} se lit « ${lettres(n)} ».`, colonne: true, cle: n }); });
R('n_blocs', 'nombres', 0, 5, 'Dénombrer avec des groupes de 10, 100, 1 000', L => {
  const m = L > 3 ? ri(1, 3) : L === 3 ? ri(0, 2) : 0, ce = ri(L ? 1 : 0, L === 2 ? 5 : 4), plus = L >= 1 && chance(.6), d = plus ? ri(8, 13) : ri(L ? 0 : 1, 9), un = plus && L >= 2 ? ri(9, 17) : ri(0, 9), n = m * 1000 + ce * 100 + d * 10 + un;
  return num('Combien y a-t-il de petits cubes en tout ?', n, { dessin: D.blocs(m, ce, d, un), cle: [m, ce, d, un], indice: `Une plaque = 100, une barre = 10, un petit cube = 1.${m ? ' Un gros cube = 1 000.' : ''}`, expl: `${[m && u(m, 3), ce && u(ce, 2), d && u(d, 1), un && u(un, 0)].filter(Boolean).join(' + ')} = ${[m && m * 1000, ce && ce * 100, d && d * 10, un].filter(Boolean).map(fmt).join(' + ')} = ${fmt(n)}` });
});
R('n_decomp', 'nombres', 0, 11, 'Composer et décomposer un nombre', L => {
  const n = L > 8 ? Math.min(nat(8), 999999) : nat(L), t = chiffres(n).reverse(), v = s(L);
  let l = t.map((d, r) => ({ d, r })).filter(x => x.d).reverse();
  if (v === 2 && L < 9) { const i = l.findIndex(x => x.r > 0 && x.d > 1); if (i >= 0) { const k = l[i].r; l[i] = { ...l[i], d: l[i].d - 1 }; const j = l.find(x => x.r === k - 1); if (j) j.d += 10; else l.push({ d: 10, r: k - 1 }); } }
  if (v > 0) l = melange(l);
  const mode = pick(L < 6 ? ['somme', 'mots', 'mots'] : ['somme', 'mult', 'mots']);
  const txt = mode === 'somme' ? l.map(x => fmt(x.d * 10 ** x.r)).join(' + ') + ' = □' : mode === 'mult' ? l.map(x => `(${x.d} × ${fmt(10 ** x.r)})`).join(' + ') + ' = □' : et(l.map(x => u(x.d, x.r))) + ', cela fait…';
  return num(mode === 'mots' ? maj(txt) : `Quel est ce nombre ?\n${txt}`, n, { indice: 'Range d’abord les morceaux du plus grand au plus petit.', expl: `${l.map(x => fmt(x.d * 10 ** x.r)).join(' + ')} = ${fmt(n)}` });
});
const maj = x => x[0].toUpperCase() + x.slice(1);
R('n_chiffre', 'nombres', 0, 14, 'Valeur d’un chiffre selon sa place', L => {
  let n; do n = nat(L); while (new Set(String(n)).size < Math.min(String(n).length, 3)); const t = chiffres(n).reverse(), r = ri(0, t.length - 1);
  return num(`Dans ${fmt(n)}, quel est le chiffre des ${RANGS[r]} ?`, t[r], { indice: 'Compte les places en partant de la droite : unités, dizaines, centaines…', expl: `Dans ${fmt(n)}, le chiffre des ${RANGS[r]} est ${t[r]}.` });
});
R('n_nombre_de', 'nombres', 1, 11, 'Nombre de dizaines, de centaines…', L => {
  const n = nat(Math.min(L, 8)), r = ri(1, Math.min(String(n).length - 1, 3)), q = Math.floor(n / 10 ** r);
  return num(`Combien y a-t-il de ${NOMU[r][1]} en tout dans ${fmt(n)} ?`, q, { indice: `On ne demande pas le chiffre des ${NOMU[r][1]}, mais combien on peut en faire avec tout le nombre.`, expl: `${fmt(n)} = ${u(q, r)}${n % 10 ** r ? ` et ${fmt(n % 10 ** r)}` : ''}. Il y a donc ${fmt(q)} ${NOMU[r][1]}.` });
});
R('n_compare', 'nombres', 0, 11, 'Comparer deux nombres', L => {
  const a = nat(L), b = chance(.15) ? a : chance(.7) ? pick(voisins(a)) : nat(L), dec = x => s(L) > 0 && chance(.6) && x < 1e6 ? decomp(x) : fmt(x), A = dec(a), B = a === b ? (A === fmt(a) ? decomp(b) : fmt(b)) : dec(b);
  return fixe(`Quel signe faut-il mettre ?\n${A} □ ${B}`, ['<', '=', '>'], a < b ? 0 : a === b ? 1 : 2, { indice: 'Regarde d’abord lequel a le plus de chiffres, puis compare en partant de la gauche. La pointe montre le plus petit.', expl: `${fmt(a)} est ${a < b ? 'plus petit que' : a === b ? 'égal à' : 'plus grand que'} ${fmt(b)}.` });
});
R('n_range', 'nombres', 0, 11, 'Ranger des nombres', L => {
  const n = nat(L), k = L ? 5 : 4, e = new Set([n]); let g = 0; while (e.size < k && g++ < 99) e.add(chance(.6) ? pick(voisins(pick([...e]))) : Math.max(11, n + ri(-30, 30))); while (e.size < k) e.add(n + e.size * 7);
  const sens = chance(.65) ? 1 : -1; return ordre(sens > 0 ? 'Touche les nombres du plus petit au plus grand.' : 'Touche les nombres du plus grand au plus petit.', [...e].map(v => ({ x: fmt(v), v })), sens, { indice: 'Compare d’abord le nombre de chiffres, puis le premier chiffre à gauche.', expl: sens > 0 ? 'L’ordre du plus petit au plus grand s’appelle l’ordre croissant.' : 'L’ordre du plus grand au plus petit s’appelle l’ordre décroissant.' });
});
const PAS = [[1, 10], [1, 10], [10, 100], [10, 100], [100], [100, 1000], [100, 1000], [1000, 10000], [1000, 10000], [10000, 100000], [100000, 1000000], [1000000, 10000000]];
R('n_droite_toucher', 'nombres', 0, 11, 'Placer un nombre sur une droite graduée', L => {
  const p = pick(PAS[L]), a = ri(L && p === 1 ? 10 : 0, L < 3 ? Math.min(9, Math.floor(900 / p / 10)) * (p === 1 ? 9 : 1) : 9) * 10 * p, k = ri(1, 9), et = { 0: fmt(a), [s(L) === 2 ? 5 : 1]: fmt(a + p * (s(L) === 2 ? 5 : 1)), 10: fmt(a + 10 * p) }; if (et[k]) return R_.n_droite_lire(L);
  return { type: 'droite', t: `Touche la graduation du nombre ${fmt(a + k * p)}.`, dessin: D.droite(10, et, { tap: 1, gros: 5 }), bon: k, cle: [a, p, k], sol: `la ${ordinal(k + 1)} graduation`, indice: 'Trouve d’abord combien vaut un pas entre deux graduations.', expl: `Un pas vaut ${fmt(p)}. ${fmt(a + k * p)} se trouve ${k} pas après ${fmt(a)}.` };
});
const R_ = {};
R('n_droite_lire', 'nombres', 0, 11, 'Lire un nombre sur une droite graduée', R_.n_droite_lire = L => {
  const p = pick(PAS[L]), a = ri(0, L < 3 ? Math.min(9, Math.floor(900 / p / 10)) * (p === 1 ? 9 : 1) : 9) * 10 * p, e = s(L) === 2 ? 5 : 1; let k; do k = ri(1, 9); while (k === e);
  return num('Quel nombre est montré par l’épingle ?', a + k * p, { dessin: D.droite(10, { 0: fmt(a), [e]: fmt(a + p * e), 10: fmt(a + 10 * p) }, { marque: k, gros: 5 }), cle: [a, p, k], indice: 'Cherche combien vaut un pas entre deux graduations.', expl: `Un pas vaut ${fmt(p)} : ${fmt(a)} + ${k} × ${fmt(p)} = ${fmt(a + k * p)}.` });
});
R('n_encadre', 'nombres', 0, 11, 'Encadrer un nombre', L => {
  const n = nat(L), r = L === 0 ? 1 : ri(1, Math.min(L < 3 ? 2 : L < 6 ? 3 : 4, String(n).length - 1)), p = 10 ** r, a = Math.floor(n / p) * p, m = n % p === 0 ? n + 3 : n, nom = ['', 'dizaines entières', 'centaines entières', 'milliers entiers', 'dizaines de milliers'][r];
  return nums(`Encadre ${fmt(m)} entre deux ${nom} qui se suivent.`, [{ rep: a, ap: `< ${fmt(m)} <` }, { rep: a + p }], { indice: `Garde le nombre de ${nom} et remplace la fin par des zéros.`, expl: `${fmt(a)} < ${fmt(m)} < ${fmt(a + p)}` });
});
R('n_juste_avant', 'nombres', 0, 11, 'Nombre qui précède, nombre qui suit', L => {
  const p = 10 ** ri(1, Math.min(2 + c(L), String(MAX[L]).length - 1)), base = Math.max(p, Math.floor(nat(L) / p) * p), av = chance(.5), n = chance(.75) ? (av ? base : base - 1) : nat(L), m = Math.max(n, 11);
  return num(`Quel nombre vient juste ${av ? 'avant' : 'après'} ${fmt(m)} ?`, av ? m - 1 : m + 1, { indice: av ? 'Enlève 1.' : 'Ajoute 1. Attention quand il y a des 9 à la fin.', expl: `${fmt(m)} ${av ? '−' : '+'} 1 = ${fmt(av ? m - 1 : m + 1)}` });
});
R('n_compte', 'nombres', 0, 8, 'Compter de 10 en 10, de 100 en 100…', L => {
  const p = pick([[10, 5, 2], [10, 5, 20], [10, 50, 100], [10, 100], [100, 50, 1000], [100, 1000, 250], [100, 1000], [1000, 500], [1000, 10000]][L]), a = Math.max(p * 4, nat(L)) - (chance(.4) ? 0 : 3 * p), dn = chance(.3) && a > 5 * p, x = i => dn ? a - i * p : Math.max(a, 1) + i * p, k = ri(2, 3);
  return num(`Compte de ${fmt(p)} en ${fmt(p)}${dn ? ' en reculant' : ''} :\n${suite(4, i => i === k ? '□' : fmt(x(i))).join(' ; ')}`, x(k), { indice: `À chaque fois on ${dn ? 'enlève' : 'ajoute'} ${fmt(p)}.`, expl: `${fmt(x(k - 1))} ${dn ? '−' : '+'} ${fmt(p)} = ${fmt(x(k))}` });
});
R('n_rang', 'nombres', 0, 3, 'Nombres ordinaux', L => {
  const [e] = enfants(1), T = ri(L ? 40 : 15, L ? 160 : 40), r = ri(5, Math.min(T - 3, 99)); const v = ri(0, 2);
  if (v === 0) return num(`Dans une course, il y a ${T} coureurs. ${e.n} arrive ${ordinal(r)}. Combien de coureurs sont arrivés avant ${e.il === 'il' ? 'lui' : 'elle'} ?`, r - 1, { indice: 'Le premier n’a personne devant lui. Le deuxième a 1 coureur devant lui…', expl: `Avant le ${ordinal(r)}, il y a ${r} − 1 = ${r - 1} coureurs.` });
  if (v === 1) return num(`Dans une course, il y a ${T} coureurs. ${e.n} arrive ${ordinal(r)}. Combien de coureurs arrivent après ${e.il === 'il' ? 'lui' : 'elle'} ?`, T - r, { indice: `${r} coureurs sont déjà arrivés, en comptant ${e.n}.`, expl: `${T} − ${r} = ${T - r}` });
  return num(`Dans une file d’attente, ${pl(r, 'personne')} sont devant ${e.n}. Quelle est la place ${de(e.n)} dans la file ?`, r + 1, { ap: 'e', indice: `${e.n} vient juste après ces ${r} personnes.`, expl: `${r} personnes devant, donc ${e.n} est à la ${r + 1}e place.` });
});
R('n_pair', 'nombres', 0, 5, 'Nombres pairs et impairs', L => {
  const pair = chance(.5), e = new Set(); while (e.size < 6) e.add(chance(.5) && L ? nat(L) : ri(11, MAX[Math.min(L, 2)])); const l = [...e]; if (!l.some(n => n % 2 === (pair ? 0 : 1))) l[0]++; const w = uniques(l);
  return multi(`Touche tous les nombres ${pair ? 'pairs' : 'impairs'}.`, w.map(n => ({ x: fmt(n), ok: n % 2 === (pair ? 0 : 1) })), { indice: 'Regarde seulement le chiffre des unités : 0, 2, 4, 6, 8 → pair.', expl: 'Un nombre est pair quand il se termine par 0, 2, 4, 6 ou 8.' });
});
R('n_lots', 'nombres', 1, 8, 'Problème de numération : des lots de 10, 100, 1 000', L => {
  const p = pick(L < 3 ? [10, 10, 100] : L < 6 ? [10, 100] : [100, 1000]), n = nat(Math.min(L, 7)), k = Math.ceil(n / p), [o, l] = pick([['timbres', 'carnets'], ['perles', 'sachets'], ['crayons', 'boites'], ['vis', 'boites'], ['ballons', 'sacs'], ['bougies', 'paquets']]);
  return num(`Il faut ${fmt(n)} ${o} pour la fête. On les achète par ${l} de ${fmt(p)}. Combien de ${l} faut-il acheter au minimum pour en avoir assez ?`, k, { indice: `Combien de fois ${fmt(p)} dans ${fmt(n)} ? S’il en manque encore un peu, il faut un lot de plus.`, expl: n % p ? `Avec ${fmt(k - 1)} ${l}, on a ${fmt((k - 1) * p)} ${o} : ce n’est pas assez. Il en faut ${fmt(k)}, ce qui fait ${fmt(k * p)}.` : `${fmt(k)} × ${fmt(p)} = ${fmt(n)}` });
});
R('n_devine', 'nombres', 0, 14, 'Trouver un nombre d’après des indices', L => {
  for (let g = 0; g < 60; g++) {
    const l = Math.min(L, 8), n = nat(l), cand = uniques([n, ...voisins(n), n + ri(1, 9), Math.max(11, n - ri(1, 9))]).slice(0, 6), t = chiffres(n), k = t.length;
    const ind = melange([
      [`Mon chiffre des unités est ${t[k - 1]}.`, x => x % 10 === t[k - 1]], [`Mon chiffre des dizaines est ${t[k - 2]}.`, x => Math.floor(x / 10) % 10 === t[k - 2]],
      [n % 2 ? 'Je suis impair.' : 'Je suis pair.', x => x % 2 === n % 2], [`La somme de mes chiffres est ${somme(t)}.`, x => somme(chiffres(x)) === somme(t)],
      [`Je suis plus grand que ${fmt(n - ri(1, 5))}.`, null], [`Je suis plus petit que ${fmt(n + ri(1, 5))}.`, null]]);
    ind.forEach(i => { if (!i[1]) { const v = +i[0].replace(/[^\d]/g, ''); i[1] = i[0].includes('grand') ? x => x > v : x => x < v; } });
    let reste = cand; const garde = []; for (const i of ind) { const r = reste.filter(i[1]); if (r.length < reste.length) { garde.push(i[0]); reste = r; } if (reste.length === 1) break; }
    if (reste.length === 1 && garde.length > 1 && garde.length < 5) return qcm(`Qui suis-je ?\n${garde.join('\n')}`, fmt(n), cand.filter(x => x !== n).map(fmt), { nb: 5, indice: 'Prends les indices un par un et élimine les nombres qui ne vont pas.', expl: `Seul ${fmt(n)} respecte tous les indices.` });
  }
  return R_.n_droite_lire(Math.min(L, 11));
});
R('n_multiples', 'nombres', 6, 11, 'Multiples et critères de divisibilité', L => {
  const k = L === 6 ? pick([2, 5, 10]) : ri(3, 9), e = new Set(); while (e.size < 3) e.add(k * ri(3, L < 9 ? 12 : 30)); while (e.size < 6) { const x = ri(k * 3, k * (L < 9 ? 12 : 30)); if (x % k) e.add(x); }
  return multi(`Touche tous les multiples de ${k}.`, [...e].map(n => ({ x: fmt(n), ok: n % k === 0 })), { indice: { 2: 'Un multiple de 2 se termine par 0, 2, 4, 6 ou 8.', 5: 'Un multiple de 5 se termine par 0 ou 5.', 10: 'Un multiple de 10 se termine par 0.' }[k] || `Cherche dans la table de ${k}, ou décompose : ${k} × 10 = ${k * 10}, puis le reste.`, expl: [...e].filter(n => n % k === 0).map(n => `${n} = ${k} × ${n / k}`).join('\n') });
});
R('n_diviseur', 'nombres', 7, 11, 'Reconnaitre un diviseur', L => {
  const d = ri(2, 10), ok = chance(.5), n = d * ri(5, L < 9 ? 15 : 40) + (ok ? 0 : ri(1, d - 1)); return fixe(`Est-ce que ${d} est un diviseur de ${n} ?`, ['Oui', 'Non'], ok ? 0 : 1, { indice: `Peut-on partager ${n} en ${d} parts égales sans reste ?`, expl: ok ? `Oui : ${n} = ${d} × ${n / d}` : `Non : ${n} = ${d} × ${Math.floor(n / d)} + ${n % d}. Il reste ${n % d}.` });
});
R('n_diviseurs', 'nombres', 9, 14, 'Trouver tous les diviseurs d’un nombre', L => {
  const n = pick(L < 11 ? [6, 8, 9, 10, 12, 14, 15, 16, 18, 20] : [12, 16, 18, 20, 21, 24, 25, 26, 27, 28, 30, 32, 36, 40, 42, 45, 48]), d = diviseurs(n), k = prendre(d, Math.min(d.length, 5)), f = prendre(suite(n - 1, i => i + 2).filter(x => n % x && x < n), 8 - k.length);
  return multi(`Touche tous les diviseurs de ${n}.`, [...k, ...f].map(x => ({ x: String(x), ok: n % x === 0 })), { indice: 'Cherche les multiplications qui donnent ce nombre : elles donnent les diviseurs deux par deux.', expl: d.filter(x => x * x <= n).map(x => `${x} × ${n / x} = ${n}`).join('\n') });
});
R('n_commun', 'nombres', 10, 14, 'Diviseurs communs, multiples communs', L => {
  if (chance(.5)) { let a, b; do { a = ri(6, 30); b = ri(6, 30); } while (a === b || pgcd(a, b) < 2); const g = pgcd(a, b); return num(`Quel est le plus grand nombre qui divise à la fois ${a} et ${b} ?`, g, { indice: `Écris les diviseurs de ${a}, puis ceux de ${b}, et compare.`, expl: `Diviseurs de ${a} : ${diviseurs(a).join(', ')}\nDiviseurs de ${b} : ${diviseurs(b).join(', ')}\nLe plus grand diviseur commun est ${g}.` }); }
  let a, b; do { a = ri(2, 12); b = ri(3, 14); } while (a === b); const m = ppcm(a, b); return num(`Quel est le plus petit nombre (autre que 0) qui est dans la table de ${a} et aussi dans la table de ${b} ?`, m, { indice: `Récite la table de ${Math.max(a, b)} et arrête-toi au premier multiple de ${Math.min(a, b)}.`, expl: `${m} = ${a} × ${m / a} et ${m} = ${b} × ${m / b}` });
});
R('n_grands', 'nombres', 8, 14, 'Relations entre milliers, millions, milliards', L => {
  const N = [['mille', 1e3], ['million', 1e6], ['milliard', 1e9]], v = L < 9 ? 0 : L < 12 ? pick([0, 1]) : pick([1, 2, 2]), k = ri(2, 95) * (chance(.3) ? 10 : 1), w = k > 1 ? 's' : '';
  if (v === 0) { return num(`Combien y a-t-il de centaines dans ${k} milliers ?`, k * 10, { indice: 'Dans 1 millier, il y a 10 centaines.', expl: `${k} milliers = ${k} × 10 centaines = ${fmt(k * 10)} centaines` }); }
  if (L >= 13 && chance(.5)) { const x = ri(11, 98) / 10, y = Math.round(x * 1000); return num(`${fmt(x)} ${N[v][0]}s = □ ${v === 2 ? 'millions' : 'milliers'}`, y, { indice: `1 ${N[v][0]} = 1 000 ${v === 2 ? 'millions' : 'milliers'}`, expl: `${fmt(x)} × 1 000 = ${fmt(y)}` }); }
  return chance(.5) ? num(`${k} ${N[v][0]}${w} = □ ${v === 2 ? 'millions' : 'milliers'}`, k * 1000, { indice: `1 ${N[v][0]} = 1 000 ${v === 2 ? 'millions' : 'milliers'}`, expl: `${k} × 1 000 = ${fmt(k * 1000)}` }) : num(`${fmt(k * 1000)} ${v === 2 ? 'millions' : 'milliers'} = □ ${N[v][0]}s`, k, { indice: `Il faut 1 000 ${v === 2 ? 'millions' : 'milliers'} pour faire 1 ${N[v][0]}.`, expl: `${fmt(k * 1000)} ÷ 1 000 = ${k}` });
});
R('n_associe', 'nombres', 1, 9, 'Associer les écritures d’un même nombre', L => {
  const b = nat(Math.min(L, 6)), l = uniques([b, ...melange(voisins(b)).filter(x => x < 1e4)]).slice(0, 4);
  return paires('Associe les étiquettes qui représentent le même nombre.', l.map(n => [fmt(n), chance(.5) ? decomp(n) + (/\+/.test(decomp(n)) ? '' : ' + 0') : lettres(n)]), { expl: l.map(n => `${fmt(n)} = ${decomp(n)}`).join('\n') });
});
