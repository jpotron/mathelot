// Îlots du Partage : fractions d'un tout, égalités, comparaisons, opérations, fraction d'une quantité, quotient.
import { ri, pick, chance, melange, prendre, suite, uniques, fmt, F, fractionMots, nomFraction, lettres, pgcd, enfants, maj, html, net, borne, pl } from './outils.js';
import { R, c, s, qcm, fixe, num, nums, frac, ordre, multi, paires } from './base.js';
import * as D from './dessins.js';

const DEN = L => L < 3 ? [2, 3, 4, 5, 6, 8, 10] : L < 6 ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 12] : L < 9 ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20] : [3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 24, 30];
const vrac = (n, a) => prendre(suite(n), a);
const formes = n => ['disque', 'bande', ...(n % 2 === 0 || n % 3 === 0 && n > 3 ? ['grille'] : [])];
const dit = (a, b) => `${F(a, b)} se lit « ${fractionMots(a, b)} »`;

R('f_lire', 'fractions', 0, 5, 'Lire une fraction représentée', L => {
  const n = pick(DEN(L)), a = L === 0 ? (chance(.6) ? 1 : ri(1, n - 1)) : ri(1, n - 1), f = pick(formes(n)), p = L > 1 && chance(.6) ? vrac(n, a) : a;
  return frac('Quelle fraction de la figure est coloriée ?', a, n, { dessin: D.parts(f, n, p), cle: [f, a, n, String(p)], indice: 'En bas : le nombre total de parts égales. En haut : le nombre de parts coloriées.', expl: `La figure est partagée en ${n} parts égales et ${a} ${a > 1 ? 'sont coloriées' : 'est coloriée'} : ${F(a, n)}.` });
});
R('f_choix', 'fractions', 0, 6, 'Reconnaitre une fraction', L => {
  const n = pick(DEN(L)), a = ri(1, n - 1), f = pick(formes(n)), p = L > 1 && chance(.6) ? vrac(n, a) : a; return qcm('Quelle fraction est coloriée ?', F(a, n), [F(n - a, n), F(a, n - a || 1), F(n, a), F(a, n + 1), F(a + 1, n)], { dessin: D.parts(f, n, p), cle: [f, a, n, String(p)], indice: 'Compte toutes les parts, puis les parts coloriées.', expl: `${a} ${a > 1 ? 'parts coloriées' : 'part coloriée'} sur ${n} : ${F(a, n)}. ${dit(a, n)}.` });
});
R('f_colorie', 'fractions', 0, 6, 'Représenter une fraction', L => {
  let n = pick(DEN(L)), a = L === 0 ? (chance(.5) ? 1 : ri(1, n - 1)) : ri(1, n - 1), k = 1; if (L >= 3 && n <= 6 && chance(.7)) k = pick([2, 2, 3].filter(x => x * n <= 12)); const f = pick(formes(n * k));
  return { type: 'colorie', t: `Colorie ${F(a, n)} de la figure.`, forme: f, parts: n * k, n: a * k, cle: [f, a, n, k], sol: `${a * k} part${a * k > 1 ? 's' : ''} sur ${n * k}`, indice: k > 1 ? `Il y a ${n * k} parts. Fais ${n} groupes égaux et colories-en ${a}.` : `La figure a ${n} parts égales. Le nombre du haut dit combien en colorier.`, expl: k > 1 ? `${F(a, n)} = ${F(a * k, n * k)} : il faut colorier ${a * k} parts.` : `Il faut colorier ${a} part${a > 1 ? 's' : ''} sur ${n}.` };
});
R('f_mots', 'fractions', 0, 8, 'Lire et écrire une fraction', L => {
  const n = pick(DEN(L)), a = L > 5 ? ri(2, n + 6) : ri(1, n - 1); if (chance(.5)) return frac(`Écris en chiffres : « ${fractionMots(a, n)} »`, a, n, { exact: true, indice: 'Demi → 2, tiers → 3, quart → 4, cinquième → 5…', expl: `« ${fractionMots(a, n)} » s’écrit ${F(a, n)}.` });
  const f = DEN(L).filter(x => x !== n); return qcm(`Comment se lit ${F(a, n)} ?`, fractionMots(a, n), [fractionMots(n, a < 2 ? 2 : a), fractionMots(a, pick(f)), fractionMots(a + 1, n), `${lettres(a)} ${lettres(n)}`], { indice: 'Le nombre du bas donne le nom : quart, cinquième, sixième…', expl: `${dit(a, n)}.` });
});
R('f_vocab', 'fractions', 1, 6, 'Numérateur et dénominateur', L => {
  const n = pick(DEN(L)), a = ri(1, n - 1), h = chance(.5); if (a === n) return R_.lire(L); return num(`Quel est le ${h ? 'numérateur' : 'dénominateur'} de la fraction ${F(a, n)} ?`, h ? a : n, { indice: 'Dénominateur : en bas, le nombre de parts du tout. Numérateur : en haut, le nombre de parts prises.', expl: `Dans ${F(a, n)}, le numérateur est ${a} et le dénominateur est ${n}.` });
});
const R_ = {};
R('f_partage', 'fractions', 0, 3, 'Une part d’un partage égal', L => {
  const n = pick(DEN(L)), [ch, un] = pick([['Un gâteau est coupé', 'part de gâteau'], ['Une pizza est coupée', 'part de pizza'], ['Une bande de papier est pliée', 'partie de la bande'], ['Une tablette de chocolat est partagée', 'part de la tablette'], ['Un ruban est coupé', 'morceau de ruban']]), k = L ? ri(1, n - 1) : 1;
  return qcm(`${ch} en ${n} parts égales. Quelle fraction représente${k > 1 ? 'nt' : ''} ${k > 1 ? `${k} de ces parts` : `une seule ${un}`.replace('une seule morceau', 'un seul morceau')} ?`, F(k, n), [F(n, k), F(k, n + 1), F(k + 1, n), F(1, n === 2 ? 3 : 2)], { indice: 'Le nombre total de parts s’écrit en bas.', expl: `${k} part${k > 1 ? 's' : ''} sur ${n} : ${F(k, n)}.` });
});
R('f_entier', 'fractions', 1, 5, 'Compléter pour faire un tout', L => {
  const n = pick(DEN(L)), a = ri(1, n - 1), [e] = enfants(1), [x, y] = pick([['bleu', 'rouge'], ['vert', 'jaune'], ['violet', 'orange']]);
  if (chance(.5)) return frac(`${e.n} a colorié ${F(a, n)} d’une figure en ${x} et tout le reste en ${y}. Quelle fraction de la figure est coloriée en ${y} ?`, n - a, n, { indice: `Le tout, c’est ${F(n, n)}.`, expl: `${F(n, n)} − ${F(a, n)} = ${F(n - a, n)}` });
  return frac(`${F(a, n)} + □ = 1`, n - a, n, { indice: `1, c’est ${F(n, n)}.`, expl: `${F(a, n)} + ${F(n - a, n)} = ${F(n, n)} = 1` });
});
R('f_compare', 'fractions', 2, 14, 'Comparer des fractions', L => {
  let a, b, m, n, i; const v = L < 3 ? pick([0, 1]) : L < 6 ? pick([0, 2, 3]) : L < 9 ? pick([2, 3, 4]) : pick([3, 4, 5]);
  if (v === 0) { n = m = pick(DEN(L).filter(x => x > 2)); a = ri(1, n - 1); do b = ri(1, n); while (b === a); i = 'Les parts ont la même taille : compare le nombre de parts.'; }
  else if (v === 1) { a = b = 1;[n, m] = prendre(DEN(L), 2); i = 'Plus on coupe en parts nombreuses, plus chaque part est petite.'; }
  else if (v === 2) { [n, m] = prendre(DEN(L).filter(x => x > 2), 2); a = b = ri(1, Math.min(n, m) - (L < 6 ? 1 : -3)); i = 'Même nombre de parts : compare la taille des parts.'; }
  else if (v === 3) { n = pick([2, 3, 4, 5, 6]); m = n * pick(n > 4 ? [2] : [2, 3]); a = ri(1, L < 6 ? n - 1 : n + 3); do b = ri(1, L < 6 ? m - 1 : m + 4); while (chance(.6) ? Math.abs(b * n - a * m) > 2 * n : false); i = `Écris ${F(a, n)} en ${nomFraction(m, 2)}.`; }
  else if (v === 4) { n = ri(3, 9); m = ri(3, 9); if (m === n) m++; a = ri(1, n - 1); b = m + ri(1, 4); if (chance(.5)) [a, n, b, m] = [b, m, a, n]; i = 'Compare chaque fraction à 1.'; }
  else { n = pick([3, 4, 5, 6]); m = pick([2, 3, 4, 5, 7, 8].filter(x => x !== n)); a = ri(1, n + 2); b = ri(1, m + 2); i = 'Trouve un dénominateur commun, ou compare à 1 ou à un demi.'; }
  const d = a * m - b * n; return fixe(`Quel signe faut-il mettre ?\n${F(a, n)} □ ${F(b, m)}`, ['<', '=', '>'], d < 0 ? 0 : d ? 2 : 1, { indice: i, expl: n === m ? `${a} ${a > b ? '>' : '<'} ${b}, donc ${F(a, n)} ${a > b ? '>' : '<'} ${F(b, m)}.` : `${F(a, n)} = ${F(a * m / pgcd(n, m), n * m / pgcd(n, m))} et ${F(b, m)} = ${F(b * n / pgcd(n, m), n * m / pgcd(n, m))}, donc ${F(a, n)} ${d < 0 ? '<' : d ? '>' : '='} ${F(b, m)}.` });
});
R('f_range', 'fractions', 4, 14, 'Ranger des fractions', L => {
  let l; if (L < 6) { if (chance(.5)) { const n = pick([7, 8, 9, 10, 12]); l = prendre(suite(n - 1, i => i + 1), 4).map(a => [a, n]); } else { const a = ri(1, 2); l = prendre([3, 4, 5, 6, 8, 10, 12], 4).map(n => [a, n]); } }
  else { const N = pick([12, 20, 24, 30]), t = []; let g = 0; while (t.length < (L < 9 ? 3 : 4) && g++ < 200) { const b = pick([2, 3, 4, 5, 6, 10, 12].filter(x => N % x === 0)), a = ri(1, b + (L < 9 ? 1 : 3)); if (!t.some(([x, y]) => x * b === a * y)) t.push([a, b]); } l = t; }
  const sens = chance(.7) ? 1 : -1; return ordre(sens > 0 ? 'Touche les fractions de la plus petite à la plus grande.' : 'Touche les fractions de la plus grande à la plus petite.', l.map(([a, b]) => ({ x: F(a, b), v: a / b })), sens, { indice: 'Même dénominateur : compare les numérateurs. Même numérateur : plus le dénominateur est grand, plus la part est petite. Sinon, compare à un demi et à 1.', expl: 'Imagine toujours le même gâteau partagé en parts plus ou moins grosses.' });
});
R('f_ops', 'fractions', 2, 14, 'Additionner et soustraire des fractions', L => {
  let n = pick(DEN(Math.min(L, 8)).filter(x => x > 2)), m = n, a, b; if (L >= 4 && chance(L < 6 ? .5 : .75)) { n = pick([2, 3, 4, 5, 6]); m = n * pick(n > 4 ? [2] : [2, 3, 4].filter(k => k * n <= (L < 6 ? 12 : 20))); } if (L > 11 && chance(.4)) [n, m] = pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [4, 5]]);
  const cd = n * m / pgcd(n, m), max1 = L < 6; let g = 0, plus; do { plus = chance(.55); a = ri(1, max1 ? n - 1 : n + 2); b = ri(1, max1 ? m - 1 : m + 3); } while (g++ < 200 && (plus ? max1 && a * cd / n + b * cd / m > cd : a * m <= b * n));
  if (!plus && a * m <= b * n) plus = true; if (chance(.4) && plus) [a, n, b, m] = [b, m, a, n]; const A = a * cd / n, B = b * cd / m, r = plus ? A + B : A - B;
  return frac(`${F(a, n)} ${plus ? '+' : '−'} ${F(b, m)} = □`, r, cd, { indice: n === m ? `Ce sont tous des ${nomFraction(n, 2)} : ${plus ? 'ajoute' : 'soustrais'} seulement les numérateurs.` : `Écris les deux fractions en ${cd <= 20 ? nomFraction(cd, 2) : `parts de ${F(1, cd)}`}.`, expl: (n === m ? '' : `${F(a, n)} = ${F(A, cd)} et ${F(b, m)} = ${F(B, cd)}\n`) + `${F(A, cd)} ${plus ? '+' : '−'} ${F(B, cd)} = ${F(r, cd)}${pgcd(r, cd) > 1 ? ` = ${r % cd ? F(r / pgcd(r, cd), cd / pgcd(r, cd)) : r / cd}` : ''}` });
});
R('f_repete', 'fractions', 1, 4, 'Une fraction, c’est une somme de parts', L => {
  const n = pick(DEN(L).filter(x => x > 2)), a = ri(2, Math.min(n, 5)); return frac(`${suite(a, () => F(1, n)).join(' + ')} = □`, a, n, { indice: `Combien de ${nomFraction(n, 2)} y a-t-il ?`, expl: `C’est ${a} fois ${lettres(1)} ${nomFraction(n)} : ${F(a, n)}${a === n ? ' = 1' : ''}.` });
});
R('f_egal', 'fractions', 3, 14, 'Fractions égales', L => {
  const n = pick(L < 6 ? [2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7, 8, 9]), a = ri(1, L < 6 ? n - 1 : n + 3), k = pick(L < 6 ? [2, 3, 4].filter(x => x * n <= 12) : [2, 3, 4, 5, 6, 10]), v = ri(0, 1), dir = chance(.7), [p, q] = dir ? [[a, n], [a * k, n * k]] : [[a * k, n * k], [a, n]];
  return num(`Trouve le nombre manquant :\n${F(...p)} = ${v ? F('□', q[1]) : F(q[0], '□')}`, v ? q[0] : q[1], { indice: `Les deux nombres sont ${dir ? 'multipliés' : 'divisés'} par le même nombre.`, expl: `On ${dir ? 'multiplie' : 'divise'} en haut et en bas par ${k} : ${F(...p)} = ${F(...q)}` });
});
R('f_egales_a', 'fractions', 3, 11, 'Repérer des fractions égales', L => {
  const [a, n] = pick(L < 6 ? [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4]] : [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 2], [4, 3], [5, 6]]), ks = suite(9, i => i + 2).filter(k => k * n <= (L < 6 ? 12 : 40)), b = prendre(ks, Math.min(3, ks.length)).map(k => [a * k, n * k]), f = []; let g = 0; while (f.length < 6 - b.length && g++ < 200) { const y = ri(3, L < 6 ? 12 : 24), x = ri(1, y); if (x * n !== a * y && !f.some(z => z[0] === x && z[1] === y)) f.push([x, y]); }
  return multi(`Touche toutes les fractions égales à ${F(a, n)}.`, [...b.map(z => ({ x: F(...z), ok: true })), ...f.map(z => ({ x: F(...z), ok: false }))], { indice: `Dans ${F(a, n)}, peut-on multiplier le haut et le bas par le même nombre pour obtenir la fraction ?`, expl: b.map(z => `${F(a, n)} = ${F(...z)}`).join('\n') });
});
R('f_droite', 'fractions', 4, 14, 'Fractions sur une droite graduée', L => {
  const n = pick(L < 6 ? [2, 4, 5, 10] : [3, 4, 5, 6, 8]), U = L < 6 ? (n > 5 ? 1 : 2) : n > 5 ? 2 : 3, T = n * U, et = Object.fromEntries(suite(U + 1, i => [i * n, String(i)])); let k; do k = ri(1, T - 1); while (k % n === 0);
  const a = L >= 6 && chance(.35) && k > n ? `${Math.floor(k / n)} + ${F(k % n, n)}` : F(k, n);
  if (chance(.5)) return { type: 'droite', t: `Touche la graduation de ${a}.`, dessin: D.droite(T, et, { tap: 1 }), bon: k, cle: [k, n, a], sol: `${F(k, n)}`, indice: `Chaque unité est partagée en ${n} parts égales.`, expl: `${k > n ? `${F(k, n)} = ${Math.floor(k / n)} + ${F(k % n, n)} : ` : ''}on compte ${k} fois ${F(1, n)} à partir de 0.` };
  return frac('Quelle fraction est montrée par l’épingle ?', k, n, { dessin: D.droite(T, et, { marque: k }), cle: [k, n], indice: `En combien de parts chaque unité est-elle partagée ?`, expl: `Chaque unité est partagée en ${n}. On compte ${pl(k, 'part')} depuis 0 : ${F(k, n)}.` });
});
R('f_plus_un', 'fractions', 6, 11, 'Fractions plus grandes que 1', L => {
  const n = pick([2, 3, 4, 5, 6, 7, 8, 10]), e = ri(1, L < 9 ? 3 : 6), r = ri(1, n - 1), a = e * n + r, v = ri(0, 3);
  if (v === 0) return nums(`Écris ${F(a, n)} comme un entier plus une fraction :`, [{ rep: e, ap: '+' }, { rep: r, ap: `/ ${n}` }], { indice: `Combien de fois ${n} dans ${a} ?`, expl: `${a} = ${e} × ${n} + ${r}, donc ${F(a, n)} = ${e} + ${F(r, n)}` });
  if (v === 1) return frac(`${e} + ${F(r, n)} = □`, a, n, { indice: `1 = ${F(n, n)}, donc ${e} = ${F(e * n, n)}.`, expl: `${F(e * n, n)} + ${F(r, n)} = ${F(a, n)}` });
  if (v === 2) return nums(`Encadre ${F(a, n)} entre deux nombres entiers qui se suivent.`, [{ rep: e, ap: '<' }, { rep: e + 1, av: '<' }], { indice: `Combien d’unités entières peut-on faire avec ${a} ${nomFraction(n, 2)} ?`, expl: `${F(e * n, n)} = ${e} et ${F((e + 1) * n, n)} = ${e + 1}, donc ${e} < ${F(a, n)} < ${e + 1}.` });
  const A = Math.min(a, n * 3); return frac('Une figure représente 1 unité. Quelle fraction est coloriée ?', A, n, { dessin: D.plusieurs(pick(['disque', 'bande']), n, A), cle: [A, n], indice: `Une unité entière contient ${n} parts.`, expl: `Il y a ${A} parts coloriées et chaque part vaut ${F(1, n)} : ${F(A, n)}.` });
});
R('f_quantite', 'fractions', 6, 14, 'Fraction d’une quantité', L => {
  const n = pick([2, 3, 4, 5, 6, 8, 10]), a = L < 9 ? 1 : ri(L > 11 ? 1 : 2, Math.max(n - 1, 2)), k = ri(2, L < 9 ? 12 : 25), q = n * k; if (a === n) return R_.quantite1(L); const [o, v] = pick([['billes', 0], ['€', 1], ['m', 1], ['images', 0], ['coquillages', 0], ['g', 1], ['œufs', 0], ['min', 1]]);
  return num(`Combien font ${F(a, n)} de ${q} ${o} ?`, a * k, { ap: v ? o : '', dessin: L < 9 ? D.schemaFois(n, '?', `${q} ${o}`) : undefined, cle: [a, n, q, o], indice: `Partage ${q} en ${n} parts égales${a > 1 ? `, puis prends-en ${a}` : ''}.`, expl: `${q} ÷ ${n} = ${k}${a > 1 ? `, puis ${k} × ${a} = ${a * k}` : ''}` });
});
R_.quantite1 = L => { const k = ri(3, 30); return num(`Combien fait la moitié de ${2 * k} m ?`, k, { ap: 'm', indice: 'La moitié, c’est ⟦1/2⟧.', expl: `${2 * k} ÷ 2 = ${k}` }); };
R_.lire = L => R_.quantite1(L);
R('f_tout', 'fractions', 9, 14, 'Retrouver le tout', L => {
  const n = pick([2, 3, 4, 5, 6]), a = L < 12 ? 1 : ri(1, n - 1), k = ri(3, 20), [e] = enfants(1); return num(`${e.n} a dépensé ${F(a, n)} de son argent de poche, soit ${a * k} €. Combien avait-${e.il} au départ ?`, n * k, { ap: '€', indice: a > 1 ? `Trouve d’abord ce que vaut ${F(1, n)}.` : `${F(1, n)}, c’est une part sur ${n}.`, expl: `${F(1, n)} → ${k} €, donc le tout → ${n} × ${k} = ${n * k} €` });
});
R('f_gateau', 'fractions', 3, 12, 'Problème avec des fractions', L => {
  const E = enfants(3), n = pick(L < 6 ? [8, 10, 12, 6, 9] : [12, 15, 20, 16]), a = ri(1, Math.floor(n / 3)), b = ri(1, Math.floor(n / 3)), d = ri(1, Math.floor(n / 4)), t = pick(['un gâteau', 'une tarte', 'une pizza', 'un cake']);
  if (chance(.5)) return frac(`${E[0].n} a préparé ${t}. ${E[0].n} en mange ${F(a, n)}, ${E[1].n} en mange ${F(b, n)} et ${E[2].n} ${F(d, n)}. Quelle fraction reste-t-il ?`, n - a - b - d, n, { indice: `Ajoute d’abord toutes les parts mangées. Le tout, c’est ${F(n, n)}.`, expl: `${F(a, n)} + ${F(b, n)} + ${F(d, n)} = ${F(a + b + d, n)}\n${F(n, n)} − ${F(a + b + d, n)} = ${F(n - a - b - d, n)}` });
  return frac(`${E[0].n} lit ${F(a, n)} d’un livre lundi et ${F(b, n)} mardi. Quelle fraction du livre a-t-${E[0].il} lue en tout ?`, a + b, n, { indice: 'Les parts ont la même taille : ajoute les numérateurs.', expl: `${F(a, n)} + ${F(b, n)} = ${F(a + b, n)}` });
});
R('f_mult', 'fractions', 10, 14, 'Multiplier une fraction par un entier', L => {
  const n = pick([3, 4, 5, 6, 7, 8, 9, 10]), a = ri(1, n - 1), k = ri(2, 9); return frac(chance(.6) ? `${k} × ${F(a, n)} = □` : `${F(a, n)} × ${k} = □`, k * a, n, { indice: `C’est ${k} fois ${fractionMots(a, n)}.`, expl: `${k} × ${a} ${nomFraction(n, 2)} = ${k * a} ${nomFraction(n, 2)} = ${F(k * a, n)}${(k * a) % n ? '' : ' = ' + k * a / n}` });
});
R('f_quotient', 'fractions', 12, 14, 'La fraction comme quotient', L => {
  const b = ri(3, 13), a = ri(2, 20), v = ri(0, 2); if (a % b === 0) return R_.quotient(b, a + 1, v); return R_.quotient(b, a, v);
});
R_.quotient = (b, a, v) => v === 0 ? frac(`${b} × □ = ${a}\nQuelle fraction faut-il écrire ?`, a, b, { indice: `Le nombre qui, multiplié par ${b}, donne ${a}, c’est ${a} ÷ ${b}.`, expl: `${b} × ${F(a, b)} = ${a}` })
  : v === 1 ? qcm(`On partage ${a} m de ruban en ${b} morceaux égaux. Quelle est la longueur exacte d’un morceau ?`, `${F(a, b)} m`, [`${F(b, a)} m`, `${F(1, b)} m`, `${F(a, a + b)} m`], { indice: `C’est le résultat de ${a} ÷ ${b}.`, expl: `${a} ÷ ${b} = ${F(a, b)}` })
    : fixe(`Quelle est la nature du nombre ${F(a, b)} ?`, ['Un nombre entier', 'Un décimal non entier', 'Un nombre non décimal'], a % b === 0 ? 0 : [2, 4, 5, 8, 10, 16, 20, 25].includes(b / pgcd(a, b)) ? 1 : 2, { indice: `Pose la division ${a} ÷ ${b} : est-ce qu’elle s’arrête ?`, expl: a % b === 0 ? `${a} ÷ ${b} = ${a / b}` : [2, 4, 5, 8, 10, 16, 20, 25].includes(b / pgcd(a, b)) ? `${a} ÷ ${b} = ${fmt(a / b)}` : `La division de ${a} par ${b} ne s’arrête jamais.` });
