// CP, première partie : nombres jusqu'à 100, calcul mental, additions et soustractions, partages, monnaie.
// Programme : cycle 2, BO n° 41 du 31 octobre 2024. Paliers -3 (début d'année), -2 (milieu), -1 (fin).
import { ri, pick, chance, melange, suite, uniques, lettres, ordinal, somme, enfants, pl, de, maj } from './outils.js';
import { R, qcm, fixe, vraiFaux, num, nums, ordre, multi, paires, rendu } from './base.js';
import * as D from './dessins.js';

export const par = (L, ...v) => v[L + 3];                          // une valeur par palier : début, milieu, fin
export const nb = (L, min = 0) => L === -3 ? ri(Math.max(min, 3), 20) : L === -2 ? ri(Math.max(min, 11), 59) : chance(.6) ? ri(60, 99) : ri(21, 100);
export const OB = { étoile: 'étoiles', coquillage: 'coquillages', crabe: 'crabes', ancre: 'ancres', palmier: 'palmiers' };
export const obj = () => pick(Object.keys(OB));
export const Il = e => maj(e.il);
const du = n => { const d = Math.floor(n / 10), u = n % 10; return [d && pl(d, 'dizaine'), u && pl(u, 'unité')].filter(Boolean).join(' et '); };
const proches = n => uniques([+String(n).split('').reverse().join(''), n + 10, n - 10, n + 1, n - 1, n + 20, n + 2]).filter(x => x > 0 && x <= 100 && x !== n);
const signe = (a, op, b) => op === '+' ? a + b : a - b;
// Une égalité à trou : k = 0, 1 ou 2 selon le nombre caché ; envers : le résultat d'abord (10 = 7 + □)
const trou = (a, op, b, k, o, envers = false) => { const r = signe(a, op, b), g = `${k === 0 ? '□' : a} ${op} ${k === 1 ? '□' : b}`, d = k === 2 ? '□' : r; return num(envers ? `${d} = ${g}` : `${g} = ${d}`, [a, b, r][k], { expl: `${a} ${op} ${b} = ${r}`, ...o }); };

