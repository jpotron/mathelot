// Phare Éclair : tables, faits numériques et procédures de calcul mental.
import { ri, pick, chance, melange, prendre, suite, uniques, fmt, net, diviseurs } from './outils.js';
import { R, c, s, qcm, fixe, num, multi, paires, pres } from './base.js';

const trou = (a, op, b, r, k, o) => num(`${k === 0 ? '□' : fmt(a)} ${op} ${k === 1 ? '□' : fmt(b)} = ${k === 2 ? '□' : fmt(r)}`, [a, b, r][k], o);

R('c_add', 'calcul', 0, 4, 'Tables d’addition', L => {
  const a = ri(2, L ? 10 : 9), b = ri(3, 10), r = a + b, v = ri(0, L ? 4 : 2);
  if (v === 3) return num(`${r} − ${a} = □`, b, { indice: `Pense à l’addition : ${a} + … = ${r}`, expl: `${r} − ${a} = ${b} car ${a} + ${b} = ${r}` });
  if (v === 4) return num(`${r} = ${a} + □`, b, { indice: `Combien faut-il ajouter à ${a} pour aller à ${r} ?`, expl: `${a} + ${b} = ${r}` });
  return trou(a, '+', b, r, v === 0 ? 2 : v, { indice: a + b > 10 ? `Passe par 10 : ${Math.max(a, b)} + ${10 - Math.max(a, b)} = 10, puis ajoute le reste.` : 'Compte à partir du plus grand.', expl: `${a} + ${b} = ${r}` });
});
R('c_mul', 'calcul', 0, 11, 'Tables de multiplication', L => {
  const T = L === 0 ? [2, 5, 10] : L === 1 ? [2, 3, 4, 5, 10] : L === 2 ? [2, 3, 4, 5, 6, 10] : [3, 4, 6, 7, 8, 9], a = pick(T), b = ri(2, 10), r = a * b, v = ri(0, L < 1 ? 2 : L < 3 ? 4 : 7);
  const o = { indice: b > 5 ? `Tu sais que 5 × ${a} = ${5 * a}. Ajoute encore ${b - 5} fois ${a}.` : `C’est ${b} fois ${a} : ${suite(b, () => a).join(' + ')}`, expl: `${a} × ${b} = ${r}` };
  if (v < 2) return chance(.5) ? trou(a, '×', b, r, 2, o) : trou(b, '×', a, r, 2, o);
  if (v < 5) return v === 2 ? trou(a, '×', b, r, 1, { ...o, indice: `Récite la table de ${a} jusqu’à ${r}.` }) : v === 3 ? trou(b, '×', a, r, 0, { ...o, indice: `Récite la table de ${a} jusqu’à ${r}.` }) : num(`Combien de fois ${a} dans ${r} ?`, b, { ...o, indice: `Récite la table de ${a} jusqu’à ${r}.` });
  if (v === 5) return num(`${r} ÷ ${a} = □`, b, { indice: `Cherche ${a} × … = ${r}`, expl: `${r} ÷ ${a} = ${b} car ${a} × ${b} = ${r}` });
  if (v === 6) return num(`Quel est le produit de ${a} et de ${b} ?`, r, { ...o, indice: 'Le produit est le résultat d’une multiplication.' });
  const k = ri(1, a - 1); return num(`${a} × ${b} + ${k} = □`, r + k, { indice: `Commence par ${a} × ${b}.`, expl: `${a} × ${b} = ${r}, puis ${r} + ${k} = ${r + k}` });
});
R('c_double', 'calcul', 0, 11, 'Doubles et moitiés', L => {
  const T = [suite(14, i => i + 2).concat(20, 30, 40, 50), suite(12, i => i + 4).concat(25, 35, 45, 50, 100, 150), [15, 25, 35, 45, 35, 100, 150, 200, 250, 300, 500], suite(20, i => i + 5).concat(25, 35, 45, 60, 75, 150, 250), [26, 34, 43, 60, 75, 85, 150, 250, 350, 400, 600], [37, 48, 75, 125, 175, 250, 320, 450, 600]][Math.min(L, 5)];
  if (L > 5) { const x = L < 9 ? ri(26, 499) : ri(11, 99) / 10; return chance(.5) ? num(`Quel est le double de ${fmt(x)} ?`, 2 * x, { indice: 'Double chaque morceau, puis additionne.', expl: `2 × ${fmt(x)} = ${fmt(2 * x)}` }) : num(`Quelle est la moitié de ${fmt(net(2 * x))} ?`, x, { indice: 'Coupe le nombre en morceaux faciles à partager en deux.', expl: `${fmt(x)} + ${fmt(x)} = ${fmt(2 * x)}` }); }
  const n = chance(.35) && L ? (L < 3 ? ri(8, 24) * 10 : ri(16, 95)) : pick(T), v = ri(0, 3);
  if (L >= 1 && v === 3) return num(`2 × □ = ${fmt(2 * n)}`, n, { indice: `Cherche la moitié de ${fmt(2 * n)}.`, expl: `2 × ${fmt(n)} = ${fmt(2 * n)}` });
  return v % 2 ? num(`Quelle est la moitié de ${fmt(2 * n)} ?`, n, { indice: 'Partage en deux parts égales : d’abord les dizaines, puis les unités.', expl: `${fmt(n)} + ${fmt(n)} = ${fmt(2 * n)}` }) : num(`Quel est le double de ${fmt(n)} ?`, 2 * n, { indice: `C’est ${fmt(n)} + ${fmt(n)}.`, expl: `2 × ${fmt(n)} = ${fmt(2 * n)}` });
});
R('c_moitie_impair', 'calcul', 9, 14, 'Moitié d’un nombre impair', L => { const n = 2 * ri(0, L < 12 ? 7 : 40) + (L < 12 ? 1 : 11); return num(`Quelle est la moitié de ${n} ?`, n / 2, { indice: `La moitié de ${n - 1} est ${(n - 1) / 2}. La moitié de 1 est 0,5.`, expl: `${fmt(n / 2)} + ${fmt(n / 2)} = ${n}` }); });
R('c_dizaines', 'calcul', 0, 6, 'Ajouter ou soustraire des dizaines, des centaines', L => {
  const M = [199, 500, 950, 2500, 6000, 9500, 9500][L], p = pick(L === 0 ? [10] : L < 3 ? [10, 10, 100] : [10, 100, 1000]), k = ri(1, 9) * p, a = ri(p * 2 + 11, Math.max(M - k, p * 2 + 40)), plus = chance(.55) || a <= k + 5;
  return num(`${fmt(a)} ${plus ? '+' : '−'} ${fmt(k)} = □`, plus ? a + k : a - k, { indice: `${fmt(k)}, c’est ${k / p} ${{ 10: 'dizaine', 100: 'centaine', 1000: 'millier' }[p]}${k / p > 1 ? 's' : ''}. Les autres chiffres ne changent pas, sauf s’il y a un échange.`, expl: `${fmt(a)} ${plus ? '+' : '−'} ${fmt(k)} = ${fmt(plus ? a + k : a - k)}` });
});
R('c_x10', 'calcul', 1, 14, 'Multiplier et diviser par 10, 100, 1 000', L => {
  const cl = c(L), p = pick(cl === 0 ? [10] : cl === 1 ? [10, 100] : cl === 2 ? [10, 10, 100, 1000] : [10, 100, 1000]);
  if (cl < 2 || (cl === 2 && chance(.4))) { const n = cl === 0 ? ri(4, 99) : cl === 1 ? ri(4, 9999 / p) : ri(12, 999); if (cl > 0 && chance(.3)) return num(`□ × ${fmt(p)} = ${fmt(n * p)}`, n, { indice: `Chaque chiffre était ${fmt(p)} fois plus petit.`, expl: `${fmt(n)} × ${fmt(p)} = ${fmt(n * p)}` }); return num(`${fmt(n)} × ${fmt(p)} = □`, n * p, { indice: `Chaque chiffre prend une valeur ${fmt(p)} fois plus grande : les unités deviennent des ${{ 10: 'dizaines', 100: 'centaines', 1000: 'milliers' }[p]}.`, expl: `${fmt(n)} × ${fmt(p)} = ${fmt(n * p)}` }); }
  const q = cl === 2 ? 10 : p, div = chance(.5), max = cl === 2 ? 2 : 3, dec = div ? max - (String(q).length - 1) : ri(1, max), x = net(ri(11, 9999) / 10 ** dec), r = net(div ? x / q : x * q);
  return num(`${fmt(x)} ${div ? '÷' : '×'} ${fmt(q)} = □`, r, { indice: `${div ? 'Diviser' : 'Multiplier'} par ${fmt(q)} : chaque chiffre devient ${fmt(q)} fois plus ${div ? 'petit' : 'grand'}. On le glisse de ${String(q).length - 1} rang${q > 10 ? 's' : ''} vers la ${div ? 'droite' : 'gauche'}.`, expl: `${fmt(x)} ${div ? '÷' : '×'} ${fmt(q)} = ${fmt(r)}` });
});
R('c_x01', 'calcul', 12, 14, 'Multiplier par 0,1 ; 0,01 ; 0,001', L => { const q = pick(L === 12 ? [10] : [10, 100, 1000]), x = chance(.5) ? ri(3, 980) : ri(11, 980) / 10, r = net(x / q); return num(`${fmt(x)} × ${fmt(1 / q)} = □`, r, { indice: `Multiplier par ${fmt(1 / q)}, c’est diviser par ${fmt(q)}.`, expl: `${fmt(x)} × ${fmt(1 / q)} = ${fmt(x)} ÷ ${fmt(q)} = ${fmt(r)}` }); });
R('c_presque', 'calcul', 0, 11, 'Ajouter ou soustraire 9, 19, 29…', L => {
  const k = L < 3 ? pick([9, 9, 19, 29].slice(0, L + 2)) : L < 9 ? pick([8, 9, 18, 19, 28, 29, 38, 39]) : ri(4, 9) * 10 + pick([8, 9]), d = Math.ceil(k / 10) * 10, a = ri(k + 13, [90, 300, 900, 2000, 5000, 9000, 9000, 9000, 9000][L] || 990), plus = L < 1 || chance(.55), z = d - k;
  return num(`${fmt(a)} ${plus ? '+' : '−'} ${k} = □`, plus ? a + k : a - k, { indice: `${k}, c’est ${d} − ${z}. ${plus ? `Ajoute ${d}, puis enlève ${z}.` : `Enlève ${d}, puis rajoute ${z}.`}`, expl: plus ? `${fmt(a)} + ${d} = ${fmt(a + d)}, puis ${fmt(a + d)} − ${z} = ${fmt(a + k)}` : `${fmt(a)} − ${d} = ${fmt(a - d)}, puis ${fmt(a - d)} + ${z} = ${fmt(a - k)}` });
});
R('c_sous_petit', 'calcul', 0, 4, 'Soustraire un petit nombre', L => {
  const b = ri(2, 8), a = ri(21, [99, 400, 999, 2000, 5000][L]), z = a % 10; return num(`${fmt(a)} − ${b} = □`, a - b, { indice: z >= b ? 'Enlève directement aux unités.' : `Descends d’abord à ${fmt(a - z)}, puis enlève encore ${b - z}.`, expl: z >= b || !z ? `${fmt(a)} − ${b} = ${fmt(a - b)}` : `${fmt(a)} − ${z} = ${fmt(a - z)}, puis ${fmt(a - z)} − ${b - z} = ${fmt(a - b)}` });
});
R('c_complement', 'calcul', 0, 8, 'Trouver le complément', L => {
  const T = pick([[20, 50, 100], [100, 100, 200], [100, 500, 1000], [100, 1000], [1000, 1000, 2000], [1000, 5000, 10000], [1000, 10000], [1, 10], [1, 10, 100]][L]);
  if (L > 6) { const p = T === 100 ? 10 : pick([10, 100]), a = ri(1, T * p - 1) / p; return num(`${fmt(a)} + □ = ${T}`, T - a, { indice: 'Complète d’abord les centièmes ou les dixièmes pour arriver à un nombre entier.', expl: `${fmt(a)} + ${fmt(T - a)} = ${T}` }); }
  const a = L < 3 ? (T >= 500 ? ri(2, T / 10 - 2) * 10 : ri(3, T - 3)) : T >= 1000 ? (chance(.5) ? ri(12, T / 10 - 5) * 10 : ri(T / 10, T - 11)) : ri(11, T - 11);
  return num(`${fmt(a)} + □ = ${fmt(T)}`, T - a, { indice: 'Avance par étapes : jusqu’à la dizaine suivante, puis jusqu’au bout.', expl: `${fmt(a)} + ${fmt(T - a)} = ${fmt(T)}` });
});
R('c_x4x8', 'calcul', 3, 9, 'Multiplier par 4, par 8, par 5', L => {
  const k = pick(L < 6 ? [4, 4, 8] : [4, 8, 5, 5]), n = ri(12, L < 5 ? 45 : L < 8 ? 99 : 240), r = n * k;
  return num(`${n} × ${k} = □`, r, { indice: k === 5 ? 'Multiplie par 10, puis prends la moitié.' : k === 4 ? 'Double, puis double encore.' : 'Double trois fois de suite.', expl: k === 5 ? `${n} × 10 = ${fmt(n * 10)}, la moitié : ${fmt(r)}` : k === 4 ? `${n} → ${2 * n} → ${fmt(r)}` : `${n} → ${2 * n} → ${4 * n} → ${fmt(r)}` });
});
R('c_div48', 'calcul', 9, 12, 'Diviser par 4, par 8', L => { const k = pick([4, 4, 8]), q = ri(12, k === 4 ? 150 : 60), n = q * k; return num(`${fmt(n)} ÷ ${k} = □`, q, { indice: k === 4 ? 'Prends la moitié, puis encore la moitié.' : 'Prends la moitié trois fois de suite.', expl: k === 4 ? `${fmt(n)} → ${fmt(n / 2)} → ${q}` : `${fmt(n)} → ${fmt(n / 2)} → ${fmt(n / 4)} → ${q}` }); });
R('c_x5_50', 'calcul', 10, 14, 'Multiplier un décimal par 5, par 50', L => { const k = pick([5, 5, 50]), x = 2 * ri(6, 90) / 10 + (chance(.5) ? 0 : 0.1), r = net(x * k); return num(`${fmt(x)} × ${k} = □`, r, { indice: `Multiplie par ${k * 2}, puis prends la moitié.`, expl: `${fmt(x)} × ${k * 2} = ${fmt(x * k * 2)}, la moitié : ${fmt(r)}` }); });
R('c_zeros', 'calcul', 2, 12, 'Multiplier des dizaines, des centaines', L => {
  const a = ri(2, 9), b = ri(2, 9), p = L < 6 ? 10 : pick([10, 100]), q = L < 9 ? 1 : pick([10, 100, 1000]), A = a * q, B = b * p, [x, y] = chance(.5) ? [A, B] : [B, A];
  return num(`${fmt(x)} × ${fmt(y)} = □`, A * B, { indice: `Calcule d’abord ${a} × ${b}, puis occupe-toi des zéros.`, expl: `${a} × ${b} = ${a * b}, puis × ${fmt(p * q)} : ${fmt(A * B)}` });
});
R('c_distrib', 'calcul', 2, 11, 'Décomposer pour multiplier', L => {
  if (L > 5 && chance(.5)) { const k = ri(3, 12), z = pick([11, 12, 9, 99, 101, 102, 98]), b = z > 50 ? 100 : 10, d = z - b, r = k * z; return num(`${k} × ${z} = □`, r, { indice: `${z} = ${b} ${d > 0 ? '+' : '−'} ${Math.abs(d)}. Calcule ${k} × ${b}, puis ${k} × ${Math.abs(d)}.`, expl: `${k * b} ${d > 0 ? '+' : '−'} ${k * Math.abs(d)} = ${fmt(r)}` }); }
  const a = L < 3 ? ri(11, 19) : ri(21, 99), b = ri(3, 9), D = Math.floor(a / 10) * 10, u = a % 10, r = a * b;
  return num(chance(.5) ? `${a} × ${b} = □` : `${b} × ${a} = □`, r, { indice: `${a} = ${D} + ${u}. Calcule ${b} × ${D}, puis ${b} × ${u}.`, expl: `${b} × ${D} = ${b * D}\n${b} × ${u} = ${b * u}\n${b * D} + ${b * u} = ${r}` });
});
R('c_factorise', 'calcul', 8, 14, 'Regrouper pour calculer plus vite', L => { const k = ri(3, 9), t = pick([10, 100, 20]), a = ri(2, t - 2), x = L > 11 && chance(.5) ? k + .5 : k; return num(`${fmt(x)} × ${a} + ${fmt(x)} × ${t - a} = □`, x * t, { indice: `Il y a ${fmt(x)} partout : ${a} fois puis ${t - a} fois, cela fait ${t} fois.`, expl: `${fmt(x)} × (${a} + ${t - a}) = ${fmt(x)} × ${t} = ${fmt(x * t)}` }); });
R('c_decimaux', 'calcul', 6, 14, 'Ajouter ou soustraire des décimaux de tête', L => {
  if (L < 9) { const p = pick([10, 100]), k = ri(1, 9), b = ri(20, 800) / p, plus = chance(.5), i = Math.round(b * p), u = i % 10; const kk = plus ? borne(k, 1, 9 - u) : borne(k, 1, u); if (kk < 1) return num(`${fmt(b)} + ${k} = □`, b + k, { indice: 'Ajoute les unités avec les unités.', expl: `${fmt(b)} + ${k} = ${fmt(b + k)}` }); return num(`${fmt(b)} ${plus ? '+' : '−'} ${fmt(kk / p)} = □`, plus ? b + kk / p : b - kk / p, { indice: `Ce sont des ${p === 10 ? 'dixièmes' : 'centièmes'} : ${u} ${plus ? '+' : '−'} ${kk}.`, expl: `${fmt(b)} ${plus ? '+' : '−'} ${fmt(kk / p)} = ${fmt(plus ? b + kk / p : b - kk / p)}` }); }
  const a = ri(11, 99) / 10, b = ri(11, 99) / 10, sous = L > 11 && chance(.45), [x, y] = sous ? [Math.max(a, b), Math.min(a, b)] : [a, b], r = net(sous ? x - y : x + y);
  return num(`${fmt(x)} ${sous ? '−' : '+'} ${fmt(y)} = □`, r, { indice: 'Calcule les unités, puis les dixièmes. 10 dixièmes font 1 unité.', expl: `${fmt(x)} ${sous ? '−' : '+'} ${fmt(y)} = ${fmt(r)}` });
});
const borne = (x, a, b) => Math.max(b < a ? 0 : a, Math.min(b, x));
R('c_estime', 'calcul', 3, 14, 'Estimer un ordre de grandeur', L => {
  const k = L < 6 ? 2 : 3, op = pick(L < 6 ? ['+', '−'] : ['+', '−', '×']); let a, b, A, B;
  if (op === '×') { A = ri(2, 9) * 10 ** (L < 9 ? 1 : 2); B = ri(2, 9) * (L < 9 ? 1 : 10); a = A + ri(-3, 3) * (A > 99 ? 3 : 1) || A + 1; b = B < 10 ? B : B + pick([-1, 1, 2]); } else { const u = 10 ** (k - (L < 5 ? 1 : 0)) * (L < 6 ? 10 : 1); A = ri(4, 9) * u; B = ri(1, 3) * u; const e = u / 20; a = A + pick([-1, 1]) * ri(1, Math.max(1, e)); b = B + pick([-1, 1]) * ri(1, Math.max(1, e)); }
  if (L > 11 && op !== '×') { a = net(a + ri(1, 9) / 10); b = net(b + ri(1, 9) / 10); }
  const f = op === '+' ? A + B : op === '−' ? A - B : A * B; return qcm(`Sans poser l’opération, quel résultat est le plus proche de ${fmt(a)} ${op} ${fmt(b)} ?`, fmt(f), op === '×' ? [f * 10, f / 10, f * 2].map(fmt) : [f * 10, f / 2, f * 2, f + 3 * B].map(fmt), { indice: 'Remplace chaque nombre par un nombre rond tout proche.', expl: `${fmt(a)} est proche de ${fmt(A)} et ${fmt(b)} est ${b === B ? 'déjà simple' : 'proche de ' + fmt(B)} : ${fmt(A)} ${op} ${fmt(B)} = ${fmt(f)}` });
});
R('c_parentheses', 'calcul', 6, 14, 'Calculs avec parenthèses', L => {
  const a = ri(2, 9), b = ri(2, 9), k = ri(2, 9), d = ri(1, 9);
  const m = L < 9 ? pick([[`(${a} + ${b}) × ${k}`, (a + b) * k, `${a + b} × ${k}`], [`${k} × (${a + b} − ${b})`, k * a, `${k} × ${a}`], [`${a * 10 + b} − (${a} + ${b})`, a * 9, `${a * 10 + b} − ${a + b}`], [`(${a * k} ÷ ${k}) + ${b}`, a + b, `${a} + ${b}`]])
    : pick([[`(${a} + ${b}) × (${k + d} − ${d})`, (a + b) * k, `${a + b} × ${k}`], [`(${a} × ${k}) + (${b} × ${d})`, a * k + b * d, `${a * k} + ${b * d}`], [`100 − (${a} + ${b}) × ${Math.min(k, 5)}`, 100 - (a + b) * Math.min(k, 5), `100 − ${(a + b) * Math.min(k, 5)}`], [`(${a * k} ÷ ${a}) × (${b} + ${d})`, k * (b + d), `${k} × ${b + d}`], [`(${fmt(a + .5)} + ${fmt(b + .5)}) × ${k}`, (a + b + 1) * k, `${a + b + 1} × ${k}`]]);
  return num(`${m[0]} = □`, m[1], { indice: 'On calcule toujours d’abord ce qui est entre parenthèses.', expl: `${m[0]} = ${m[2]} = ${fmt(m[1])}` });
});
R('c_cible', 'calcul', 0, 14, 'Deux nombres pour une cible', L => {
  const mul = L > 1 && chance(.5), e = new Set(), p = L < 9 ? 1 : pick([1, 10]); let a, b, v;
  if (mul) { a = ri(2, 10); b = ri(3, 10); if (L > 8) b *= pick([1, 10]); v = a * b; } else { v = pick([[10, 20, 15], [50, 100, 20], [100, 100, 200], [100, 1000, 500], [1000, 500], [1000, 2000], [1000, 10000], [10, 100], [10, 1], [10, 100], [1, 10], [1, 10, 100], [1, 10], [1, 10], [1, 10]][L]); const D = L < 7 ? (v >= 1000 ? 10 : 1) : 0; if (D) { a = ri(1, v / D / 2 - (v > 20 ? 1 : 0)) * D; } else a = ri(1, v * 10 * (L > 9 ? 10 : 1) / 2 - 1) / (10 * (L > 9 ? 10 : 1)); b = net(v - a); if (a === b) { a = net(a / 2); b = net(v - a); } }
  e.add(a); e.add(b); let g = 0; const ok = x => [...e].every(y => net(mul ? x * y : x + y) !== v) && !e.has(x);
  while (e.size < 6 && g++ < 300) { const x = mul ? ri(2, L > 8 ? 60 : 12) : net(a + pick([-1, 1]) * ri(1, 9) * (v >= 1000 ? 10 : L < 7 ? 1 : .1 * (L > 9 ? .5 : 1)) + (chance(.5) ? b - a : 0)); if (x > 0 && x < v * 1.2 && ok(x)) e.add(x); }
  if (e.size < 4 || a === b) return R_.chaine(L);
  return multi(`Touche les deux nombres dont ${mul ? 'le produit' : 'la somme'} est ${fmt(v)}.`, [...e].map(x => ({ x: fmt(x), v: x, ok: false })), { cible: { op: mul ? '×' : '+', v }, indice: mul ? `Cherche dans les tables : quel nombre fois quel nombre fait ${fmt(v)} ?` : 'Regarde d’abord le dernier chiffre de chaque nombre.', expl: `${fmt(a)} ${mul ? '×' : '+'} ${fmt(b)} = ${fmt(v)}` });
});
R('c_intrus', 'calcul', 1, 11, 'Reconnaitre des calculs égaux', L => {
  const n = L < 3 ? pick([12, 16, 18, 20, 24, 30, 36, 40]) : pick([24, 36, 40, 48, 60, 72, 100, 120]), d = diviseurs(n).filter(x => x > 1 && x < n), bons = new Set(), k = ri(3, 12);
  const f = [() => { const a = pick(d); return `${a} × ${n / a}`; }, () => { const a = ri(3, n - 3); return `${n - a} + ${a}`; }, () => { const a = ri(3, 40); return `${n + a} − ${a}`; }, ...(L > 4 ? [() => { const a = ri(2, 5); return `${n * a} ÷ ${a}`; }] : [])]; while (bons.size < 3) bons.add(pick(f)());
  const e = pick([-1, 1, 2, -2, 10]), a = pick(d), faux = pick([`${n - k + e} + ${k}`, `${n + k + e} − ${k}`, ...(n % (a + 1) ? [`${a + 1} × ${n / a}`] : [])]);
  return qcm(`Trois de ces calculs font ${n}. Lequel est l’intrus ?`, faux, [...bons], { indice: 'Calcule chaque étiquette.', expl: `${faux} ne fait pas ${n}.` });
});
const R_ = {};
R('c_chaine', 'calcul', 0, 11, 'Enchainer des calculs', R_.chaine = L => {
  let x = L < 1 ? ri(2, 9) : ri(3, L < 3 ? 12 : 20), t = `Pars de ${x}`, e = [String(x)]; const n = L < 2 ? 2 : 3;
  for (let i = 0; i < n; i++) { const o = pick([['ajoute', '+'], ['enleve', '−'], ['mul', '×'], ['double', '×']]); let y, m; if (o[0] === 'ajoute') { const k = ri(3, 10 + L * 3); y = x + k; m = `ajoute ${k}`; } else if (o[0] === 'enleve' && x > 6) { const k = ri(2, Math.min(x - 2, 9 + L * 2)); y = x - k; m = `enlève ${k}`; } else if (o[0] === 'mul' && x <= 12) { const k = L < 3 ? pick([2, 5, 10]) : ri(3, 10); y = x * k; m = `multiplie par ${k}`; } else if (x <= 60) { y = x * 2; m = 'prends le double'; } else { y = x + 9; m = 'ajoute 9'; } x = y; t += i === n - 1 ? `, puis ${m}.` : `, ${m}`; e.push(fmt(x)); }
  return num(`${t}\nOù arrives-tu ?`, x, { indice: 'Fais une seule étape à la fois et garde le résultat en tête.', expl: e.join(' → ') });
});
R('c_paires', 'calcul', 0, 11, 'Associer calculs et résultats', L => {
  const e = new Map(); let g = 0; while (e.size < 4 && g++ < 200) { const mul = L > 0 && chance(.6), a = mul ? (L < 3 ? pick([2, 3, 4, 5, 10]) : ri(3, 9)) : ri(5, 12 + L * 8), b = mul ? ri(2, 10) : ri(4, 9 + L * 4), r = mul ? a * b : a + b; if (!e.has(r)) e.set(r, mul ? `${a} × ${b}` : chance(.6) ? `${a} + ${b}` : `${r + b} − ${b}`); }
  return paires('Associe chaque calcul à son résultat.', [...e].map(([r, t]) => [t, fmt(r)]), { expl: [...e].map(([r, t]) => `${t} = ${fmt(r)}`).join('\n') });
});
R('c_vrai', 'calcul', 0, 11, 'Vérifier une égalité', L => {
  const mul = L > 0 && chance(.6), a = mul ? ri(3, 10) : ri(8, 30 + L * 30), b = mul ? ri(3, L < 3 ? 6 : 10) : ri(5, 20 + L * 12), r = mul ? a * b : a + b, ok = chance(.5), x = ok ? r : pick(mul ? [r + a, r - a, r + 1] : [r + 10, r - 10, r + 1, r - 1]).valueOf();
  return fixe(`Vrai ou faux ?\n${a} ${mul ? '×' : '+'} ${b} = ${fmt(x)}`, ['Vrai', 'Faux'], ok ? 0 : 1, { indice: mul ? 'Récite la table.' : 'Vérifie d’abord le chiffre des unités, puis les dizaines.', expl: `${a} ${mul ? '×' : '+'} ${b} = ${fmt(r)}` });
});