R('f_decimale_usuelle', 'fractions', 7, 14, 'Fractions usuelles et décimaux', L => {
  const T = [[1, 2, .5], [1, 4, .25], [3, 4, .75], [3, 2, 1.5], [5, 2, 2.5], [1, 10, .1], [1, 5, .2], [2, 5, .4], [3, 5, .6], [5, 4, 1.25], [7, 2, 3.5], [7, 4, 1.75], [9, 2, 4.5], [4, 5, .8], [7, 10, .7], [1, 100, .01], [9, 4, 2.25], [6, 5, 1.2]]; if (chance(.4)) { const p = []; for (const x of melange(T)) if (p.length < 4 && !p.some(y => y[2] === x[2])) p.push(x); return paires('Associe chaque fraction à son écriture à virgule.', p.map(([a, b, d]) => [F(a, b), fmt(d)]), { expl: p.map(([a, b, d]) => `${F(a, b)} = ${fmt(d)}`).join('\n') }); }
  const [a, b, d] = pick(T), k = chance(.5) ? ri(1, 9) : 0; return num(k ? `Écris avec une virgule : ${k} + ${F(a, b)}` : `Écris ${F(a, b)} avec une virgule.`, k + d, { indice: 'Un demi = 0,5. Un quart = 0,25. Un dixième = 0,1. Un cinquième = 0,2.', expl: `${F(a, b)} = ${fmt(d)}${k ? `, donc ${k} + ${F(a, b)} = ${fmt(k + d)}` : ''}` });
});
R('f_relations', 'fractions', 5, 12, 'Combien de… dans… ?', L => {
  const [g, p] = pick([[2, 4], [2, 6], [2, 8], [2, 10], [3, 6], [3, 9], [3, 12], [4, 8], [4, 12], [5, 10], [6, 12], [5, 20], [4, 20], [10, 100]]), k = L > 7 ? ri(1, g + 2) : 1; return num(`Combien de ${nomFraction(p, 2)} faut-il pour faire ${k > 1 ? fractionMots(k, g) : 'un ' + nomFraction(g)} ?`, k * p / g, { indice: `Combien de ${nomFraction(p, 2)} dans une unité ? Et de ${nomFraction(g, 2)} ?`, expl: `${F(k, g)} = ${F(k * p / g, p)}` });
});