// ================= Les nombres =================
R('cp_compter', 'nombres', -3, -1, 'Compter une collection', L => {
  if (L === -3 && chance(.75)) { const k = obj(), n = ri(4, 20); return num(`Combien y a-t-il ${de(OB[k])} ?`, n, { dessin: D.collection(n, k), cle: [k, n], indice: 'Compte avec ton doigt, sans en oublier. Tu peux faire un paquet de 10.', expl: n > 10 ? `Un paquet de 10 et encore ${n - 10} : il y en a ${n}.` : `Il y en a ${n}.` }); }
  const plus = L > -3 && chance(.35), d = par(L, ri(1, 2), ri(1, plus ? 4 : 5), ri(plus ? 3 : 5, plus ? 8 : 9)), u = plus ? ri(10, 14) : ri(0, 9), n = d * 10 + u;
  return num('Dans chaque sac, il y a 10 perles. Combien de perles y a-t-il en tout ?', n, { dessin: D.sacs(d, u), cle: [d, u], indice: 'Compte les sacs de 10 en 10, puis ajoute les perles seules.', expl: `${plus ? `Avec les ${u} perles seules, on fait encore un paquet de 10.\n` : ''}${du(n)}, cela fait ${n}.` });
});
R('cp_blocs', 'nombres', -3, -1, 'Dizaines et unités', L => {
  const plus = L === -1 && chance(.4), d = par(L, ri(1, 2), ri(1, 5), ri(2, plus ? 8 : 9)), u = plus ? ri(10, 15) : ri(0, 9), n = d * 10 + u;
  return num(pick(['Combien y a-t-il de petits cubes ?', 'Compte les cubes. Combien y en a-t-il ?', 'Une barre, c’est 10 cubes. Combien de cubes vois-tu ?']), n, { dessin: D.dizaines(d, u), cle: [d, u], indice: 'Une barre = 10 cubes. Compte 10, 20, 30… puis les cubes seuls.', expl: `${plus ? `${u} cubes seuls, c’est ${du(u)}.\n` : ''}${du(n)} : ${n}` });
});
R('cp_dictee', 'nombres', -3, -1, 'Écrire un nombre en chiffres', L => { const n = L === -3 ? ri(0, 29) : nb(L); return num(`Écris ce nombre en chiffres :\n« ${lettres(n)} »`, n, { indice: n < 20 ? 'Récite les nombres depuis 1 et arrête-toi à celui-là.' : n > 69 && n < 80 || n > 89 && n < 100 ? 'Écoute bien : soixante-dix, c’est 60 + 10. Quatre-vingt-dix, c’est 80 + 10.' : 'Combien de dizaines entends-tu ? Combien d’unités ?', expl: n < 10 ? `« ${lettres(n)} » s’écrit ${n}.` : `${n}, c’est ${du(n)}.` }); });
R('cp_mots', 'nombres', -3, -1, 'Lire un nombre', L => { const n = L === -3 ? ri(2, 29) : nb(L); return qcm(`Comment se lit ${n} ?`, lettres(n), proches(n).map(lettres), { nb: L === -3 ? 2 : 3, colonne: true, indice: n > 9 ? `${n}, c’est ${du(n)}.` : 'Compte depuis 1 et arrête-toi à ce nombre.', expl: `${n} se lit « ${lettres(n)} ».` }); });
R('cp_decomp', 'nombres', -3, -1, 'Décomposer en dizaines et unités', L => {
  let n; do n = par(L, ri(11, 29), ri(21, 59), ri(31, 99)); while (n % 10 === 0); const d = Math.floor(n / 10), u = n % 10, v = ri(0, L > -3 ? 5 : 3), o = { indice: 'Le chiffre de gauche compte les dizaines. Le chiffre de droite compte les unités.', expl: `${n} = ${d * 10} + ${u}, c’est ${du(n)}.` };
  if (v === 0) return nums(`${n}, c’est…`, [{ rep: d, ap: d > 1 ? 'dizaines' : 'dizaine' }, { rep: u, av: 'et', ap: u > 1 ? 'unités' : 'unité' }], o);
  if (v === 1) return num(`${maj(du(n))}, cela fait…`, n, o); if (v === 2) return num(`${d * 10} + ${u} = □`, n, o); if (v === 3) return num(`${n} = ${d * 10} + □`, u, o);
  return v === 4 ? num(`${maj(pl(u, 'unité'))} et ${pl(d, 'dizaine')}, cela fait…`, n, { ...o, indice: 'Attention à l’ordre : on écrit d’abord les dizaines, à gauche.' }) : num(`${n} = □ + ${u}`, d * 10, o);
});
R('cp_chiffre', 'nombres', -2, -1, 'Le chiffre des dizaines, le chiffre des unités', L => {
  let n; do n = nb(L); while (n > 99 || n % 11 === 0); const v = chance(.5), r = v ? Math.floor(n / 10) : n % 10;
  if (chance(.35)) return num(`Avec ${n} perles, combien de sacs de 10 perles peut-on remplir ?`, Math.floor(n / 10), { indice: 'Un sac de 10, c’est une dizaine.', expl: `${n}, c’est ${du(n)}. On remplit ${pl(Math.floor(n / 10), 'sac')}.` });
  return num(`Dans ${n}, quel est le chiffre des ${v ? 'dizaines' : 'unités'} ?`, r, { indice: 'À droite : les unités. Juste à gauche : les dizaines.', expl: `${n}, c’est ${du(n)}.` });
});
R('cp_plus_grand', 'nombres', -3, -1, 'Le plus grand, le plus petit', L => {
  if (L === -3 && chance(.5)) { const k = obj(), a = ri(3, 12); let b; do b = a + pick([-4, -3, -2, 2, 3, 4]); while (b < 2); const plus = chance(.6); return fixe(`Où y a-t-il le ${plus ? 'plus' : 'moins'} ${de(OB[k])} ?`, [a, b].map(n => D.collection(n, k, { col: 4 })), (a > b) === plus ? 0 : 1, { images: true, cle: [k, a, b, plus], sol: '', indice: 'Compte chaque groupe, puis compare les deux nombres.', expl: `${Math.max(a, b)} est plus grand que ${Math.min(a, b)}.` }); }
  const n = nb(L, 5), g = chance(.5), l = uniques([n, ...melange(proches(n))]).filter(x => L > -3 || x < 21).slice(0, L === -3 ? 3 : 4), b = g ? Math.max(...l) : Math.min(...l);
  return qcm(`Quel est le plus ${g ? 'grand' : 'petit'} nombre ?`, b, l.filter(x => x !== b), { indice: L === -3 ? 'Récite les nombres : le plus petit arrive en premier.' : 'Regarde d’abord les dizaines, puis les unités.', expl: `Du plus petit au plus grand : ${[...l].sort((x, y) => x - y).join(', ')}.` });
});
R('cp_signe', 'nombres', -2, -1, 'Comparer avec <, = et >', L => {
  const a = nb(L), b = chance(.15) ? a : pick(proches(a));
  if (chance(.35) && a !== b) { const [e, f] = enfants(2), o = pick(['billes', 'images', 'cartes', 'perles', 'coquillages', 'gommettes']); return fixe(`${e.n} a ${pl(a, o, o)}. ${f.n} en a ${b}. Qui en a le plus ?`, [e.n, f.n], a > b ? 0 : 1, { indice: 'Compare d’abord les dizaines.', expl: `${Math.max(a, b)} est plus grand que ${Math.min(a, b)}.` }); }
  const dec = L === -1 && a % 10 && a > 9 && chance(.35), A = dec ? `${a - a % 10} + ${a % 10}` : String(a); return fixe(`Quel signe faut-il mettre ?\n${A} □ ${b}`, ['<', '=', '>'], a < b ? 0 : a === b ? 1 : 2, { indice: 'La pointe montre le plus petit nombre. Le côté ouvert regarde le plus grand.', expl: `${a} est ${a < b ? 'plus petit que' : a === b ? 'égal à' : 'plus grand que'} ${b}.` });
});
R('cp_range', 'nombres', -3, -1, 'Ranger des nombres', L => {
  const k = par(L, 3, 4, 5), n = nb(L), e = new Set([n]); while (e.size < k) { const x = chance(.6) ? pick(proches(pick([...e]))) : nb(L); if (L > -3 || x < 21) e.add(x); } const s = chance(.65) ? 1 : -1;
  return ordre(`Touche les nombres du plus ${s > 0 ? 'petit au plus grand' : 'grand au plus petit'}.`, [...e].map(v => ({ x: String(v), v })), s, { indice: `Cherche d’abord le plus ${s > 0 ? 'petit' : 'grand'} de tous.`, expl: s > 0 ? 'Du plus petit au plus grand : c’est l’ordre croissant.' : 'Du plus grand au plus petit : c’est l’ordre décroissant.' });
});
R('cp_bande', 'nombres', -3, -1, 'Compter de 1 en 1, de 2 en 2, de 10 en 10', L => {
  const p = pick(par(L, [1, 1, 2, -1], [1, 2, 2, 10, -1], [1, 2, 10, 10, -1])), k = 6, M = par(L, 20, 59, 100), et = Math.abs(p) * (k - 1), a = p > 0 ? ri(0, M - et) : ri(et, M), l = suite(k, i => a + i * p), t = ri(1, k - 1);
  return num(p < 0 ? 'On compte à l’envers. Quel nombre est caché ?' : pick(['Quel nombre est caché ?', 'Quel nombre manque sur la bande ?']), l[t], { dessin: D.bande(l.map((x, i) => i === t ? '□' : x)), cle: [a, p, t], indice: p === 1 ? 'Récite les nombres dans l’ordre.' : p === -1 ? 'Récite en reculant : on enlève 1 à chaque fois.' : `On avance de ${p} à chaque fois.`, expl: `On ${p < 0 ? 'enlève 1' : 'ajoute ' + p} à chaque fois : ${l.join(', ')}.` });
});
R('cp_voisins', 'nombres', -3, -1, 'Juste avant, juste après, entre', L => {
  const M = par(L, 20, 59, 99); let n = chance(.4) ? ri(1, Math.floor(M / 10)) * 10 : nb(L); n = Math.min(Math.max(2, n), M); const v = ri(0, 2);
  if (v === 2) { const a = Math.min(n, M - 6), e = ri(3, 6), b = a + ri(1, e - 1), f = uniques([a - 1, a - 3, a + e + 1, a + e + 3, a + e + 10]).filter(x => x > 0 && x <= 100); return qcm(`Quel nombre se place entre ${a} et ${a + e} ?`, b, f, { nb: 2, indice: `Il doit être plus grand que ${a} et plus petit que ${a + e}.`, expl: `${a} < ${b} < ${a + e}` }); }
  if (v === 1) return num(`Quel nombre vient juste après ${n} ?`, n + 1, { indice: 'Continue à compter.', expl: `${n} + 1 = ${n + 1}` });
  return num(`Quel nombre vient juste avant ${n} ?`, n - 1, { indice: 'Recule d’un pas.', expl: `${n} − 1 = ${n - 1}` });
});
const ligne = (L, f) => { const a = par(L, ri(0, 1), ri(0, 5), ri(3, 9)) * 10; let k; do k = ri(1, 9); while (k === 5); return f(a, k); };
R('cp_droite_toucher', 'nombres', -3, -1, 'Placer un nombre sur une ligne graduée', L => ligne(L, (a, k) => ({ type: 'droite', t: `Touche le trait du nombre ${a + k}.`, dessin: D.droite(10, { 0: a, 5: a + 5, 10: a + 10 }, { tap: 1, gros: 5 }), bon: k, cle: [a, k], sol: `le trait ${k > 5 ? `${k - 5} pas après ${a + 5}` : `${k} pas après ${a}`}`, indice: `Pars de ${k > 5 ? a + 5 : a} et avance de 1 à chaque trait.`, expl: `${k > 5 ? `${a + 5} + ${k - 5}` : `${a} + ${k}`} = ${a + k}` })));
R('cp_droite_lire', 'nombres', -3, -1, 'Lire un nombre sur une ligne graduée', L => ligne(L, (a, k) => num('Quel nombre est montré par l’épingle ?', a + k, { dessin: D.droite(10, { 0: a, 5: a + 5, 10: a + 10 }, { marque: k, gros: 5 }), cle: [a, k], indice: `Pars de ${k > 5 ? a + 5 : a} et compte les traits un par un.`, expl: `${k > 5 ? `${a + 5} + ${k - 5}` : `${a} + ${k}`} = ${a + k}` })));
R('cp_rang', 'nombres', -3, -1, 'Premier, deuxième, troisième…', L => {
  const v = ri(0, L === -3 ? 2 : 3), g = chance(.65), sens = g ? 'gauche' : 'droite';
  if (v === 0) { const w = ri(6, par(L, 8, 9, 10)), r = ri(2, w), o = suite(w, i => [i, obj()]); return { type: 'grille', une: true, t: `Touche la ${ordinal(r)} case en partant de la ${sens}.`, w, h: 1, rempli: [], objets: o, sol: [g ? r - 1 : w - r], cle: [w, r, g, o.join()], indice: `Pose ton doigt sur la case tout à ${sens} : c’est la première.`, expl: `On compte depuis la ${sens} : première, deuxième, troisième…` }; }
  if (v === 1) { const w = ri(5, par(L, 7, 9, 10)), k = obj(), i = ri(1, w - 1), a = Object.keys(OB).filter(x => x !== k), o = suite(w, j => [j, j === (g ? i : w - 1 - i) ? k : pick(a)]), le = { étoile: 'de l’étoile', coquillage: 'du coquillage', crabe: 'du crabe', ancre: 'de l’ancre', palmier: 'du palmier' }[k]; return num(`Quelle est la place ${le} en partant de la ${sens} ?`, i + 1, { ap: 'e', dessin: D.grille(w, 1, { objets: o }), cle: [k, i, g, o.join()], indice: `Commence à compter par la ${sens}.`, expl: `C’est la ${ordinal(i + 1)} place.` }); }
  if (v === 2) { const [e] = enfants(1), r = ri(2, par(L, 8, 14, 20)); return chance(.5) ? num(`Dans la file de la cantine, ${e.n} est ${ordinal(r)}. Combien d’enfants sont devant ${e.il === 'il' ? 'lui' : 'elle'} ?`, r - 1, { indice: 'Le premier n’a personne devant. Le deuxième a 1 enfant devant.', expl: `${r} − 1 = ${r - 1}` }) : num(`Dans la file du manège, ${pl(r, 'enfant')} sont devant ${e.n}. Quelle est la place ${de(e.n)} ?`, r + 1, { ap: 'e', indice: `${e.n} vient juste après eux.`, expl: `${r} + 1 = ${r + 1}` }); }
  const p = pick([1, 2, 3, 5, 10]), a = ri(1, 9), l = suite(6, i => a + i * p), r = ri(2, 6); return chance(.5) ? num(`Regarde cette liste de nombres :\n${l.join(' ; ')}\nQuel est le ${ordinal(r)} nombre ?`, l[r - 1], { indice: 'Compte les places en partant de la gauche.', expl: `Le ${ordinal(r)} nombre est ${l[r - 1]}.` }) : num(`Regarde cette liste de nombres :\n${l.join(' ; ')}\nÀ quelle place est le nombre ${l[r - 1]} ?`, r, { ap: 'e', indice: 'Compte les places en partant de la gauche.', expl: `${l[r - 1]} est à la ${ordinal(r)} place.` });
});
R('cp_tri', 'nombres', -3, -1, 'Trier des nombres', L => {
  const lim = par(L, ri(6, 15), ri(20, 45), ri(40, 85)), grand = chance(.5), e = new Set(); while (e.size < par(L, 5, 6, 6)) { const x = lim + pick([-1, 1]) * (chance(.5) ? ri(1, 5) : ri(4, par(L, 5, 14, 15))); if (x > 0) e.add(x); } const l = [...e]; if (!l.some(x => x > lim === grand)) return R_tri(L);
  return multi(`Touche tous les nombres plus ${grand ? 'grands' : 'petits'} que ${lim}.`, l.map(x => ({ x: String(x), ok: x > lim === grand })), { indice: `Compare chaque nombre avec ${lim}.`, expl: `Plus ${grand ? 'grands' : 'petits'} que ${lim} : ${l.filter(x => x > lim === grand).sort((a, b) => a - b).join(', ')}.` });
});
const R_tri = L => { const lim = par(L, 10, 30, 60); return multi(`Touche tous les nombres plus grands que ${lim}.`, [lim + ri(1, 3), lim + ri(4, 9), lim - ri(1, 4), lim - ri(5, 8)].map(x => ({ x: String(x), ok: x > lim })), { indice: `Compare chaque nombre avec ${lim}.`, expl: `Un nombre plus grand que ${lim} vient après ${lim} quand on compte.` }); };
R('cp_paires', 'nombres', -3, -1, 'Un même nombre écrit de plusieurs façons', L => {
  const e = new Set(); while (e.size < par(L, 3, 4, 4)) { const x = L === -3 ? ri(11, 29) : e.size && chance(.6) ? pick(proches(pick([...e]))) : nb(L); if (x > 10 && x < 100 && x % 10) e.add(x); }
  return paires('Associe les étiquettes du même nombre.', [...e].map(n => [String(n), pick([() => `${n - n % 10} + ${n % 10}`, () => lettres(n), () => du(n)])()]), { expl: [...e].map(n => `${n} = ${n - n % 10} + ${n % 10}`).join('\n') });
});

