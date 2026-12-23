// Île au Trésor : monnaie (CE1-CE2), nombres décimaux (CM1-6e), pourcentages (6e).
import { ri, pick, chance, melange, prendre, suite, uniques, fmt, fix, net, euros, F, enfants, somme, pl } from './outils.js';
import { R, c, s, qcm, fixe, num, nums, frac, ordre, multi, paires, chiffres } from './base.js';
import * as D from './dessins.js';

const P = { 0: [100, 200, 500, 1000, 50], 1: [100, 200, 500, 1000, 50, 20, 10], 2: [100, 200, 500, 1000, 2000, 50, 20, 10, 5], 3: [100, 200, 500, 1000, 2000, 50, 20, 10, 5, 2, 1] };
const bourse = (L, n) => { const T = P[Math.min(L, 3)]; return suite(n, () => pick(T)); };
const ec = m => `${Math.floor(m / 100)} € et ${m % 100} centime${m % 100 > 1 ? 's' : ''}`;

R('m_compter', 'tresor', 0, 5, 'Compter une somme d’argent', L => {
  let b; do b = bourse(L, ri(3 + Math.min(L, 3), 5 + L)); while (L === 0 && b.filter(x => x === 50).length % 2); const t = somme(b), o = { dessin: D.monnaie(b), cle: [...b].sort().join(), indice: 'Commence par les billets, puis les pièces en euros, puis les centimes. 100 centimes = 1 €.' };
  return t % 100 === 0 ? num('Combien d’argent y a-t-il ?', t / 100, { ap: '€', ...o, expl: `Il y a ${euros(t)}.` }) : L > 3 ? num('Combien d’argent y a-t-il ? Écris le montant avec une virgule.', t / 100, { ap: '€', ...o, expl: `${ec(t)}, c’est ${euros(t)}.` }) : nums('Combien d’argent y a-t-il ?', [{ rep: Math.floor(t / 100), ap: '€' }, { rep: t % 100, ap: 'c' }], { ...o, expl: `${ec(t)}, c’est ${euros(t)}.` });
});
R('m_payer', 'tresor', 0, 6, 'Composer une somme', L => {
  const pi = L === 0 ? [100, 200, 500, 1000] : pick([[10, 20, 50, 100, 200, 500], [5, 10, 20, 50, 200, 500], [10, 20, 50, 200, 500, 1000], [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000]].slice(0, L < 3 ? 2 : 4)), pas = Math.min(...pi) === 200 ? 100 : Math.min(...pi), m = L === 0 ? ri(4, 38) * 100 : Math.max(pas, Math.round(ri(L < 3 ? 60 : 110, L < 3 ? 990 : 2900) / pas) * pas), manque = [100].filter(x => !pi.includes(x) && L > 0);
  return { type: 'monnaie', t: `Donne exactement ${euros(m)}.${manque.length ? '\nIl n’y a plus de pièces de 1 € !' : ''}`, montant: m, pieces: pi, cle: [m, pi.join()], sol: '', indice: 'Commence par la plus grosse valeur qui ne dépasse pas la somme.', expl: 'Il y a plusieurs façons d’y arriver : seule la somme compte.' };
});
R('m_convertir', 'tresor', 0, 5, 'Euros et centimes', L => {
  const e = ri(1, 9 + L * 4), z = L < 1 ? 0 : chance(.35) ? ri(1, 9) : ri(1, 19) * 5, m = e * 100 + z, v = ri(0, 3);
  if (L === 0) return v % 2 ? num(`${e} € = □ centimes`, m, { ap: 'centimes', indice: '1 € = 100 centimes', expl: `${e} × 100 = ${fmt(m)} centimes` }) : num(`${fmt(m)} centimes = □ €`, e, { ap: '€', indice: '100 centimes = 1 €', expl: `Dans ${fmt(m)}, il y a ${e} fois 100.` });
  if (v === 0) return nums(`${fmt(m)} centimes, c’est…`, [{ rep: e, ap: '€' }, { rep: z, ap: 'c' }], { indice: 'Chaque groupe de 100 centimes fait 1 €.', expl: `${fmt(m)} centimes = ${ec(m)}` });
  if (v === 1) return qcm(`Comment s’écrit ${ec(m)} ?`, euros(m), [`${e},${z % 10 ? String(z).replace(/^0/, '') : z / 10}${z < 10 ? '0' : '0'} €`, `${fmt(m)} €`, `0,${m} €`, `${e},${z < 10 ? z + '0' : '0' + String(z)[0]} €`, `${z},${String(e).padStart(2, '0')} €`], { indice: 'Après la virgule, il y a toujours deux chiffres pour les centimes : 5 centimes s’écrit ,05.', expl: `${ec(m)} s’écrit ${euros(m)}.` });
  if (v === 2) return nums(`${euros(m)}, c’est…`, [{ rep: e, ap: '€' }, { rep: z, ap: 'c' }], { indice: 'Avant la virgule : les euros. Après la virgule : les centimes.', expl: `${euros(m)} = ${ec(m)}` });
  return num(`${euros(m)} = □ centimes`, m, { ap: 'centimes', indice: '1 € = 100 centimes', expl: `${e * 100} + ${z} = ${fmt(m)} centimes` });
});
R('m_bourses', 'tresor', 0, 4, 'Comparer deux sommes', L => {
  let a, b; do { a = bourse(L, ri(3, 4 + L)); b = bourse(L, ri(2, 4 + L)); } while (Math.abs(somme(a) - somme(b)) < 5); const E = enfants(2), A = somme(a), B = somme(b);
  return fixe('Qui a le plus d’argent ?', [E[0].n, E[1].n], A > B ? 0 : 1, { dessin: D.monnaie(a, E[0].n) + D.monnaie(b, E[1].n), cle: [a.join(), b.join()], indice: 'Ce n’est pas le nombre de pièces qui compte, c’est leur valeur !', expl: `${E[0].n} a ${euros(A)} et ${E[1].n} a ${euros(B)}.` });
});
R('m_prix', 'tresor', 1, 6, 'Ranger des prix', L => {
  const e = new Set(); const b = ri(2, 15) * 100; while (e.size < 4) e.add(pick([b + ri(1, 9), b + ri(1, 9) * 10, b + ri(-90, 190), ri(20, 95)])); const ecr = m => m > 100 && chance(.3) ? `${fmt(m)} c` : m < 100 ? `${m} c` : euros(m); const sens = chance(.7) ? 1 : -1;
  return ordre(sens > 0 ? 'Touche les prix du moins cher au plus cher.' : 'Touche les prix du plus cher au moins cher.', [...e].map(m => ({ x: ecr(m), v: m })), sens, { indice: 'Compare d’abord les euros, puis les centimes. Attention : c veut dire centimes.', expl: '2,05 €, c’est 2 € et 5 centimes ; 2,50 €, c’est 2 € et 50 centimes.' });
});
R('m_rendre', 'tresor', 0, 7, 'Rendre la monnaie', L => {
  const b = pick(L < 1 ? [10, 20] : L < 3 ? [5, 10, 20, 50] : [5, 10, 20, 50, 100]) * 100, [e] = enfants(1), pr = L === 0 ? ri(2, b / 100 - 1) * 100 : L < 3 ? ri(Math.floor(b / 100 / 2), b / 100 - 1) * 100 + (L > 1 ? pick([0, 50, 20, 80]) - 0 : pick([0, 50])) : ri(b / 4, b - 15), r = b - pr; if (r <= 0) return R_.rendre(e, 1000, 700);
  return R_.rendre(e, b, pr);
});
const R_ = {
  rendre: (e, b, pr) => { const r = b - pr, o = pick(['un livre', 'un jeu', 'une peluche', 'un ballon', 'un puzzle', 'une bande dessinée', 'une casquette', 'un bouquet']), t = `${e.n} achète ${o} à ${euros(pr)} et donne ${euros(b)}. Combien doit-on lui rendre ?`, up = Math.ceil(pr / 100) * 100, x = { indice: pr % 100 ? `Avance d’abord jusqu’à ${euros(up)}, puis jusqu’à ${euros(b)}.` : `De ${euros(pr)} à ${euros(b)}, il manque combien ?`, expl: pr % 100 ? `${euros(pr)} → ${euros(up)} : ${up - pr} centimes\n${euros(up)} → ${euros(b)} : ${euros(b - up)}\nOn rend ${euros(r)}.` : `${euros(b)} − ${euros(pr)} = ${euros(r)}` };
    return r % 100 ? nums(t, [{ rep: Math.floor(r / 100), ap: '€' }, { rep: r % 100, ap: 'c' }], x) : num(t, r / 100, { ap: '€', ...x }); },
};
R('m_courses', 'tresor', 2, 8, 'Problème avec des prix', L => {
  const A = pick([['un croissant', 110], ['une baguette', 115], ['un pain aux raisins', 185], ['une brioche', 240]]), B = pick([['un jus d’orange', 230], ['une tarte aux pommes', 1250], ['un gâteau', 1400], ['un sandwich', 465]]), a = A[1] + ri(-4, 9) * 5, b = B[1] + ri(-6, 12) * 5, [e] = enfants(1), t = a + b, bil = [500, 1000, 2000, 5000].find(x => x > t);
  if (chance(.5)) return num(`${e.n} achète ${A[0]} à ${euros(a)} et ${B[0]} à ${euros(b)}. Combien dépense-t-${e.il} ?`, t / 100, { ap: '€', indice: 'Ajoute les euros ensemble et les centimes ensemble. 100 centimes font 1 €.', expl: `${euros(a)} + ${euros(b)} = ${euros(t)}` });
  return num(`${e.n} achète ${A[0]} à ${euros(a)} et ${B[0]} à ${euros(b)}. ${e.il === 'il' ? 'Il' : 'Elle'} donne un billet de ${euros(bil)}. Combien lui rend-on ?`, (bil - t) / 100, { ap: '€', indice: 'Deux étapes : le total des achats, puis la monnaie.', expl: `${euros(a)} + ${euros(b)} = ${euros(t)}\n${euros(bil)} − ${euros(t)} = ${euros(bil - t)}` });
});

