// Affiche une question et recueille la réponse, quelle que soit sa forme.
import { html, melange, fmt, euros } from './outils.js';
import { corrige, reponse, juste } from './base.js';
import * as D from './dessins.js';
import { ICO } from './creatures.js';
import { son } from './sons.js';

const el = (tag, cls, h = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = h; return e; };
const bouton = (cls, h, f, nom) => { const b = el('button', cls, h); b.type = 'button'; if (nom) b.setAttribute('aria-label', nom); b.addEventListener('click', f); return b; };
const image = svg => svg.replace('role="img" aria-hidden="true"', 'aria-hidden="true"');
// « 12345,6 » tapé par l'enfant → « 12 345,6 »
const joli = v => { const [e, d] = v.split(','); return e.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + (v.includes(',') ? ',' + (d || '') : ''); };

// Clavier : deux rangées, assez basses pour laisser voir la question.
const clavier = (frappe, virgule) => {
  const k = el('div', 'clavier');
  for (const c of ['1', '2', '3', '4', '5', 'efface', '6', '7', '8', '9', '0', ',']) { const b = bouton('touche' + (c === 'efface' ? ' outil' : ''), c === 'efface' ? ICO.efface : c, () => { son('touche'); frappe(c); }, c === 'efface' ? 'Effacer' : c === ',' ? 'Virgule' : c); if (c === ',' && !virgule) b.disabled = true; k.append(b); }
  return k;
};