// ================= Le calcul mental =================
const aide10 = (a, b) => { const x = Math.max(a, b), y = Math.min(a, b); return x + y > 10 && x < 10 ? `Passe par 10 : ${x} + ${10 - x} = 10, puis ajoute encore ${y - 10 + x}.` : x === 10 ? `10 et encore ${y}.` : `Pars de ${x} et avance de ${y}.`; };
R('cp_add', 'calcul', -3, -1, 'Tables d’addition', L => {
  let a, b; do { a = ri(L === -3 ? 0 : 1, 10); b = ri(1, 10); } while (L === -3 ? a + b > 10 : L === -2 ? a + b > 15 || a + b < 6 : a + b < 9); const k = pick(L === -3 ? [2, 2, 2, 1] : [2, 2, 1, 0]);
  return trou(a, '+', b, k, { indice: k === 2 ? aide10(a, b) : `Combien faut-il ajouter à ${k ? a : b} pour aller à ${a + b} ?` }, chance(.25));
});
R('cp_des', 'calcul', -3, -2, 'Additionner les points des dés', L => { const l = suite(L === -3 ? 2 : 3, () => ri(1, 6)); return num('Combien de points y a-t-il en tout ?', somme(l), { dessin: D.des(...l), cle: l, indice: 'Pars du dé qui a le plus de points, puis continue à compter.', expl: `${l.join(' + ')} = ${somme(l)}` }); });
R('cp_sous', 'calcul', -3, -1, 'Petites soustractions', L => {
  const b = ri(1, par(L, 5, 9, 9)), r = par(L, ri(0, 10 - b), ri(1, 10), ri(Math.max(2, 11 - b), 9)), a = b + r, k = L === -1 && chance(.35) ? 1 : 2;
  return trou(a, '−', b, k, { indice: k === 1 ? `Combien faut-il enlever à ${a} pour arriver à ${r} ?` : b < 4 ? `Pars de ${a} et recule de ${b}.` : `Pense à l’addition : ${b} + … = ${a}`, expl: `${a} − ${b} = ${r} car ${r} + ${b} = ${a}` });
});
R('cp_double', 'calcul', -3, -1, 'Doubles et moitiés', L => {
  const pair = L === -1 && chance(.4), n = pair ? pick([11, 12, 13, 14, 21, 22, 23, 24, 31, 32, 33, 34, 41, 42, 43, 44]) : L === -1 && chance(.5) ? pick([20, 30, 40, 50]) : ri(1, L === -3 ? 5 : 10), v = pair ? 1 : ri(0, 3), o = { expl: `${n} + ${n} = ${2 * n}` };
  if (v === 0) return num(`Quel est le double de ${n} ?`, 2 * n, { ...o, indice: `Le double, c’est deux fois : ${n} + ${n}.` }); if (v === 2) return num(`${n} + ${n} = □`, 2 * n, { ...o, indice: `C’est le double de ${n}.` });
  return v === 1 ? num(`Quelle est la moitié de ${2 * n} ?`, n, { ...o, indice: pair ? `${2 * n} = ${Math.floor(2 * n / 10) * 10} + ${2 * n % 10}. Prends la moitié de chaque morceau.` : `Partage ${2 * n} en deux parts égales.` }) : num(`Le double de □, c’est ${2 * n}.`, n, { ...o, indice: `Cherche la moitié de ${2 * n}.` });
});
R('cp_pas12', 'calcul', -3, -1, 'Ajouter ou enlever 1 ou 2', L => { const k = ri(1, 2), plus = chance(.5), a = Math.min(Math.max(nb(L), 3), 98); return trou(a, plus ? '+' : '−', k, 2, { indice: plus ? 'Continue à compter à partir de ce nombre.' : 'Compte à l’envers à partir de ce nombre.' }); });
R('cp_dix', 'calcul', -3, -1, 'Ajouter ou enlever des dizaines', L => {
  if (L === -3) { const u = ri(1, 9), v = ri(0, 3); return v === 0 ? trou(10, '+', u, 2, { indice: '10 et encore des unités.' }) : v === 1 ? trou(10 + u, '−', u, 2, { indice: 'Enlève toutes les unités : il reste la dizaine.' }) : v === 2 ? trou(10 + u, '−', 10, 2, { indice: 'Enlève la dizaine : il reste les unités.' }) : trou(u, '+', 10, 2, { indice: 'Ajoute une dizaine.' }); }
  const d = L === -2 ? 1 : ri(2, 7), plus = chance(.5), a = plus ? ri(L === -2 ? 11 : 1, Math.min(99, 99 - d * 10)) : ri(d * 10 + 1, L === -2 ? 69 : 99); return trou(a, plus ? '+' : '−', d * 10, 2, { indice: `${d * 10}, c’est ${pl(d, 'dizaine')}. Le chiffre des unités ne change pas.` });
});
R('cp_complement', 'calcul', -3, -1, 'Aller à la dizaine suivante', L => {
  if (L === -3) { const a = ri(0, 10), v = ri(0, 2); return v === 0 ? num('Combien de jetons faut-il ajouter pour remplir les 10 cases ?', 10 - a, { dessin: D.cadre(a), cle: a, indice: 'Compte les cases vides.', expl: `${a} + ${10 - a} = 10` }) : trou(a, '+', 10 - a, v === 1 ? 1 : 0, { indice: 'Utilise tes dix doigts.' }); }
  let a; do a = par(L, 0, ri(11, 59), ri(31, 99)); while (a % 10 === 0); const T = Math.ceil(a / 10) * 10, u = a % 10, v = ri(0, 2), o = { indice: `Pense à ce qui va avec ${u} pour faire 10.`, expl: `${u} + ${10 - u} = 10, donc ${a} + ${T - a} = ${T}` };
  return v === 0 ? num(`${a} + □ = ${T}`, T - a, o) : v === 1 ? num(`Combien faut-il ajouter à ${a} pour aller à ${T} ?`, T - a, o) : num(`□ + ${a} = ${T}`, T - a, o);
});
R('cp_petit', 'calcul', -2, -1, 'Ajouter un petit nombre', L => {
  let a, b; do { a = par(L, 0, ri(11, 55), ri(15, 91)); b = ri(2, 8); } while (L === -2 ? a % 10 + b > 9 : a % 10 + b < 11); const T = Math.ceil(a / 10) * 10, x = T - a;
  return trou(...(chance(.75) ? [a, '+', b] : [b, '+', a]), 2, L === -2 ? { indice: `Ajoute seulement les unités : ${a % 10} + ${b}.` } : { indice: `Va d’abord à ${T} : ajoute ${x}. Puis ajoute encore ${b - x}.`, expl: `${a} + ${x} = ${T}, puis ${T} + ${b - x} = ${a + b}` });
});
R('cp_neuf', 'calcul', -1, -1, 'Ajouter 9', () => { let a; do a = ri(12, 89); while (a % 10 < 2); return trou(a, '+', 9, 2, { indice: 'Ajoute 10, puis enlève 1.', expl: `${a} + 10 = ${a + 10}, puis ${a + 10} − 1 = ${a + 9}` }); });
R('cp_somme', 'calcul', -2, -1, 'Ajouter deux nombres', L => {
  let a, b, g = 0; do { a = ri(11, par(L, 0, 39, 75)); b = ri(11, par(L, 0, 25, 60)); } while (g++ < 300 && (a + b > par(L, 0, 59, 100) || (a % 10 + b % 10 > 9) !== (L === -1 && g % 3 > 0))); const d = a - a % 10 + b - b % 10, u = a % 10 + b % 10;
  return trou(a, '+', b, 2, { indice: `Ajoute les dizaines ensemble, puis les unités : ${a - a % 10} + ${b - b % 10}, et ${a % 10} + ${b % 10}.`, expl: `${a - a % 10} + ${b - b % 10} = ${d}\n${a % 10} + ${b % 10} = ${u}\n${d} + ${u} = ${a + b}` });
});
R('cp_moins', 'calcul', -2, -1, 'Enlever à un nombre entier de dizaines', L => { const a = par(L, 0, ri(1, 5), ri(3, 10)) * 10, b = ri(1, 9); return trou(a, '−', b, 2, { indice: `Casse une dizaine : ${a} = ${a - 10} + 10. Puis calcule 10 − ${b}.`, expl: `10 − ${b} = ${10 - b}, donc ${a} − ${b} = ${a - b}` }); });
R('cp_cible', 'calcul', -3, -1, 'Deux nombres pour une cible', L => {
  const D10 = L === -1 && chance(.4) ? 10 : 1, v = D10 > 1 ? pick([60, 70, 80, 90, 100]) : pick(par(L, [6, 7, 8, 9, 10, 10], [10, 11, 12, 13, 14, 15], [20, 20, 16, 17, 18, 19, 30])), V = v / D10, a = ri(1, Math.ceil(V / 2) - 1), e = new Set([a, V - a]); let g = 0;
  while (e.size < par(L, 4, 5, 6) && g++ < 300) { const x = ri(0, Math.min(V + 2, 22)); if (![...e].some(y => x + y === V) && 2 * x !== V) e.add(x); } const l = [...e].map(x => x * D10);
  return multi(`Touche les deux nombres qui font ${v} ensemble.`, l.map(x => ({ x: String(x), v: x, ok: false })), { cible: { op: '+', v }, indice: 'Prends un nombre et cherche son ami parmi les autres.', expl: `${a * D10} + ${(V - a) * D10} = ${v}` });
});
R('cp_vrai', 'calcul', -3, -1, 'Vérifier un calcul', L => {
  const plus = chance(.6); let a, b; if (plus) { a = par(L, ri(1, 6), ri(3, 30), ri(11, 60)); b = par(L, ri(1, 4), ri(1, 9), ri(2, 30)); } else { a = par(L, ri(4, 10), ri(8, 20), ri(20, 60)); b = par(L, ri(1, 3), ri(1, 7), ri(1, 9)); } const r = signe(a, plus ? '+' : '−', b), ok = chance(.5); let x = r; while (!ok && (x === r || x < 0)) x = r + pick(L === -3 ? [-1, 1] : [-1, 1, 10, -10]);
  return vraiFaux(`Vrai ou faux ?\n${a} ${plus ? '+' : '−'} ${b} = ${x}`, ok, { indice: 'Fais le calcul dans ta tête, puis compare.', expl: `${a} ${plus ? '+' : '−'} ${b} = ${r}` });
});
R('cp_assoc', 'calcul', -3, -1, 'Associer calculs et résultats', L => {
  const e = new Map(); while (e.size < par(L, 3, 4, 4)) { const a = ri(1, par(L, 7, 10, 10)), b = ri(1, par(L, 3, 6, 10)), t = L === -1 && chance(.3) ? 10 * ri(2, 6) : 0, plus = chance(.65), r = plus ? t + a + b : t + a; if (!e.has(r) && r <= 100) e.set(r, plus ? `${t + a} + ${b}` : `${t + a + b} − ${b}`); }
  return paires('Associe chaque calcul à son résultat.', [...e].map(([r, t]) => [t, String(r)]), { expl: [...e].map(([r, t]) => `${t} = ${r}`).join('\n') });
});