// ---- Décimaux ----
const RG = ['dixièmes', 'centièmes', 'millièmes'], RS = ['dixième', 'centième', 'millième'];
const dcm = (L, p) => { p = p || ri(1, L < 9 ? 2 : 3); let n = ri(10 ** p / 10 + 1, (L < 9 ? 40 : 90) * 10 ** p); if (n % 10 === 0) n += ri(1, 9); return [n / 10 ** p, p, n]; };
R('d_ecrire', 'tresor', 6, 14, 'De la fraction décimale à la virgule', L => {
  const [x, p, n] = dcm(L), d = 10 ** p, v = ri(0, 3); if (v === 0) return num(`Écris ${F(n, d)} avec une virgule.`, x, { indice: `${d} ${RG[p - 1]} font 1 unité.`, expl: `${F(n, d)} = ${Math.floor(x)} + ${F(n % d, d)} = ${fmt(x)}` });
  if (v === 1) { const e = Math.floor(x); return num(`${e} + ${String(n % d).padStart(p, '0').split('').map((z, i) => [z, i]).filter(z => +z[0]).map(z => F(z[0], 10 ** (z[1] + 1))).join(' + ')} = □\nÉcris avec une virgule.`, x, { indice: '1er chiffre après la virgule : dixièmes. 2e : centièmes. 3e : millièmes.', expl: `${e} unité${e > 1 ? 's' : ''}, puis les chiffres après la virgule dans l’ordre : ${fmt(x)}` }); }
  if (v === 2) { const e = Math.floor(x), r = n % d; return num(`Écris en chiffres : ${e ? pl(e, 'unité') + ' et ' : ''}${r} ${r > 1 ? RG[p - 1] : RS[p - 1]}`, x, { indice: `Les ${RG[p - 1]} se terminent au ${p}${p > 1 ? 'e' : 'er'} rang après la virgule. Pense aux zéros.`, expl: `${fmt(x)} : le dernier chiffre est celui des ${RG[p - 1]}.` }); }
  return frac(`Écris ${fmt(x)} sous forme de fraction décimale.`, n, d, { indice: `Le dernier chiffre est celui des ${RG[p - 1]}.`, expl: `${fmt(x)} = ${F(n, d)}` });
});
R('d_chiffre', 'tresor', 6, 14, 'Valeur des chiffres après la virgule', L => {
  let x, p, n; do [x, p, n] = dcm(L, L < 9 ? 2 : 3); while (new Set(String(n)).size < 3); const t = String(n).padStart(p + 1, '0').split('').reverse(), r = ri(0, Math.min(t.length - 1, p + 1)), nom = r < p ? RG[p - 1 - r] : ['unités', 'dizaines'][r - p]; return num(`Dans ${fmt(x)}, quel est le chiffre des ${nom} ?`, +t[r], { indice: 'Repère la virgule : juste avant, les unités ; juste après, les dixièmes.', expl: `Dans ${fmt(x)}, le chiffre des ${nom} est ${t[r]}.` });
});
R('d_relations', 'tresor', 6, 11, 'Unités, dixièmes, centièmes', L => {
  const k = ri(2, 30), v = ri(0, L < 9 ? 3 : 5), T = [[`${k} unités = □ dixièmes`, k * 10, '1 unité = 10 dixièmes'], [`${k * 10} dixièmes = □ unités`, k, '10 dixièmes = 1 unité'], [`${k} dixièmes = □ centièmes`, k * 10, '1 dixième = 10 centièmes'], [`${k} unités = □ centièmes`, k * 100, '1 unité = 100 centièmes'], [`${k} centièmes = □ millièmes`, k * 10, '1 centième = 10 millièmes'], [`${k} unités = □ millièmes`, k * 1000, '1 unité = 1 000 millièmes']][v]; return num(T[0], T[1], { indice: T[2], expl: `${T[2]}, donc ${T[0].replace('□', fmt(T[1]))}` });
});
const proches = (L, k) => { const p = L < 9 ? 2 : 3, e = ri(0, 30), S = new Map(); let g = 0; const a = ri(1, 9), b = ri(1, 9); while (S.size < k && g++ < 300) { const x = net(e + pick([a / 10, b / 10, a / 100, b / 100, a / 10 + b / 100, b / 10 + a / 100, ...(p > 2 ? [a / 1000, a / 10 + b / 1000, (a * 10 + b) / 1000] : []), 1])); S.set(x, 1); } return [...S.keys()]; };
R('d_compare', 'tresor', 6, 14, 'Comparer des décimaux', L => { let [a, b] = proches(L, 2), A = fmt(a), B = fmt(b); if (chance(.15) && !Number.isInteger(a)) { b = a; B = A + '0'; } return fixe(`Quel signe faut-il mettre ?\n${A} □ ${B}`, ['<', '=', '>'], a < b ? 0 : a > b ? 2 : 1, { indice: 'Mets autant de chiffres après la virgule aux deux nombres. Le plus long n’est pas toujours le plus grand !', expl: a === b ? `${B} = ${A} : le zéro à la fin ne change rien.` : `${fix(a, 3)} ${a < b ? '<' : '>'} ${fix(b, 3)}` }); });
R('d_range', 'tresor', 6, 14, 'Ranger des décimaux', L => { const sens = chance(.65) ? 1 : -1, l = proches(L, L < 8 ? 4 : 5); return ordre(sens > 0 ? 'Touche les nombres du plus petit au plus grand.' : 'Touche les nombres du plus grand au plus petit.', l.map(v => ({ x: fmt(v), v })), sens, { indice: 'Compare les unités, puis les dixièmes, puis les centièmes.', expl: `Avec des zéros : ${[...l].sort((a, b) => a - b).map(x => fix(x, 3)).join(' ; ')}` }); });
R('d_droite', 'tresor', 6, 14, 'Décimaux sur une droite graduée', L => {
  const p = L < 7 ? 1 : pick(L < 11 ? [1, 2] : [2, 3]), u = 10 ** -p, a = net(ri(0, L < 9 ? 90 : 300) * u * 10), k = pick([1, 2, 3, 4, 6, 7, 8, 9]), et = { 0: fmt(a), 5: s(L) ? null : fmt(a + 5 * u), 10: fmt(a + 10 * u) }; if (et[5] == null) delete et[5];
  if (chance(.5)) return { type: 'droite', t: `Touche la graduation de ${fmt(a + k * u)}.`, dessin: D.droite(10, et, { tap: 1, gros: 5 }), bon: k, cle: [a, k, p], sol: fmt(a + k * u), indice: `Entre ${fmt(a)} et ${fmt(a + 10 * u)}, il y a 10 pas égaux.`, expl: `Un pas vaut ${fmt(u)}. ${fmt(a)} + ${k} × ${fmt(u)} = ${fmt(a + k * u)}` };
  return num('Quel nombre est montré par l’épingle ?', a + k * u, { dessin: D.droite(10, et, { marque: k, gros: 5 }), cle: [a, k, p], indice: `Entre ${fmt(a)} et ${fmt(a + 10 * u)}, il y a 10 pas égaux.`, expl: `Un pas vaut ${fmt(u)}. ${fmt(a)} + ${k} × ${fmt(u)} = ${fmt(a + k * u)}` });
});
R('d_arrondi', 'tresor', 7, 14, 'Partie entière, arrondi, encadrement', L => {
  const [x, p] = dcm(L, L < 9 ? pick([1, 2]) : pick([2, 3])), v = ri(0, L < 12 ? 2 : 3), e = Math.floor(x);
  if (v === 0) return num(`Quelle est la partie entière de ${fmt(x)} ?`, e, { indice: 'C’est le nombre entier juste avant la virgule.', expl: `La partie entière de ${fmt(x)} est ${e}.` });
  if (v === 1) return nums(`Encadre ${fmt(x)} entre deux nombres entiers qui se suivent.`, [{ rep: e, ap: `< ${fmt(x)} <` }, { rep: e + 1 }], { indice: 'Regarde la partie entière.', expl: `${e} < ${fmt(x)} < ${e + 1}` });
  if (v === 2) { const r = Math.floor(x + .5 + 1e-9); return num(`Quel est l’arrondi à l’unité de ${fmt(x)} ?`, r, { indice: 'Regarde le chiffre des dixièmes : à partir de 5, on passe à l’unité suivante.', expl: `${fmt(x)} est plus proche de ${r} que de ${r === e ? e + 1 : e}.` }); }
  const q = p > 2 ? pick([1, 2]) : 1, r = net(Math.floor(x * 10 ** q + .5 + 1e-7) / 10 ** q); return num(`Quel est l’arrondi au ${RS[q - 1]} de ${fmt(x)} ?`, r, { indice: `Regarde le chiffre juste après les ${RG[q - 1]}.`, expl: `${fmt(x)} ≈ ${fmt(r)}` });
});
R('d_intercale', 'tresor', 7, 14, 'Intercaler un décimal', L => {
  const p = L < 9 ? 1 : pick([1, 2]), u = 10 ** -p, a = net(ri(3, 90) * u), b = net(a + u), k = ri(1, 9), bon = net(a + k * u / 10); return qcm(`Quel nombre se trouve entre ${fmt(a)} et ${fmt(b)} ?`, fmt(bon), [net(b + k * u / 10), net(a - k * u / 10), net(a + k * u + u * 10), net(b + u)].filter(x => x > 0).map(fmt), { indice: `Écris ${fmt(a)} et ${fmt(b)} avec un zéro de plus à la fin.`, expl: `${fix(a, p + 1)} < ${fmt(bon)} < ${fix(b, p + 1)}` });
});
R('d_associe', 'tresor', 6, 14, 'Associer les écritures d’un décimal', L => {
  const S = new Map(); while (S.size < 4) { const [x, p, n] = dcm(Math.min(L, 9), ri(1, 2)); if (n < 1000) S.set(x, L > 11 && x < 1 && chance(.8) ? `${fmt(x * 100)} %` : chance(.6) ? F(n, 10 ** p) : `${Math.floor(x)} + ${F(n % 10 ** p, 10 ** p)}`); }
  return paires('Associe les écritures du même nombre.', [...S].map(([x, t]) => [fmt(x), t]), { expl: [...S].map(([x, t]) => `${fmt(x)} = ${t}`).join('\n') });
});
R('d_suite', 'tresor', 6, 11, 'Compter avec des décimaux', L => { const p = L < 9 ? 1 : 2, u = 10 ** -p, st = pick([1, 2, 5]) * u, a = net(ri(5, 60) * st + (chance(.5) ? 0 : 1)), k = ri(2, 4), x = i => net(a + i * st); return num(`Continue la suite :\n${suite(5, i => i === k ? '□' : fmt(x(i))).join(' ; ')}`, x(k), { indice: `On ajoute ${fmt(st)} à chaque fois. 10 ${RG[p - 1]} = 1 ${p === 1 ? 'unité' : 'dixième'}.`, expl: `${fmt(x(k - 1))} + ${fmt(st)} = ${fmt(x(k))}` }); });

