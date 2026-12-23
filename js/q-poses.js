// Chantier naval : additions, soustractions, multiplications et divisions posées, entiers puis décimaux.
import { ri, pick, chance, melange, suite, uniques, fmt, fix, net, euros, somme } from './outils.js';
import { R, c, s, qcm, fixe, num, nums, multi, chiffres } from './base.js';
import * as D from './dessins.js';

const brut = (n, p) => p ? net(n / 10 ** p).toFixed(p).replace('.', ',') : String(n);     // sans espace, pour les colonnes
const retenue = (a, b) => { while (a && b) { if (a % 10 + b % 10 > 9) return true; a = Math.floor(a / 10); b = Math.floor(b / 10); } return false; };
const emprunt = (a, b) => { while (b) { if (a % 10 < b % 10) return true; a = Math.floor(a / 10); b = Math.floor(b / 10); } return false; };
const T = [[20, 199], [45, 480], [110, 499], [300, 2400], [800, 4900], [1200, 4990], [1200, 9900], [2000, 49000], [10000, 490000], [10000, 490000], [10000, 900000], [100000, 4900000]];
const pose = (op, l, res, o) => ({ type: 'cases', t: o.t, op, lignes: l, res, cle: [op, ...l], ...o });

R('o_add', 'poses', 0, 9, 'Addition posée', L => {
  let l; const n = L > 1 && chance(.35) ? 3 : 2; do l = suite(n, () => ri(...(L > 1 && chance(.25) ? T[L - 2] : T[L]))); while ((L < 3 && somme(l) > 1000) || (L > 0 && !retenue(l[0], l[1])) || (L < 6 && somme(l) > 10000));
  l.sort((a, b) => b - a); return pose('+', l.map(String), String(somme(l)), { t: 'Calcule cette addition.', indice: 'Commence par les unités, à droite. Si tu dépasses 9, n’oublie pas la retenue.', expl: `${l.map(fmt).join(' + ')} = ${fmt(somme(l))}` });
});
R('o_sous', 'poses', 0, 9, 'Soustraction posée', L => {
  let a, b, g = 0; do { a = ri(...T[L]); b = ri(Math.max(11, Math.floor(T[L][0] / 2)), Math.max(12, a - 5)); } while (a <= b + 4 || (g++ < 400 && emprunt(a, b) !== (L > 0)));
  return pose('−', [String(a), String(b)], String(a - b), { t: 'Calcule cette soustraction.', indice: 'Commence par les unités. Si ce n’est pas possible, échange une dizaine contre dix unités.', expl: `${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}. Vérifie : ${fmt(a - b)} + ${fmt(b)} = ${fmt(a)}` });
});
R('o_euros', 'poses', 3, 6, 'Additionner et soustraire des prix', L => {
  const plus = chance(.55), a = ri(600, 9900), b = plus ? ri(120, 8000) : ri(105, a - 60), A = Math.max(a, b), B = Math.min(a, b), r = plus ? A + B : A - B;
  return pose(plus ? '+' : '−', [brut(A, 2), brut(B, 2)], brut(r, 2), { t: `Calcule ce montant en euros : ${euros(A)} ${plus ? '+' : '−'} ${euros(B)}`, indice: 'Les virgules sont l’une sous l’autre : euros sous euros, centimes sous centimes.', expl: `${euros(A)} ${plus ? '+' : '−'} ${euros(B)} = ${euros(r)}` });
});
R('o_dec', 'poses', 7, 14, 'Additionner et soustraire des décimaux', L => {
  const P = L < 9 ? 2 : 3, p = ri(1, P), q = ri(1, P), m = Math.max(p, q), plus = chance(.5); let a = ri(11, 90000 / 10 ** (3 - p)), b = ri(11, 60000 / 10 ** (3 - q)); if (a % 10 === 0) a++; if (b % 10 === 0) b++;
  let x = a * 10 ** (m - p), y = b * 10 ** (m - q), X = brut(a, p), Y = brut(b, q); if (x < y) [x, y, X, Y] = [y, x, Y, X]; const r = plus ? x + y : x - y;
  return pose(plus ? '+' : '−', [X, Y], brut(r, m), { t: 'Calcule. Les virgules sont déjà alignées.', indice: `Tu peux ajouter des zéros à la fin pour avoir autant de chiffres après la virgule.${plus ? '' : ' Attention aux échanges !'}`, expl: `${fmt(x / 10 ** m)} ${plus ? '+' : '−'} ${fmt(y / 10 ** m)} = ${fmt(r / 10 ** m)}` });
});
R('o_aligne', 'poses', 6, 12, 'Bien aligner pour poser', L => {
  const a = ri(101, 999) / 10, b = ri(101, 999) / 100, r = net(a + b), f = [net((Math.round(a * 10) + Math.round(b * 100)) / 100), net((Math.round(a * 10) + Math.round(b * 100)) / 10), net(r + 1), net(r - .9)];
  return qcm(`Combien font ${fmt(a)} + ${fmt(b)} ?`, fmt(r), f.map(fmt), { indice: 'Aligne les virgules : unités sous unités, dixièmes sous dixièmes.', expl: `${fix(a, 2)} + ${fix(b, 2)} = ${fix(r, 2)}` });
});
R('o_mul1', 'poses', 3, 8, 'Multiplication posée par un chiffre', L => {
  const b = ri(3, 9), a = ri(L < 4 ? 13 : 104, L < 4 ? 99 : L < 6 ? 999 : 4999), r = a * b;
  return pose('×', [String(a), String(b)], String(r), { t: 'Calcule cette multiplication.', indice: `Multiplie d’abord les unités par ${b}, puis les dizaines… sans oublier les retenues.`, expl: chiffres(a).map((d, i, t) => d * 10 ** (t.length - 1 - i)).filter(x => x).map(x => `${fmt(x)} × ${b} = ${fmt(x * b)}`).join('\n') + `\nEn tout : ${fmt(r)}` });
});
R('o_mul2', 'poses', 5, 11, 'Multiplication posée à deux chiffres', L => {
  const a = ri(12, L < 6 ? 99 : 640), b = ri(12, L < 6 ? 40 : 98), r = a * b, u = b % 10, d = b - u;
  return num(`Pose et calcule ${fmt(a)} × ${b}.\nL’ardoise peut t’aider !`, r, { dessin: D.posee('×', [String(a), String(b)]), indice: u ? `Calcule ${a} × ${u}, puis ${a} × ${d}, et additionne.` : `Calcule ${a} × ${d / 10}, puis multiplie par 10.`, expl: u ? `${a} × ${u} = ${fmt(a * u)}\n${a} × ${d} = ${fmt(a * d)}\n${fmt(a * u)} + ${fmt(a * d)} = ${fmt(r)}` : `${a} × ${d} = ${fmt(r)}` });
});
R('o_mul_dec', 'poses', 7, 14, 'Multiplier avec des décimaux', L => {
  const p = L < 9 ? 1 : ri(1, 2), a = ri(12, 999), A = a / 10 ** p; let b, q = 0; if (L < 9) b = ri(3, 9); else if (L < 12) b = ri(3, 40); else { q = 1; b = ri(12, 95); if (b % 10 === 0) b++; }
  const B = b / 10 ** q, r = net(A * B); return num(`Calcule ${fmt(A)} × ${fmt(B)}.`, r, { dessin: D.posee('×', [brut(a, p), brut(b, q)]), indice: `Calcule d’abord sans les virgules : ${fmt(a)} × ${b}. Puis place la virgule en vérifiant l’ordre de grandeur.`, expl: `${fmt(a)} × ${b} = ${fmt(a * b)}\nIl faut diviser par ${fmt(10 ** (p + q))} : ${fmt(r)}` });
});
R('o_virgule', 'poses', 10, 14, 'Placer la virgule dans un produit', L => {
  const a = ri(12, 98), b = ri(12, 98), P = a * b, p = ri(1, 2), q = ri(0, L < 12 ? 0 : 1), A = a / 10 ** p, B = b / 10 ** q, r = net(A * B);
  return qcm(`On sait que ${a} × ${b} = ${fmt(P)}.\nCombien font ${fmt(A)} × ${fmt(B)} ?`, fmt(r), [r * 10, r / 10, r * 100, r / 100].map(fmt), { indice: `Pense à l’ordre de grandeur : ${fmt(Math.round(A) || 1)} × ${fmt(Math.round(B))}.`, expl: `${fmt(A)} × ${fmt(B)} = ${fmt(P)} ÷ ${fmt(10 ** (p + q))} = ${fmt(r)}` });
});
R('o_div', 'poses', 6, 14, 'Division euclidienne (quotient et reste)', L => {
  const d = L < 12 ? ri(3, 9) : ri(11, L < 13 ? 25 : 60), q = ri(L < 7 ? 6 : 12, L < 7 ? 30 : L < 9 ? 120 : L < 12 ? 480 : 90), r = ri(0, d - 1), n = d * q + r;
  return nums(`Divise ${fmt(n)} par ${d}.`, [{ rep: q, av: 'quotient' }, { rep: r, av: 'reste' }], { indice: `Cherche combien de fois ${d} rentre dans ${fmt(n)}. Le reste doit être plus petit que ${d}.`, expl: `${fmt(n)} = (${d} × ${fmt(q)}) + ${r}` });
});
R('o_div_dec', 'poses', 9, 14, 'Division décimale', L => {
  let d, r, n; do { d = pick(L < 11 ? [2, 4, 5] : [2, 3, 4, 5, 6, 8, 9]); r = ri(11, L < 11 ? 199 : 999) / (L < 11 ? 10 : pick([10, 100])); n = net(r * d); } while ((L < 10 && !Number.isInteger(n)) || String(n).length > 6 || Number.isInteger(r));
  return num(`${fmt(n)} ÷ ${d} = □`, r, { indice: 'Partage d’abord les unités. Quand il reste des unités, échange-les contre des dixièmes et pose la virgule.', expl: `${fmt(n)} ÷ ${d} = ${fmt(r)}\nVérifie : ${fmt(r)} × ${d} = ${fmt(n)}` });
});
R('o_trou', 'poses', 0, 11, 'Retrouver un chiffre effacé', L => {
  const plus = chance(.6) || L < 1; let a, b; do { a = ri(...T[Math.min(L, 7)]); b = ri(...T[Math.min(L, 7)]); if (a < b) [a, b] = [b, a]; } while (a - b < 11 || a % 10 === 0); const r = plus ? a + b : a - b, l = [String(a), String(b), String(r)], k = ri(0, 2), i = ri(0, l[k].length - 1), ch = l[k][i];
  l[k] = l[k].slice(0, i) + '□' + l[k].slice(i + 1); return num('Une vague a effacé un chiffre ! Lequel ?', +ch, { dessin: D.posee(plus ? '+' : '−', [l[0], l[1]], l[2]), cle: [plus, ...l], indice: 'Refais l’opération colonne par colonne, sans oublier les retenues.', expl: `${fmt(a)} ${plus ? '+' : '−'} ${fmt(b)} = ${fmt(r)}` });
});
R('o_controle', 'poses', 0, 11, 'Repérer le bon résultat sans poser', L => {
  const plus = chance(.6), M = T[Math.min(L, 8)]; let a, b; do { a = ri(...M); b = ri(...M); if (a < b) [a, b] = [b, a]; } while (a - b < 25); const r = plus ? a + b : a - b;
  const oubli = plus ? (() => { let t = 0, m = 1, x = a, y = b; while (x || y) { t += ((x % 10 + y % 10) % 10) * m; m *= 10; x = Math.floor(x / 10); y = Math.floor(y / 10); } return t; })() : (() => { let t = 0, m = 1, x = a, y = b; while (x) { t += Math.abs(x % 10 - y % 10) * m; m *= 10; x = Math.floor(x / 10); y = Math.floor(y / 10); } return t; })();
  return qcm(`Quel est le résultat de ${fmt(a)} ${plus ? '+' : '−'} ${fmt(b)} ?`, fmt(r), [oubli, r + 10, r - 10, r + 1, r + 100, r - 1].filter(x => x > 0).map(fmt), { indice: 'Vérifie le chiffre des unités, puis l’ordre de grandeur.', expl: `${fmt(a)} ${plus ? '+' : '−'} ${fmt(b)} = ${fmt(r)}` });
});
R('o_vocab', 'poses', 3, 9, 'Somme, différence, produit, quotient', L => {
  const b = ri(3, 9), q = ri(4, 12), a = b * q, x = ri(20, 400), y = ri(12, x - 5);
  const m = pick([['Quelle est la somme de', x, y, x + y, '+', 'La somme est le résultat d’une addition.'], ['Quelle est la différence entre', x, y, x - y, '−', 'La différence est le résultat d’une soustraction.'], ['Quel est le produit de', b, q, a, '×', 'Le produit est le résultat d’une multiplication.'], ...(L > 4 ? [['Quel est le quotient de', a, b, q, '÷', 'Le quotient est le résultat d’une division.']] : [])]);
  return num(`${m[0]} ${m[1]} ${m[4] === '÷' ? 'par' : 'et' + (m[4] === '−' ? '' : ' de')} ${m[2]} ?`, m[3], { indice: m[5], expl: `${m[1]} ${m[4]} ${m[2]} = ${m[3]}` });
});
R('o_inverse', 'poses', 3, 10, 'La division, inverse de la multiplication', L => {
  const a = ri(3, 9), b = ri(11, L < 6 ? 30 : 99), P = a * b; return chance(.5) ? num(`On sait que ${a} × ${b} = ${P}.\nCombien font ${P} ÷ ${a} ?`, b, { indice: 'La division « défait » la multiplication.', expl: `${P} ÷ ${a} = ${b} et ${P} ÷ ${b} = ${a}` }) : num(`On sait que ${a} × ${b} = ${P}.\nCombien font ${P} ÷ ${b} ?`, a, { indice: 'La division « défait » la multiplication.', expl: `${P} ÷ ${b} = ${a} et ${P} ÷ ${a} = ${b}` });
});
R('o_repete', 'poses', 0, 3, 'Le sens de la multiplication', L => {
  const n = ri(3, L ? 9 : 6), k = L ? pick([2, 3, 4, 5, 6, 10, 20, 25, 50]) : pick([2, 3, 5, 10, 20]), add = suite(n, () => k).join(' + '); if (chance(.5)) return qcm(`Quelle multiplication remplace\n${add} ?`, `${n} × ${k}`, [`${n} + ${k}`, `${n + 1} × ${k}`, `${k} × ${k}`, `${n} × ${k + 1}`], { indice: `Combien de fois vois-tu ${k} ?`, expl: `${k} est ajouté ${n} fois : c’est ${n} × ${k} = ${n * k}` });
  const l = ri(2, L ? 6 : 4), h = ri(3, L ? 9 : 6); return num('Combien y a-t-il de carreaux rouges ?', l * h, { dessin: D.quadrillage(suite(l * h), h, l, { t: Math.min(30, 300 / h) }), cle: [l, h], indice: `Il y a ${l} rangées de ${h} carreaux.`, expl: `${l} × ${h} = ${l * h}` });
});
R('o_partage', 'poses', 1, 5, 'Partager et grouper', L => {
  const d = pick(L < 3 ? [2, 3, 4, 5, 10] : [3, 4, 5, 6, 7, 8, 9]), q = ri(3, 10), r = L > 1 ? ri(1, d - 1) : 0, n = d * q + r;
  if (!r) return num(`On range ${n} coquillages en ${d} tas égaux. Combien de coquillages dans chaque tas ?`, q, { indice: `Cherche ${d} × … = ${n}`, expl: `${d} × ${q} = ${n}` });
  return nums(`Avec ${n} coquillages, on fait des colliers de ${d} coquillages. Combien de colliers complets ? Combien de coquillages restent ?`, [{ rep: q, av: 'colliers' }, { rep: r, av: 'il reste' }], { indice: `Récite la table de ${d} sans dépasser ${n}.`, expl: `${n} = ${d} × ${q} + ${r}` });
});
R('o_ordre_grandeur', 'poses', 6, 14, 'Nombre de chiffres du quotient', L => {
  const d = ri(3, 9), q = pick([ri(12, 98), ri(105, 980), ri(3, 9)]), n = d * q + ri(0, d - 1), k = String(q).length; return fixe(`Sans la poser : combien de chiffres aura le quotient de ${fmt(n)} ÷ ${d} ?`, ['1 chiffre', '2 chiffres', '3 chiffres', '4 chiffres'], k - 1, { indice: `Encadre : ${d} × 10 = ${d * 10}, ${d} × 100 = ${d * 100}, ${d} × 1 000 = ${fmt(d * 1000)}.`, expl: `Le quotient entier est ${q} : il a ${k} chiffre${k > 1 ? 's' : ''}.` });
});