// ================= Additions et soustractions =================
R('cp_o_blocs', 'poses', -3, -1, 'Réunir des dizaines et des unités', L => {
  let a, b; do { a = par(L, ri(4, 14), ri(11, 38), ri(15, 64)); b = par(L, ri(2, 9), ri(5, 21), ri(12, 35)); } while (a + b > par(L, 20, 59, 99));
  return num(`On réunit ces cubes. Combien y en a-t-il en tout ?\n${a} + ${b} = □`, a + b, { dessin: D.deux(D.dizaines(Math.floor(a / 10), a % 10), D.dizaines(Math.floor(b / 10), b % 10)), indice: 'Compte ensemble les barres, puis ensemble les petits cubes. 10 petits cubes font une barre.', expl: `${a} + ${b} = ${a + b}` });
});
R('cp_o_enlever', 'poses', -3, -1, 'Enlever et compter ce qui reste', L => {
  if (L === -3) { const k = obj(), n = ri(4, 10), b = ri(1, n - 1); return num(`Il y a ${n} ${OB[k]}. On en enlève ${b}. Combien en reste-t-il ?`, n - b, { dessin: D.collection(n, k, { barre: b, droit: 1 }), indice: 'Compte seulement ceux qui ne sont pas barrés.', expl: `${n} − ${b} = ${n - b}` }); }
  const a = L === -2 ? ri(12, 39) : ri(31, 79), b = L === -2 ? ri(2, 9) : ri(3, 28); return num(`On enlève ${b} cubes. Combien en reste-t-il ?\n${a} − ${b} = □`, a - b, { dessin: D.dizaines(Math.floor(a / 10), a % 10), indice: a % 10 < b % 10 ? 'Il n’y a pas assez de petits cubes : casse une barre en 10 petits cubes.' : 'Enlève d’abord les petits cubes, puis les barres.', expl: `${a} − ${b} = ${a - b}` });
});
R('cp_o_dessin', 'poses', -3, -2, 'Choisir le calcul qui va avec le dessin', L => {
  const M = L === -3 ? 5 : 8; let a, b; do { a = ri(2, M); b = ri(1, M); } while (a === b); const k = obj(), m = pick(Object.keys(OB).filter(x => x !== k)), plus = chance(.6), n = a + b;
  return plus ? qcm(`Quel calcul donne le nombre d’objets en tout ?`, `${a} + ${b}`, [`${Math.max(a, b)} − ${Math.min(a, b)}`, `${a} + ${a}`, `${a} + ${b + 1}`], { dessin: D.rangees([[a, k], [b, m]]), cle: [k, m], indice: 'Compte chaque rangée. On les met ensemble : on ajoute.', expl: `${a} + ${b} = ${n}` })
    : qcm(`On enlève les objets barrés. Quel calcul montre ce qui reste ?`, `${n} − ${b}`, [`${n} + ${b}`, `${b} + ${a}`, `${n} − ${a}`], { dessin: D.collection(n, k, { barre: b, droit: 1 }), cle: k, indice: 'Compte tous les objets, puis ceux qu’on enlève.', expl: `${n} − ${b} = ${a}` });
});
R('cp_o_signe', 'poses', -3, -1, 'Les signes + et −', L => {
  const a = par(L, ri(4, 10), ri(8, 30), ri(20, 70)), b = par(L, ri(1, 4), ri(1, 8), ri(5, 20)), plus = chance(.5); return fixe(`Quel signe a disparu ?\n${a} □ ${b} = ${plus ? a + b : a - b}`, ['+', '−'], plus ? 0 : 1, { indice: 'Le résultat est-il plus grand ou plus petit que le premier nombre ?', expl: `${a} ${plus ? '+' : '−'} ${b} = ${plus ? a + b : a - b}` });
});
R('cp_o_egal', 'poses', -3, -1, 'Le signe =', L => {
  let a, b, x; do { a = ri(2, par(L, 6, 9, 20)); b = ri(1, par(L, 4, 8, 10)); x = ri(1, a + b - 1); } while (x === a || x === b && L > -3); if (L === -3 || chance(.3)) return num(`${a} + ${b} = ${b} + □`, a, { indice: 'On peut changer l’ordre des nombres dans une addition.', expl: `${a} + ${b} = ${b} + ${a}` });
  return num(`${a} + ${b} = ${x} + □`, a + b - x, { indice: `Des deux côtés du signe =, il faut le même résultat. Calcule d’abord ${a} + ${b}.`, expl: `${a} + ${b} = ${a + b} et ${x} + ${a + b - x} = ${a + b}` });
});
R('cp_o_trois', 'poses', -3, -1, 'Ajouter trois nombres', L => {
  let l; do l = suite(3, () => ri(1, par(L, 5, 9, 10))); while (somme(l) > par(L, 10, 20, 30)); if (L > -3 && chance(.5)) { const a = ri(1, 9); l = melange([a, 10 - a, ri(1, par(L, 0, 9, 10))]); } if (L === -1 && chance(.4)) l = melange([ri(2, 5) * 10, ri(1, 3) * 10, ri(2, 9)]);
  return num(`${l.join(' + ')} = □`, somme(l), { indice: 'Cherche deux nombres faciles à mettre ensemble : tu peux commencer par eux.', expl: `${l.join(' + ')} = ${somme(l)}` });
});
R('cp_o_envers', 'poses', -2, -1, 'L’addition et la soustraction sont liées', L => {
  const a = par(L, 0, ri(3, 12), ri(11, 60)), b = par(L, 0, ri(2, 8), ri(5, 35)), s = a + b; if (a === b) return trou(a, '+', b, 2, { indice: `C’est le double de ${a}.` });
  return chance(.6) ? num(`On sait que ${a} + ${b} = ${s}.\nCombien font ${s} − ${b} ?`, a, { indice: 'Enlever, c’est le contraire d’ajouter.', expl: `${s} − ${b} = ${a}` }) : num(`On sait que ${s} − ${a} = ${b}.\nCombien font ${b} + ${a} ?`, s, { indice: 'Ajouter, c’est le contraire d’enlever.', expl: `${b} + ${a} = ${s}` });
});
R('cp_o_fois', 'poses', -2, -1, 'Le mot « fois »', L => {
  const n = ri(2, L === -2 ? 4 : 5), k = L === -1 && chance(.3) ? pick([10, 20]) : ri(2, Math.min(9, Math.floor(30 / n))), T = n * k, l = suite(n, () => k).join(' + '), v = ri(0, 2), pet = k < 10 ? { dessin: D.groupes(suite(n, () => k), obj()) } : {};
  if (T > 100) return num(`${k} + ${k} = □`, 2 * k, { indice: 'Ajoute les dizaines.', expl: `${k} + ${k} = ${2 * k}` });
  return v === 0 ? num(`${l}, c’est □ fois ${k}.`, n, { ...pet, indice: `Combien de fois vois-tu le nombre ${k} ?`, expl: `Il y a ${n} fois le nombre ${k}.` }) : num(v === 1 ? `Combien font ${n} fois ${k} ?` : `${l} = □`, T, { ...pet, indice: `${n} fois ${k}, c’est ${l}.`, expl: `${l} = ${T}` });
});
R('cp_o_sauts', 'poses', -2, -1, 'Calculer en deux étapes', L => {
  let a, b; do { a = par(L, 0, ri(6, 29), ri(26, 88)); b = ri(3, 9); } while (a % 10 + b < 11 || a % 10 === 0); const T = Math.ceil(a / 10) * 10, x = T - a, y = b - x, v = ri(0, 2);
  return num(v === 0 ? `Pour calculer ${a} + ${b}, on fait deux sauts. Où arrive-t-on ?` : v === 1 ? `Pour faire ${a} + ${b}, on passe par ${T}. Combien vaut le deuxième saut ?` : `Pour faire ${a} + ${b}, on passe d’abord par la dizaine. Quel nombre est caché ?`, v === 0 ? a + b : v === 1 ? y : T, { dessin: D.sauts([a, v === 2 ? '?' : T, v === 0 ? '?' : a + b], [`+${x}`, v === 1 ? '?' : `+${y}`]), indice: `${b} = ${x} + ${y}`, expl: `${a} + ${x} = ${T}\n${T} + ${y} = ${a + b}` });
});
R('cp_o_pose', 'poses', -1, -1, 'Addition posée', () => {
  let l; do l = chance(.3) ? [ri(11, 58), ri(3, 9), ri(11, 56)] : [ri(14, 78), chance(.25) ? ri(3, 9) : ri(11, 67)]; while (somme(l) > 100 || somme(l) < 30); if (l.length === 2) l.sort((a, b) => b - a);
  return { type: 'cases', t: 'Calcule cette addition.', op: '+', lignes: l.map(String), res: String(somme(l)), cle: l, indice: 'Commence à droite, par les unités. Avec 10 unités, on fait une dizaine : c’est la retenue.', expl: `${l.join(' + ')} = ${somme(l)}` };
});
R('cp_o_aligne', 'poses', -1, -1, 'Bien poser une addition', () => {
  let a; do a = ri(12, 89); while (a % 11 === 0 || a % 10 === 0); const b = ri(2, 9), z = String(a).split('').reverse().join(''), c = melange([['+', String(a), String(b)], ['+', String(a), b + ' '], ['+', z, String(b)], ['−', String(a), String(b)]]);
  return { type: 'choix', t: `Quelle opération est bien posée pour calculer ${a} + ${b} ?`, choix: c.map(([o, x, y]) => D.posee(o, [x, y])), bon: c.findIndex(([o, x, y]) => o === '+' && x === String(a) && y === String(b)), images: true, sol: '', cle: [a, b], indice: 'Les unités vont sous les unités, à droite. Regarde aussi le signe.', expl: `${b}, ce sont des unités : on l’écrit sous le ${a % 10}.` };
});

