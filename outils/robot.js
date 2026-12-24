// Joue tout seul dans la page, avec de vrais clics, pour vérifier l'interface. À lancer depuis la console du navigateur :
//   (await import('/outils/robot.js')).jouer(questions, tauxErreurs)   ou   .chaque(classe)   pour voir passer chaque modèle une fois.
import { actif, sauver, etat } from '../js/sauvegarde.js';
import { corrige, juste, lire } from '../js/base.js';
import { html, fmt } from '../js/outils.js';
import { RECETTES, fabriquer, nouveauVoyage } from '../js/moteur.js';
const pause = ms => new Promise(f => setTimeout(f, ms)), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const taper = async t => { for (const c of t) $$('.touche').find(b => (b.getAttribute('aria-label') === (c === ',' ? 'Virgule' : c))).click(); };
const pointer = (e, type, x, y) => e.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, bubbles: true, pointerId: 1, buttons: 1 }));
const nu = h => { const d = document.createElement('div'); d.innerHTML = h; return d.innerHTML; };
export const repondre = async (q, r = corrige(q)) => {
  switch (q.type) {
    case 'choix': $$('.choix button')[r].click(); break;
    case 'saisie': { const c = $$('.champ'); for (let i = 0; i < c.length; i++) { c[i].click(); await taper(String(r[i]).replace(/\s|\u202f/g, '')); } break; }
    case 'cases': await taper([...r].reverse().filter(x => x !== ',').join('')); break;
    case 'ordre': for (const i of r) $$('.etiquette')[i].click(); break;
    case 'multi': for (const i of r) $$('.etiquette')[i].click(); break;
    case 'droite': { const b = $(`.cran[data-i="${r}"]`).getBoundingClientRect(); pointer($('.touchable'), 'pointerdown', b.x + b.width / 2, b.y + b.height / 2); break; }
    case 'colorie': for (const i of r) $(`.part[data-i="${i}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })); break;
    case 'grille': for (const i of r) $(`.case[data-i="${i}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })); break;
    case 'monnaie': for (const v of r) $$('.bac .sou')[[...q.pieces].sort((a, b) => b - a).indexOf(v)].click(); break;
    case 'horloge': { const [, hp, mm, mp] = $$('.reglettes .rond'), clic = b => { pointer(b, 'pointerdown', 0, 0); pointer(b, 'pointerup', 0, 0); }; let h = q.depart[0]; const H = (r.h % 12) || 12; while (h !== H) { clic(hp); h = h % 12 + 1; } for (let m = 0; m < r.m; m += q.pas) clic(mp); break; }
    case 'paires': for (const [a, b] of q.paires) { const l = $$('.paires .etiquette'), A = l.filter((_, i) => i % 2 === 0).find(e => !e.disabled && e.firstChild.innerHTML === nu(html(a))), B = l.filter((_, i) => i % 2).find(e => !e.disabled && e.firstChild.innerHTML === nu(html(b))); A.click(); B.click(); } await pause(280); break;
  }
};
const faux = q => { const r = corrige(q); switch (q.type) { case 'choix': return (r + 1) % q.choix.length; case 'saisie': return r.map((x, i) => i ? x : fmt(lire(x) + 1)); case 'cases': return r.map((x, i) => i === r.length - 1 ? String((+x + 1) % 10) : x); case 'ordre': return [...r].reverse(); case 'multi': return [q.items.findIndex((x, i) => !x.ok && !r.includes(i)), ...r.slice(1)].filter((x, i, t) => x >= 0 && t.indexOf(x) === i); case 'droite': return r ? r - 1 : 1; case 'colorie': return [0, ...(q.n === 1 ? [1] : [])]; case 'grille': return [q.rempli.length ? q.sol[0] : (q.sol[0] + 1) % (q.w * q.h)]; case 'monnaie': return [Math.min(...q.pieces)]; case 'horloge': return { h: r.h + 1, m: r.m }; default: return r; } };
const mesure = (q, bilan) => {
  const f = $('.feuillet'), B = f.getBoundingClientRect(); if (f.scrollWidth > f.clientWidth + 1) bilan.large.add(`${q.recette} (${f.scrollWidth - f.clientWidth}px)`); if (f.scrollHeight > f.clientHeight + 2) { const k = q.recette; bilan.haut[k] = Math.max(bilan.haut[k] || 0, f.scrollHeight - f.clientHeight); }
  for (const e of f.querySelectorAll('button')) { const b = e.getBoundingClientRect(); if (b.width && (b.right > B.right + 1 || b.left < B.left - 1)) bilan.large.add(q.recette + ' bouton'); if (b.width && !e.closest('.retenues') && Math.min(b.width, b.height) < 36) bilan.petit.add(`${q.recette} ${Math.round(b.width)}×${Math.round(b.height)}`); if (e.scrollWidth > e.clientWidth + 2) bilan.coupe.add(`${q.recette}: ${e.textContent.slice(0, 30)}`); }
};
const neuf = () => ({ n: 0, bien: 0, rate: 0, types: {}, pannes: [], large: new Set(), coupe: new Set(), petit: new Set(), haut: {} });
const fini = b => ({ ...b, large: [...b.large], coupe: [...b.coupe], petit: [...b.petit].slice(0, 20) });
const une = async (bilan, erreur) => {
  const p = actif(), q = p.voyage && p.voyage.q; if (!q) { bilan.pannes.push('pas de question en cours'); return false; }
  bilan.n++; bilan.types[q.type] = (bilan.types[q.type] || 0) + 1; mesure(q, bilan);
  try {
    if (erreur && q.type !== 'paires') { for (let k = 0; k < 2 && !$('.retour'); k++) { if (k && q.type === 'choix') { const i = q.choix.findIndex((_, j) => j !== q.bon && !$$('.choix button')[j].disabled); await repondre(q, i); } else { if (k && ['grille', 'colorie', 'horloge', 'monnaie'].includes(q.type)) { /* la réponse fausse est toujours là */ if (q.type === 'horloge') pointer($$('.reglettes .rond')[1], 'pointerdown', 0, 0), pointer($$('.reglettes .rond')[1], 'pointerup', 0, 0); else if (q.type === 'colorie' || q.une) await repondre(q, faux(q)); } else await repondre(q, faux(q)); } $('.actions .gros').click(); await pause(15); } }
    else { await repondre(q); if (q.type !== 'paires') { if ($('.actions .gros').disabled) bilan.pannes.push(`${q.recette} : Valider reste gris`); $('.actions .gros').click(); } }
    await pause(12); const r = $('.retour'); if (!r) { bilan.pannes.push(`${q.recette} (${q.type}${erreur ? ', erreur' : ''}) : pas de retour. ${q.t.slice(0, 60)}`); return false; }
    const ok = r.classList.contains('bien'); if (ok === !!erreur && q.type !== 'paires') bilan.pannes.push(`${q.recette} (${q.type}) : ${erreur ? 'erreur comptée juste' : 'bonne réponse refusée'}. ${q.t.slice(0, 80)}`); ok ? bilan.bien++ : bilan.rate++;
    if (r.scrollWidth > r.clientWidth + 1) bilan.large.add(q.recette + ' retour'); r.querySelector('.gros').click(); await pause(5);
  } catch (e) { bilan.pannes.push(`${q.recette} : ${e.message}`); return false; }
  return true;
};
export const jouer = async (n = 60, erreurs = .2) => { const b = neuf(); if (!$('.feuillet')) $('.cap .gros').click(); await pause(50); while (b.n < n) { if (!await une(b, Math.random() < erreurs)) break; if ($('.rangee.fin')) { $('.surprise')?.click(); await pause(20); $$('.rangee.fin .gros')[1].click(); await pause(20); } } return fini(b); };
// Fait passer chaque modèle à l'écran, une fois juste et une fois faux ; chaque('cp') : seulement les modèles de CP.
export const chaque = async (debut = 0, fin = 999, haut = 0) => { const b = neuf(), l = debut === 'cp' ? RECETTES.filter(r => r.max < 0) : RECETTES.slice(debut, fin); for (const r of l) for (const faute of [false, true]) { const p = actif(), v = nouveauVoyage(p, r.dom, 8), q = fabriquer(r, haut ? r.max : Math.floor((r.min + r.max) / 2)); v.q = q; p.voyage = v; document.querySelector('.route .rond')?.click(); await pause(8); $('.cap .gros').click(); await pause(20); if (!actif().voyage?.q || actif().voyage.q.recette !== r.id) { b.pannes.push(r.id + ' non affiché'); continue; } await une(b, faute); } return fini(b); };
export { juste, sauver, etat };
