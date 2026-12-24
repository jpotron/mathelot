// Vérifie toutes les questions : node outils/verifier.mjs [essais] [domaine] — ajouter « lire » pour en imprimer.
import { RECETTES, fabriquer, DOMAINES, PALIER_MIN, PALIER_MAX } from '../js/moteur.js';
import { corrige, juste, reponse, lire } from '../js/base.js';
import { semer, parole, html } from '../js/outils.js';
import { spawn } from 'node:child_process'; import { availableParallelism } from 'node:os';
// Sans domaine : un processus par domaine, sans occuper tous les cœurs.
if (!process.argv[3]) {
  const file = DOMAINES.map(d => d.id), sorties = {}; let echec = 0;
  const un = async () => { for (let d; d = file.shift();) await new Promise(f => { let t = ''; const e = spawn(process.execPath, [process.argv[1], process.argv[2] || '150', d]); e.stdout.on('data', x => t += x); e.stderr.on('data', x => t += x); e.on('close', c => { sorties[d] = t; if (c) echec = 1; f(); }); }); };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(4, availableParallelism() - 1)) }, un)); for (const d of DOMAINES) console.log(sorties[d.id].trim()); console.log(echec ? 'DES PROBLÈMES' : 'TOUT EST BON'); process.exit(echec);
}
const N = +process.argv[2] || 150, dom = process.argv[3], voir = process.argv.includes('lire'); semer(+process.env.GRAINE || 7);
const pb = new Map(), dire = (id, m, q) => { const k = id + ' | ' + m; if (!pb.has(k)) pb.set(k, [0, q]); pb.get(k)[0]++; };
// Petit calculateur indépendant du jeu : + − × ÷ ( ) et fractions.
const val = t => {
  const e = t.replace(/[\s\u202f]/g, '').replace(/,/g, '.').replace(/⟦(\d+)\/(\d+)⟧/g, '($1/$2)').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'); if (!e || !/^[\d.+\-*/()]+$/.test(e) || /\d\(|\)\d/.test(e)) return null; let i = 0;
  const atome = () => { if (e[i] === '(') { i++; const x = plus(); if (e[i++] !== ')') throw 0; return x; } if (e[i] === '-') { i++; return -atome(); } const m = /^\d+(\.\d+)?/.exec(e.slice(i)); if (!m) throw 0; i += m[0].length; return +m[0]; };
  const fois = () => { let x = atome(); while (e[i] === '*' || e[i] === '/') { const o = e[i++], y = atome(); x = o === '*' ? x * y : x / y; } return x; }, plus = () => { let x = fois(); while (e[i] === '+' || e[i] === '-') { const o = e[i++], y = fois(); x = o === '+' ? x + y : x - y; } return x; };
  const x = plus(); if (i < e.length) throw 0; return x;
};
const proche = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a)); let total = 0, calculs = 0; const varie = {};
const LMAX = +(process.env.LMAX ?? PALIER_MAX);                      // LMAX=-1 : seulement le CP
for (const r of RECETTES.filter(r => !dom || r.dom === dom)) for (let L = r.min; L <= Math.min(r.max, LMAX); L++) {
  const vus = new Set();
  for (let k = 0; k < N; k++) {
    let q; try { q = fabriquer(r, L); } catch (e) { dire(r.id, 'ERREUR ' + e.message, { L }); continue; } total++; vus.add(q.id);
    const tout = [q.t, q.indice, q.expl, reponse(q), q.dessin || '', q.schema || '', ...(q.choix || []), ...(q.items || []).map(x => x.x), ...(q.paires || []).flat()].join(' ¤ ');
    if (/undefined|NaN|null|\[object|Infinity|\de[-+]\d/.test(tout)) dire(r.id, 'texte abimé', q);
    if (!juste(q, corrige(q))) dire(r.id, 'la correction est refusée', q);
    if (!q.indice && q.type !== 'paires') dire(r.id, 'pas d’indice', q); if (q.expl == null) dire(r.id, 'pas d’explication', q);
    if (q.type === 'choix') { if (new Set(q.choix).size !== q.choix.length) dire(r.id, 'choix en double', q); if (q.choix.length < 2 || q.bon < 0) dire(r.id, 'choix insuffisants', q); if (!q.fixe && !q.images && q.choix.length < 3) dire(r.id, 'moins de 3 choix', q); const v = q.choix.map(x => { try { return val(String(x)); } catch { return null; } }); if (!/intrus|calcul|représente|lit|coloriée|grandeur|remplace/.test(q.t) && v[q.bon] != null) v.forEach((x, i) => { if (i !== q.bon && x != null && proche(x, v[q.bon])) dire(r.id, 'deux bonnes réponses', q); }); }
    if (q.type === 'saisie') for (const c of q.champs) { if (!(c.rep >= 0)) dire(r.id, 'réponse négative', q); if (!q.frac && String(c.rep).length > 12) dire(r.id, 'réponse trop longue', q); if ((String(c.rep).split('.')[1] || '').length > 4) dire(r.id, 'trop de décimales', q); }
    if (q.type === 'cases' && (q.res.length > 9 || /-/.test(q.res))) dire(r.id, 'résultat impossible', q);
    if (q.type === 'multi') { if (!q.cible && !q.items.some(x => x.ok)) dire(r.id, 'aucune bonne case', q); if (new Set(q.items.map(x => x.x)).size !== q.items.length) dire(r.id, 'cases en double', q); if (q.cible) { let n = 0; q.items.forEach((_, i) => q.items.forEach((__, j) => { if (j > i && juste(q, [i, j])) n++; })); if (n !== 1) dire(r.id, n + ' solutions', q); } }
    if (q.type === 'ordre') { if (new Set(q.items.map(x => x.x)).size !== q.items.length || new Set(q.items.map(x => x.v)).size !== q.items.length) dire(r.id, 'éléments égaux', q); if (q.items.length < 3) dire(r.id, 'trop peu d’éléments', q); }
    if (q.type === 'paires' && (q.paires.length < 3 || new Set(q.paires.map(x => x[0])).size < q.paires.length || new Set(q.paires.map(x => x[1])).size < q.paires.length)) dire(r.id, 'paires douteuses', q);
    if (q.type === 'grille' && q.sol.some(i => i < 0 || i >= q.w * q.h || q.rempli.includes(i))) dire(r.id, 'grille hors limites', q);
    if (q.type === 'monnaie' && corrige(q) == null) dire(r.id, 'somme impossible', q);
    // Contre-calcul indépendant : toute ligne « … = … » de l'énoncé et de l'explication doit être vraie.
    const lignes = [...q.expl.split(/\n|\. |, puis |, donc | et | : /)]; if (q.type === 'saisie' && q.champs.length === 1 && /□/.test(q.t)) lignes.push(...q.t.split('\n').filter(x => x.includes('□') && x.includes('=')).map(x => x.replace('□', String(q.champs[0].rep).replace('.', ',')))); if (q.frac && /□/.test(q.t)) lignes.push(...q.t.split('\n').filter(x => x.includes('=')).map(x => x.replace('□', `⟦${q.champs[0].rep}/${q.champs[1].rep}⟧`)));
    if (q.type === 'saisie' && /[=<>] /.test(q.t) === false && q.champs.length === 1) { /* énoncé en mots : l'explication fait foi */ }
    for (const l of lignes) { if (!l.includes('=')) continue; const m = l.replace(/[.\s]+$/, '').split('=').map(x => { try { return val(x.trim()); } catch { return null; } }); if (m.length > 1 && m.every(x => x != null)) { calculs++; if (!m.every(x => proche(x, m[0]))) dire(r.id, 'égalité fausse : ' + l, q); } }
    if (q.type === 'choix' && q.fixe && q.choix.join('') === '<=>') { const [a, b] = q.t.split('\n')[1].split('□').map(x => val(x.trim())); if (a != null && b != null) { calculs++; if ((a < b - 1e-9 ? 0 : a > b + 1e-9 ? 2 : 1) !== q.bon) dire(r.id, 'mauvais signe', q); } }
    html(q.t); if (/[×÷−□€⟦]/.test(parole(q.t))) dire(r.id, 'lecture à voix haute', q);
    if (voir && k < (+process.env.COMBIEN || 1) && (L === r.min || L === r.max || L === Math.floor((r.min + r.max) / 2))) console.log(`[${r.id} ${L}] ${q.t.replace(/\n/g, ' / ')}${q.choix && !q.images ? ' {' + q.choix.join(' | ') + '}' : ''}${q.items ? ' {' + q.items.map(x => x.x).join(' | ') + '}' : ''} → ${reponse(q).replace(/<span class="fr"><i>(.*?)<\/i><i>(.*?)<\/i><\/span>/g, '$1/$2')} § ${q.expl.replace(/\n/g, ' / ')}`);
  }
  varie[`${r.dom} ${L}`] = (varie[`${r.dom} ${L}`] || 0) + vus.size;
}
if (!voir) { console.log(`${RECETTES.length} modèles, ${total} questions fabriquées, ${calculs} calculs recontrôlés.`); console.log(dom.padEnd(10), Array.from({ length: PALIER_MAX - PALIER_MIN + 1 }, (_, i) => String(varie[`${dom} ${i + PALIER_MIN}`] || 0).padStart(6)).join('')); }
for (const [k, [n, q]] of pb) console.log(`✗ ${k} (${n}×)\n    L${q.L} ${q.t || ''} → ${JSON.stringify(q.choix && !q.images ? [q.choix, q.bon] : q.champs || q.items || q.res || q.montant || q.sol || q.paires || '')} § ${q.expl || ''}`);
console.log(pb.size ? `${pb.size} problèmes` : 'Aucun problème.'); process.exitCode = pb.size ? 1 : 0;