// ================= Doubles, moitiés, partages =================
R('cp_f_moitie', 'fractions', -3, -1, 'Partager en deux parts égales', L => {
  const k = obj(), n = 2 * par(L, ri(1, 5), ri(3, 9), ri(6, 10)), [e, f] = enfants(2), v = ri(0, 2);
  return num([`${e.n} et ${f.n} se partagent ces ${n} ${OB[k]}. Chacun en a autant. Combien en a chaque enfant ?`, `On fait deux parts égales avec ces ${n} ${OB[k]}. Combien y en a-t-il dans chaque part ?`, `Quelle est la moitié de ${n} ? Aide-toi du dessin.`][v], n / 2, { dessin: D.collection(n, k, { col: n > 10 ? 6 : 5, droit: 1 }), cle: k, indice: 'Donne un objet à l’un, un objet à l’autre, et recommence.', expl: `${n / 2} + ${n / 2} = ${n}` });
});
R('cp_f_double', 'fractions', -3, -1, 'Prendre le double', L => {
  const k = obj(), n = par(L, ri(2, 6), ri(3, 9), ri(5, 10)), [e, f] = enfants(2); return num(pick([`Voici les ${OB[k]} ${de(e.n)}. ${f.n} en a le double. Combien ${f.n} en a-t-${f.il} ?`, `Pi veut le double de ces ${OB[k]}. Combien lui en faut-il ?`]), 2 * n, { dessin: D.collection(n, k, { droit: 1 }), cle: [k, n], indice: 'Le double, c’est deux fois le même nombre.', expl: `${n} + ${n} = ${2 * n}` });
});
R('cp_f_juste', 'fractions', -3, -1, 'Reconnaitre un partage égal', L => {
  const k = obj(), g = ri(2, par(L, 3, 4, 5)), n = ri(2, par(L, 4, 6, 8)), ok = chance(.5), l = suite(g, () => n); if (!ok) { const i = ri(0, g - 1); l[i] += pick(n > 1 ? [-1, 1] : [1]); } return fixe('Est-ce que toutes les parts sont égales ?', ['Oui', 'Non'], ok ? 0 : 1, { dessin: D.groupes(l, k), cle: [k, l.join()], indice: 'Compte ce qu’il y a dans chaque part.', expl: ok ? `Il y a ${n} objets dans chaque part.` : `Dans les parts, on compte ${l.join(', ')} : ce n’est pas égal.` });
});
R('cp_f_partage', 'fractions', -3, -1, 'Problème de partage', L => {
  const n = L === -3 ? 2 : ri(2, par(L, 0, 4, 5)), q = ri(2, par(L, 5, Math.floor(20 / n), Math.floor(30 / n))), T = n * q, k = obj(), [e] = enfants(1);
  const t = pick([`${n} enfants se partagent ${T} images. Chacun en a autant. Combien d’images a chaque enfant ?`, `${e.n} range ${T} crayons dans ${n} pots. Il y en a autant dans chaque pot. Combien de crayons met-${e.il} dans chaque pot ?`, `Pi partage ${T} ${OB[k]} entre ${n} amis. Chacun en a autant. Combien en a chaque ami ?`, `${e.n} coupe un ruban de ${T} perles en ${n} morceaux pareils. Combien de perles y a-t-il dans chaque morceau ?`]);
  return num(t, q, { schema: D.groupes(suite(n, () => q), t.includes(OB[k]) ? k : 'jeton'), indice: 'Distribue un par un, à tour de rôle, jusqu’au bout.', expl: `${suite(n, () => q).join(' + ')} = ${T}` });
});
R('cp_f_paquets', 'fractions', -3, -1, 'Combien de paquets ?', L => {
  const q = ri(2, par(L, 3, 5, 10)), n = ri(2, Math.min(par(L, 3, 5, 8), Math.floor(par(L, 10, 20, 30) / q))), T = n * q, k = obj(), [e] = enfants(1);
  const t = pick([`Il y a ${T} œufs. On met ${q} œufs dans chaque boite. Combien de boites faut-il ?`, `La maitresse fait des équipes de ${q} enfants. Il y a ${T} enfants. Combien d’équipes y a-t-il ?`, `${e.n} a ${T} fleurs. ${Il(e)} fait des bouquets de ${q} fleurs. Combien de bouquets fait-${e.il} ?`, `On range ${T} ${OB[k]} par paquets de ${q}. Combien de paquets y a-t-il ?`]);
  return num(t, n, { ...(T <= 21 ? { dessin: D.collection(T, t.includes(OB[k]) ? k : 'jeton', { droit: 1, col: T > 10 ? 7 : 5 }) } : {}), indice: `Entoure des groupes de ${q} et compte les groupes.`, expl: `${suite(n, () => q).join(' + ')} = ${T}. Il y a ${n} fois ${q}.` });
});
R('cp_f_groupes', 'fractions', -3, -1, 'Combien en tout dans les groupes ?', L => {
  const n = ri(2, par(L, 3, 4, 5)), q = ri(2, Math.floor(par(L, 9, 20, 30) / n)), k = pick(['étoile', 'coquillage', 'crabe']), c = pick(['paquets', 'sacs', 'filets', 'seaux']); if (q > 9) return num(`Il y a ${n} ${c} de ${q} ${OB[k]}. Combien y en a-t-il en tout ?`, n * q, { indice: `C’est ${n} fois ${q}.`, expl: `${suite(n, () => q).join(' + ')} = ${n * q}` });
  return num(pick([`Il y a ${n} ${c} de ${q} ${OB[k]}. Combien y en a-t-il en tout ?`, `Combien y a-t-il ${de(OB[k])} en tout ?`, `Combien font ${n} fois ${q} ? Aide-toi du dessin.`]), n * q, { dessin: D.groupes(suite(n, () => q), k), cle: [k, n, q], indice: `Ajoute les groupes un par un : ${q}, puis encore ${q}…`, expl: `${suite(n, () => q).join(' + ')} = ${n * q}` });
});
R('cp_f_colorie', 'fractions', -3, -1, 'Colorier la moitié ou le double', L => {
  const v = ri(0, 2); let p, n, t, i; if (v < 1) { p = pick(par(L, [2, 4, 6, 8, 10], [8, 10, 12, 16], [12, 16, 20])); n = p / 2; t = 'Colorie la moitié des cases.'; i = 'Il doit y avoir autant de cases coloriées que de cases blanches.'; } else if (v === 1) { const x = ri(1, par(L, 4, 6, 8)); p = [4, 6, 8, 10, 12, 16, 20].find(y => y > 2 * x); n = 2 * x; t = `Colorie le double de ${pl(x, 'case')}.`; i = `Le double de ${x}, c’est ${x} + ${x}.`; } else { const a = ri(2, 3), b = ri(2, par(L, 3, 4, 5)); p = [8, 10, 12, 16, 20].find(y => y > a * b); n = a * b; t = `Colorie ${a} fois ${b} cases.`; i = `${a} fois ${b}, c’est ${suite(a, () => b).join(' + ')}.`; }
  return { type: 'colorie', t, forme: p < 9 && chance(.4) ? 'bande' : 'grille', parts: p, n, cle: p, sol: pl(n, 'case'), indice: i, expl: v < 1 ? `${n} + ${n} = ${p}` : `Il faut colorier ${pl(n, 'case')}.` };
});
R('cp_f_pair', 'fractions', -2, -1, 'Peut-on partager en deux ?', L => { const n = ri(4, par(L, 0, 20, 40)), ok = n % 2 === 0, o = pick(['billes', 'images', 'bonbons', 'cerises', 'cartes', 'gommettes']); return fixe(`Deux enfants veulent se partager ${n} ${o}. Peuvent-ils en avoir autant l’un que l’autre, sans rien laisser ?`, ['Oui', 'Non'], ok ? 0 : 1, { indice: 'Fais des groupes de 2. Est-ce qu’il en reste à la fin ?', expl: ok ? `${n / 2} + ${n / 2} = ${n}` : `Chacun en a ${(n - 1) / 2} et il en reste 1.` }); });
R('cp_f_manque', 'fractions', -2, -1, 'Compléter des parts égales', L => { const k = obj(), g = ri(2, 4), n = ri(3, par(L, 0, 6, 9)), m = ri(1, n - 1), l = [...suite(g - 1, () => n), n - m]; return num(`Toutes les parts doivent avoir ${n} ${OB[k]}. Combien en manque-t-il dans la dernière ?`, m, { dessin: D.groupes(l, k), cle: [k, l.join()], indice: 'Compte ce qu’il y a déjà dans la dernière part.', expl: `${n - m} + ${m} = ${n}` }); });