// ---- Pourcentages ----
R('t_appliquer', 'tresor', 12, 14, 'Appliquer un pourcentage', L => {
  const p = pick(L === 12 ? [50, 25, 10] : [50, 25, 75, 10, 20, 30, 5, 40, 60]), q = pick([20, 40, 60, 80, 120, 200, 300, 500, 160, 240]), r = net(q * p / 100), v = pick([0, 1, 2]);
  const i = { 50: 'c’est la moitié', 25: 'c’est le quart', 75: 'c’est trois quarts', 10: 'c’est un dixième', 20: 'c’est deux fois 10 %', 30: 'c’est trois fois 10 %', 5: 'c’est la moitié de 10 %', 40: 'c’est quatre fois 10 %', 60: 'c’est 50 % et encore 10 %' }[p];
  if (v === 0) return num(`Combien font ${p} % de ${q} ?`, r, { indice: `${p} %, ${i}.`, expl: `${p} % de ${q} = ${fmt(r)}` });
  if (v === 1) { const [o, z] = pick([['un vélo', 1], ['une tablette', 1], ['une console', 1], ['un manteau', 1]]); return num(`${o[0].toUpperCase() + o.slice(1)} coute ${q} €. Il y a une réduction de ${p} %. Quel est le montant de la réduction ?`, r, { ap: '€', indice: `${p} %, ${i}.`, expl: `${p} % de ${q} € = ${fmt(r)} €` }); }
  return num(`Un collège compte ${q} élèves. ${p} % viennent à vélo. Combien d’élèves viennent à vélo ?`, r, { indice: `${p} %, ${i}.`, expl: `${p} % de ${q} = ${fmt(r)}` });
});
R('t_proportion', 'tresor', 12, 14, 'Exprimer une proportion en pourcentage', L => {
  const t = pick([10, 20, 25, 50, 100, 200]), p = ri(1, 19) * 5, a = net(t * p / 100); if (!Number.isInteger(a) || !a) return R_.prop(20, ri(1, 19)); return R_.prop(t, a);
});
R_.prop = (t, a) => { const p = net(a * 100 / t), [x, y] = pick([['Sur un parking de', 'voitures', 'sont rouges'], ['Dans un club de', 'enfants', 'font du judo'], ['Dans un aquarium de', 'poissons', 'sont bleus']].map(z => [z[0], z])); return num(`${y[0]} ${t} ${y[1]}, ${a} ${y[2]}. Quel pourcentage cela représente-t-il ?`, p, { ap: '%', indice: `Pour ${t}, il y en a ${a}. Et pour 100 ?`, expl: `${F(a, t)} = ${F(fmt(p), 100)} = ${fmt(p)} %` }); };
R('t_ecritures', 'tresor', 12, 14, 'Pourcentage, fraction et décimal', L => { const p = pick([1, 5, 7, 10, 20, 25, 30, 40, 50, 60, 75, 80, 90, 12, 35, 48, 62, 99]), v = ri(0, 1); return v ? num(`Écris ${p} % avec une virgule.`, p / 100, { indice: `${p} %, c’est ${F(p, 100)}.`, expl: `${p} % = ${F(p, 100)} = ${fmt(p / 100)}` }) : num(`${fmt(p / 100)} = □ %`, p, { ap: '%', indice: 'Combien de centièmes ?', expl: `${fmt(p / 100)} = ${F(p, 100)} = ${p} %` }); });