// Chaque fabrique renvoie { valeur(), prete(), vider(), montrer() } ; maj() prévient quand la réponse change.
const F = {
  choix(q, z, maj) {
    let v = null; const vif = q.choix.map(() => true), long = q.choix.some(x => x.replace(/⟦|⟧/g, '').length > 13), g = el('div', 'choix' + (q.images ? ' images' : q.colonne || long ? ' colonne' : q.choix.length === 3 ? ' trois' : ''));
    const b = q.choix.map((x, i) => bouton('', q.images ? image(x) : `<span>${html(x)}</span>`, () => { v = i; son('touche'); peindre(); maj(); }, q.images ? `Réponse ${i + 1}` : null)); g.append(...b); z.rep.append(g);
    const peindre = () => b.forEach((e, i) => { e.classList.toggle('pris', i === v); e.setAttribute('aria-pressed', i === v); });
    return { valeur: () => v, prete: () => v !== null, vider() { if (v !== null) { vif[v] = false; b[v].disabled = true; } v = null; peindre(); }, montrer() { b.forEach((e, i) => { e.disabled = true; e.classList.toggle('juste', i === q.bon); }); } };
  },
  saisie(q, z, maj) {
    const n = q.champs.length, v = q.champs.map(() => ''), dec = q.champs.some(x => !Number.isInteger(x.rep)) || q.L >= 6 || /,/.test(q.t); let k = 0;
    const champ = i => bouton('champ', '', () => { k = i; peindre(); }, q.frac ? ['Numérateur', 'Dénominateur'][i] : 'Réponse'), c = q.champs.map((_, i) => champ(i));
    const trous = z.texte.querySelectorAll('.trou'), dedans = trous.length === (q.frac ? 1 : n) && !z.texte.querySelector('.tab');
    if (dedans) { if (q.frac) { const f = el('span', 'fr saisie'); f.append(...c); trous[0].replaceWith(f); } else trous.forEach((t, i) => t.replaceWith(c[i])); }
    else {
      const l = el('div', 'champs'); if (q.frac) { const f = el('span', 'fr saisie grande'); f.append(...c); l.append(f); }
      else q.champs.forEach((x, i) => { const g = el('span', 'groupe'); if (x.av) g.append(el('span', 'autour', html(x.av))); g.append(c[i]); if (x.ap) g.append(el('span', 'autour', html(x.ap))); l.append(g); });
      z.rep.append(l);
    }
    const peindre = () => c.forEach((e, i) => { e.innerHTML = v[i] ? joli(v[i]) : ''; e.classList.toggle('actif', i === k); e.classList.toggle('vide', !v[i]); });
    const frappe = t => {
      if (t === 'efface') { if (v[k]) v[k] = v[k].slice(0, -1); else if (k) k--; }
      else if (t === ',') { if (!dec || q.frac || v[k].includes(',')) return; v[k] = (v[k] || '0') + ','; }
      else if (v[k].replace(',', '').length < 13) v[k] = v[k] === '0' ? t : v[k] + t;
      peindre(); maj();
    };
    z.clavier.append(clavier(frappe, dec && !q.frac)); peindre();
    return { valeur: () => v, prete: () => v.every(x => x && x !== ','), frappe, suivant() { const i = v.findIndex(x => !x); if (i < 0) return false; k = i; peindre(); return true; }, vider() { v.fill(''); k = 0; peindre(); }, montrer() { q.champs.forEach((x, i) => { v[i] = fmt(x.rep).replace(/\s|\u202f/g, ''); }); k = -1; peindre(); c.forEach(e => { e.disabled = true; e.classList.add('juste'); }); }, rouge: () => c.forEach(e => e.classList.add('faux')), calme: () => c.forEach(e => e.classList.remove('faux')) };
  },
  cases(q, z, maj) {
    const bloc = el('div', 'operation', D.posee(q.op, q.lignes, q.res)); z.rep.append(bloc); const rangs = bloc.querySelectorAll('.rang'), der = rangs[rangs.length - 1], sp = [...der.querySelectorAll('span:not(.sig)')].filter(s => s.textContent.trim()); let i = 0; const c = [];
    // Une petite rangée de retenues, au-dessus, que l'enfant remplit s'il le veut.
    const ret = rangs[0].cloneNode(true); ret.classList.add('retenues'); [...ret.children].forEach(s => { if (s.classList.contains('sig') || s.classList.contains('virg')) { s.textContent = ''; return; } let x = 0; const max = q.op === '×' ? 8 : 2, b = bouton('', '', () => { x = (x + 1) % (max + 1); b.textContent = x || ''; }, 'Retenue'); s.textContent = ''; s.append(b); }); rangs[0].before(ret);
    const v = q.res.split('').map(x => x === ',' ? ',' : ''); let k = v.length - 1;
    q.res.split('').forEach((x, j) => { const s = sp[i++]; if (x === ',') return; s.textContent = ''; const b = bouton('casier', '', () => { k = j; peindre(); }, 'Chiffre'); s.append(b); c[j] = b; });
    const peindre = () => c.forEach((b, j) => { b.textContent = v[j]; b.classList.toggle('actif', j === k); });
    const pas = (j, d) => { do j += d; while (v[j] === ','); return j; };
    const frappe = t => { if (t === ',') return; if (t === 'efface') { if (k >= 0 && v[k]) v[k] = ''; else { const j = pas(k, 1); if (j < v.length) { k = j; v[k] = ''; } } } else if (k >= 0) { v[k] = t; let j = pas(k, -1); while (j >= 0 && v[j]) j = pas(j, -1); if (j < 0) { j = v.lastIndexOf(''); } if (j >= 0) k = j; } peindre(); maj(); };
    z.clavier.append(clavier(frappe, false)); peindre();
    return { valeur: () => v, prete: () => v.every(x => x !== ''), frappe, vider() { v.forEach((x, j) => { if (x !== ',') v[j] = ''; }); k = v.length - 1; peindre(); }, montrer() { q.res.split('').forEach((x, j) => { v[j] = x; }); k = -1; peindre(); c.forEach(b => { b.disabled = true; b.classList.add('juste'); }); } };
  },
  ordre(q, z, maj) {
    let v = []; const g = el('div', 'etiquettes' + (q.items.length < 5 || q.items.some(x => x.x.length > 10) ? ' larges' : '')); const b = q.items.map((x, i) => bouton('etiquette', '', () => { son('touche'); const p = v.indexOf(i); if (p >= 0) v = v.slice(0, p); else v.push(i); peindre(); maj(); })); g.append(...b); z.rep.append(g);
    const peindre = () => b.forEach((e, i) => { const p = v.indexOf(i); e.innerHTML = `<span>${html(q.items[i].x)}</span>${p >= 0 ? `<em>${p + 1}</em>` : ''}`; e.classList.toggle('pris', p >= 0); }); peindre();
    return { valeur: () => v, prete: () => v.length === q.items.length, vider() { v = []; peindre(); }, montrer() { v = corrige(q); peindre(); b.forEach(e => { e.disabled = true; e.classList.add('juste'); }); } };
  },
  multi(q, z, maj) {
    let v = []; const g = el('div', q.colonne ? 'choix colonne' : 'etiquettes' + (q.grand ? ' grandes' : '')); const b = q.items.map((x, i) => bouton('etiquette', `<span>${html(x.x)}</span>`, () => { son('touche'); if (v.includes(i)) v = v.filter(j => j !== i); else { v.push(i); if (q.cible && v.length > 2) v.shift(); } peindre(); maj(); })); g.append(...b); z.rep.append(g);
    const peindre = () => b.forEach((e, i) => { e.classList.toggle('pris', v.includes(i)); e.setAttribute('aria-pressed', v.includes(i)); });
    return { valeur: () => v, prete: () => q.cible ? v.length === 2 : v.length > 0, vider() { v = []; peindre(); }, montrer() { v = corrige(q); b.forEach((e, i) => { e.disabled = true; e.classList.remove('pris'); e.classList.toggle('juste', v.includes(i)); }); } };
  },
  droite(q, z, maj) {
    let v = null; const s = z.dessin.querySelector('svg'), c = [...s.querySelectorAll('.cran')], x = c.map(r => +r.getAttribute('x') + +r.getAttribute('width') / 2), g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); s.append(g); s.classList.add('touchable');
    const poser = (i, f) => { g.innerHTML = i == null ? '' : `<path d="M${x[i]} 34l-10 -19a11 11 0 1 1 20 0z" fill="${f}" stroke="${D.K.encre}" stroke-width="2.200"/><circle cx="${x[i]}" cy="46" r="5" fill="${f}" stroke="${D.K.encre}" stroke-width="2"/>`; };
    const vise = e => { const r = s.getBoundingClientRect(), X = (e.clientX - r.left) * 344 / r.width; let m = 0; x.forEach((a, i) => { if (Math.abs(a - X) < Math.abs(x[m] - X)) m = i; }); if (m !== v) { v = m; poser(v, D.K.corail); maj(); } }; let fini = false;
    s.addEventListener('pointerdown', e => { if (fini) return; try { s.setPointerCapture(e.pointerId); } catch { /* pointeur déjà parti */ } vise(e); }); s.addEventListener('pointermove', e => { if (!fini && (e.buttons || e.pointerType === 'touch')) vise(e); });
    return { valeur: () => v, prete: () => v !== null, vider() { v = null; poser(null); }, montrer() { fini = true; v = q.bon; poser(v, D.K.vert); } };
  },
  colorie(q, z, maj) {
    let v = [], fini = false; const g = el('div', 'atelier'); z.rep.append(g); const peindre = () => { g.innerHTML = D.parts(q.forme, q.parts, v, { tap: !fini, c: fini ? D.K.vert : D.K.corail }); }; peindre();
    g.addEventListener('click', e => { const p = e.target.closest('.part'); if (!p || fini) return; const i = +p.dataset.i; son('touche'); v = v.includes(i) ? v.filter(j => j !== i) : [...v, i]; peindre(); maj(); });
    return { valeur: () => v, prete: () => v.length > 0, vider() { v = []; peindre(); }, montrer() { fini = true; v = corrige(q); peindre(); } };
  },
  horloge(q, z, maj) {
    let h = q.depart[0], m = 0, touche = false, fini = false, main = 'm'; const cad = el('div', 'atelier cadran'), pas = q.pas; z.rep.append(cad);
    const peindre = () => { cad.innerHTML = D.horloge(h, m); }, change = () => { touche = true; peindre(); maj(); };
    const regle = (nom, moins, plus, cls) => { const r = el('div', 'reglette ' + cls); const rep = f => { const b = bouton('rond', f < 0 ? ICO.moins : ICO.plus, () => {}, `${nom} ${f < 0 ? 'en arrière' : 'en avant'}`); let t; const stop = () => { clearTimeout(t); clearInterval(t); }; const go = () => { if (fini) return; son('touche'); (f < 0 ? moins : plus)(); change(); }; b.addEventListener('pointerdown', () => { go(); t = setTimeout(() => { t = setInterval(go, 110); }, 420); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => b.addEventListener(n, stop)); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); return b; }; r.append(rep(-1), el('span', '', nom), rep(1)); return r; };
    const lig = el('div', 'reglettes'); lig.append(regle('Heures', () => { h = (h + 10) % 12 + 1; }, () => { h = h % 12 + 1; }, 'petite')); if (pas < 60) lig.append(regle('Minutes', () => { m = (m - pas + 60) % 60; }, () => { m = (m + pas) % 60; }, 'grande')); z.rep.append(lig);
    const vise = e => { const r = cad.firstElementChild.getBoundingClientRect(), X = e.clientX - r.left - r.width / 2, Y = e.clientY - r.top - r.height / 2, a = (Math.atan2(Y, X) * 180 / Math.PI + 450) % 360; if (e.type === 'pointerdown') main = pas === 60 || Math.hypot(X, Y) < r.width * .23 ? 'h' : 'm';   // au CP, seule la petite aiguille bouge
      if (main === 'm') m = Math.round(a / 6 / pas) * pas % 60; else h = Math.floor(((a - m / 2 + 375) % 360) / 30) || 12; change(); };
    cad.addEventListener('pointerdown', e => { if (fini) return; try { cad.setPointerCapture(e.pointerId); } catch { /* pointeur déjà parti */ } vise(e); }); cad.addEventListener('pointermove', e => { if (!fini && (e.buttons || e.pointerType === 'touch')) vise(e); }); peindre();
    return { valeur: () => ({ h, m }), prete: () => touche, vider() { touche = false; }, montrer() { fini = true; h = q.h % 12 || 12; m = q.m; peindre(); lig.remove(); cad.classList.add('juste'); } };
  },
  monnaie(q, z, maj) {
    let v = [], compte = false, fini = false; const main = el('div', 'main'), bac = el('div', 'bac'); z.rep.append(main, bac);
    const peindre = () => { main.innerHTML = v.length ? '' : '<p>Touche les pièces et les billets</p>'; [...v].map((p, i) => [p, i]).sort((a, b) => b[0] - a[0]).forEach(([p, i]) => main.append(bouton('sou', D.argent(p), () => { if (fini) return; v.splice(i, 1); son('touche'); peindre(); maj(); }, `Retirer ${euros(p)}`))); if (compte && v.length) main.append(el('b', 'total', euros(v.reduce((a, b) => a + b, 0)))); };
    [...q.pieces].sort((a, b) => b - a).forEach(p => bac.append(bouton('sou', D.argent(p), () => { if (fini || v.length > 23) return; v.push(p); son('touche'); peindre(); maj(); }, `Ajouter ${euros(p)}`))); peindre();
    return { valeur: () => v, prete: () => v.length > 0, vider() { compte = true; peindre(); }, aide() { compte = true; peindre(); }, montrer() { fini = true; compte = true; v = corrige(q); peindre(); bac.remove(); main.classList.add('juste'); } };
  },
  grille(q, z, maj) {
    let v = [], fini = false; const g = el('div', 'atelier', D.grille(q.w, q.h, { rempli: q.rempli, axe: q.axe, objets: q.objets, tap: 1 })); z.rep.append(g); const c = [...g.querySelectorAll('.case')], base = c.map(x => x.getAttribute('fill'));
    const peindre = () => c.forEach((x, i) => x.setAttribute('fill', v.includes(i) ? (fini ? D.K.vert : D.K.corail) : base[i]));
    g.addEventListener('click', e => { const p = e.target.closest('.case'); if (!p || fini) return; const i = +p.dataset.i; if (q.rempli.includes(i) && !q.sol.includes(i)) return; son('touche'); v = v.includes(i) ? v.filter(j => j !== i) : q.une ? [i] : [...v, i]; peindre(); maj(); });
    return { valeur: () => v, prete: () => v.length > 0, vider() { if (q.une) v = []; peindre(); }, montrer() { fini = true; v = q.sol; peindre(); } };
  },
  paires(q, z, maj) {
    let g = null, erreurs = 0, faites = 0; const col = [0, 1].map(k => melange(q.paires.map((_, i) => i)).map(i => ({ i, b: bouton('etiquette', `<span>${html(q.paires[i][k])}</span>`, () => clic(k, i)) }))), t = el('div', 'paires'); const n = q.paires.length;
    for (let r = 0; r < n; r++) t.append(col[0][r].b, col[1][r].b); z.rep.append(t); const trouve = (k, i) => col[k].find(x => x.i === i).b;
    const meme = (a, b) => a === b || q.paires[a][1] === q.paires[b][1] || q.paires[a][0] === q.paires[b][0];
    const clic = (k, i) => { son('touche'); if (!g || g.k === k) { if (g) trouve(g.k, g.i).classList.remove('pris'); g = g && g.i === i ? null : { k, i }; if (g) trouve(k, i).classList.add('pris'); return; } const a = trouve(g.k, g.i), b = trouve(k, i); a.classList.remove('pris'); if (meme(g.i, i)) { faites++; for (const e of [a, b]) { e.classList.add('lie', 'c' + faites); e.disabled = true; } if (faites === n) setTimeout(() => maj(true), 250); } else { erreurs++; for (const e of [a, b]) { e.classList.add('non'); setTimeout(() => e.classList.remove('non'), 450); } } g = null; };
    return { valeur: () => erreurs, prete: () => faites === n, seul: true, vider() {}, montrer() {} };
  },
};

// Monte la question dans la page. zones : { texte, dessin, rep, clavier }
export const monter = (q, z, maj) => {
  z.texte.innerHTML = html(q.t); z.dessin.innerHTML = q.dessin ? image(q.dessin) : ''; z.dessin.hidden = !q.dessin; z.rep.innerHTML = ''; z.clavier.innerHTML = '';
  const c = F[q.type](q, z, maj); return { ...c, juste: () => juste(q, c.valeur()) };
};
// La bonne réponse, en texte ou en image, pour la bulle d'explication.
export const solution = q => q.type === 'choix' && q.images ? `<div class="solimage">${image(q.choix[q.bon])}</div>` : reponse(q);
export const essaisPermis = q => q.type === 'paires' ? 0 : q.type === 'choix' && q.choix.length < 3 ? 1 : 2;
export { el, bouton };