// ================= La monnaie : des euros entiers, jusqu'à 100 € =================
const PI = L => par(L, [1, 2, 5], [1, 2, 5, 10], [1, 2, 5, 10, 20, 50]).map(x => x * 100);
const bourse = (L, max) => { const P = PI(L); let b; do b = suite(ri(par(L, 2, 3, 3), par(L, 5, 6, 7)), () => pick(P)); while (somme(b) > max * 100); return b; };
const eur = b => somme(b) / 100, ajoute = b => [...b].sort((x, y) => y - x).map(x => x / 100).join(' + ');
R('cp_m_compter', 'tresor', -3, -1, 'Compter une somme d’argent', L => { const b = bourse(L, par(L, 15, 59, 100)); return num(pick(['Combien d’euros y a-t-il ?', 'Combien d’argent y a-t-il dans ce portemonnaie ?']), eur(b), { ap: '€', dessin: D.monnaie(b), cle: [...b].sort().join(), indice: 'Commence par la plus grande valeur. Regarde le nombre écrit sur chaque pièce.', expl: `${ajoute(b)} = ${eur(b)}` }); });
R('cp_m_payer', 'tresor', -3, -1, 'Donner la bonne somme', L => {
  let pi = PI(L), m, sans = L > -3 && chance(.35); if (sans) pi = pi.filter(x => x !== 100); do m = ri(par(L, 2, 6, 21), par(L, 14, 49, 99)) * 100; while (!rendu(m, pi) || rendu(m, pi).length > 12); const o = pick(['', '', `Ce jouet coute ${m / 100} €. `, `Ce livre coute ${m / 100} €. `, `Pi doit payer ${m / 100} €. `]);
  return { type: 'monnaie', t: `${o}Donne exactement ${m / 100} €.${sans ? '\nIl n’y a plus de pièces de 1 € !' : ''}`, montant: m, pieces: pi, cle: [m, pi.join()], sol: '', indice: 'Commence par la plus grande valeur qui ne dépasse pas la somme.', expl: `Par exemple : ${rendu(m, pi).map(x => x / 100).join(' + ')} = ${m / 100}` };
});
R('cp_m_plus', 'tresor', -3, -1, 'Comparer deux sommes d’argent', L => { let a, b; do { a = bourse(L, par(L, 15, 59, 100)); b = bourse(L, par(L, 15, 59, 100)); } while (somme(a) === somme(b)); const [e, f] = enfants(2), p = chance(.7); return fixe(`Qui a le ${p ? 'plus' : 'moins'} d’argent ?`, [e.n, f.n], (somme(a) > somme(b)) === p ? 0 : 1, { dessin: D.monnaie(a, e.n) + D.monnaie(b, f.n), cle: [a.join(), b.join()], indice: 'Ne compte pas les pièces : regarde combien elles valent.', expl: `${e.n} a ${eur(a)} € et ${f.n} a ${eur(b)} €.` }); });
R('cp_m_trouver', 'tresor', -3, -1, 'Trouver la somme demandée', L => { const l = [], M = par(L, 15, 59, 100); while (l.length < 4) { const b = bourse(L, M); if (b.length < 6 && !l.some(x => somme(x) === somme(b))) l.push(b); } const i = ri(0, 3); return { type: 'choix', t: `Touche le groupe qui fait ${eur(l[i])} €.`, choix: l.map(b => D.monnaie(b)), bon: i, images: true, sol: '', cle: l.map(b => b.join()).join('/'), indice: 'Compte chaque groupe en commençant par la plus grande valeur.', expl: `${ajoute(l[i])} = ${eur(l[i])}` }; });
R('cp_m_echange', 'tresor', -3, -1, 'Échanger des pièces et des billets', L => {
  const T = L === -3 ? [[1, 2], [1, 5], [2, 10], [5, 10], [1, 10]] : L === -2 ? [[1, 10], [2, 10], [5, 10], [5, 20], [10, 20], [10, 50], [10, 30], [10, 40], [2, 20], [5, 30]] : [[10, 100], [20, 100], [50, 100], [10, 60], [10, 70], [10, 80], [10, 90], [20, 40], [20, 60], [20, 80], [5, 50], [5, 20], [2, 20], [5, 40]], [p, m] = pick(T), n = m / p, nom = p > 2 ? 'billets' : 'pièces';
  return chance(.5) ? num(`Combien faut-il de ${nom} de ${p} € pour avoir ${m} € ?`, n, { indice: `Compte de ${p} en ${p} jusqu’à ${m}.`, expl: `${n} ${nom} de ${p} €, cela fait ${m} €.` }) : num(`Pi a ${n} ${nom} de ${p} €. Combien d’euros a-t-il ?`, m, { ap: '€', ...(n < 11 ? { dessin: D.monnaie(suite(n, () => p * 100)) } : {}), indice: `Compte de ${p} en ${p}.`, expl: `${n} fois ${p}, cela fait ${m}.` });
});
const ART = [['ballon', 5, 15], ['livre', 4, 18], ['puzzle', 6, 20], ['peluche', 7, 25], ['corde', 3, 8], ['jeu', 9, 30], ['billes', 2, 6], ['stylo', 1, 5], ['robot', 12, 40], ['poupée', 9, 30], ['vélo', 60, 95], ['cartable', 25, 45], ['gomme', 1, 3], ['cahier', 2, 6], ['raquette', 11, 35], ['toupie', 2, 9], ['voiture', 4, 16], ['lampe', 12, 38]];
const article = max => { const [n, a, b] = pick(ART.filter(x => x[1] < max)); return [n, ri(a, Math.min(b, max))]; };
const deuxArt = (n, max) => { const l = []; while (l.length < n) { const a = article(max); if (!l.some(x => x[0] === a[0] || x[1] === a[1])) l.push(a); } return l; };
R('cp_m_prix', 'tresor', -3, -1, 'Plus cher, moins cher', L => { const l = deuxArt(3, par(L, 15, 59, 99)), v = chance(.6), b = [...l].sort((x, y) => v ? y[1] - x[1] : x[1] - y[1])[0]; return fixe(`Qu’est-ce qui coute le ${v ? 'plus' : 'moins'} cher ?`, l.map(x => x[0]), l.indexOf(b), { dessin: D.prix(l), cle: l.join(), indice: `Le ${v ? 'plus cher a le plus grand' : 'moins cher a le plus petit'} prix.`, expl: `Le prix le plus ${v ? 'grand' : 'petit'} est ${b[1]} €.` }); });
R('cp_m_achat', 'tresor', -3, -1, 'Acheter plusieurs objets', L => { let l; do l = deuxArt(L === -1 && chance(.35) ? 3 : 2, par(L, 8, 35, 60)); while (somme(l.map(x => x[1])) > par(L, 12, 59, 100)); const p = l.map(x => x[1]), [e] = enfants(1); return num(`${e.n} achète tout. Combien paie-t-${e.il} ?`, somme(p), { ap: '€', dessin: D.prix(l), cle: l.join(), indice: 'On met les prix ensemble : on les ajoute.', expl: `${p.join(' + ')} = ${somme(p)}` }); });
R('cp_m_rendre', 'tresor', -3, -1, 'Rendre la monnaie', L => { const b = pick(par(L, [5, 10, 10], [10, 20, 20], [20, 50, 50, 100])), p = L === -1 && b === 100 ? ri(2, 9) * 10 : ri(b === 50 ? 31 : 1, b - 1), [e] = enfants(1), o = pick(['un livre', 'un jeu', 'un gâteau', 'une peluche', 'un ballon', 'un puzzle', 'des billes', 'un bouquet']); return num(pick([`${e.n} achète ${o} à ${p} €. ${Il(e)} donne ${b} €. Combien doit-on lui rendre ?`, `${maj(o)} coute${/^des/.test(o) ? 'nt' : ''} ${p} €. ${e.n} paie avec un billet de ${b} €. Combien lui rend-on ?`]), b - p, { ap: '€', indice: `Avance de ${p} jusqu’à ${b}.`, expl: `${p} + ${b - p} = ${b}, donc on rend ${b - p} €.` }); });
R('cp_m_reste', 'tresor', -3, -1, 'Dépenser et compter ce qui reste', L => { const a = par(L, ri(4, 10), ri(12, 39), ri(30, 99)), b = par(L, ri(1, a - 1), ri(2, 9), ri(5, 25)), [e] = enfants(1), o = pick(['un livre', 'un gouter', 'un jeu', 'une bande dessinée', 'une balle', 'un crayon magique', 'un masque']); return num(`${e.n} a ${a} €. ${Il(e)} achète ${o} à ${b} €. Combien lui reste-t-il ?`, a - b, { ap: '€', schema: D.schema(`${a} €`, [{ t: `${b} €`, v: b }, { t: '?', v: a - b }]), indice: `${Il(e)} dépense de l’argent : ${e.il} en a moins après.`, expl: `${a} − ${b} = ${a - b}` }); });
R('cp_m_assez', 'tresor', -2, -1, 'Ai-je assez d’argent ?', L => { let b, p; do { b = bourse(L, par(L, 15, 59, 100)); p = article(par(L, 15, 55, 95)); } while (Math.abs(eur(b) - p[1]) > 15 || eur(b) === p[1]); const ok = eur(b) > p[1]; return fixe('A-t-on assez d’argent pour acheter cet objet ?', ['Oui', 'Non'], ok ? 0 : 1, { dessin: `<div class="achat">${D.prix([p])}${D.monnaie(b)}</div>`, cle: [p.join(), b.join()], indice: 'Compte l’argent, puis compare avec le prix.', expl: `On a ${eur(b)} € et il faut ${p[1]} €.` }); });
