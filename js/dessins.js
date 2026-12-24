// Tous les dessins des questions, en SVG. Aucune dépendance au navigateur.
import { fmt, fix, euros, suite, somme, ri, pick } from './outils.js';

export const K = { encre: '#17324d', corail: '#ff6b57', lagon: '#17a2a2', clair: '#d8f1ee', sable: '#f7dd9a', or: '#f4b740', blanc: '#fffdf6', gris: '#8aa0b0', violet: '#7a62c9', vert: '#4caf6d', rose: '#f58fb0', bleu: '#3c8dde' };
export const COUL = [K.corail, K.lagon, K.or, K.violet, K.vert, K.bleu, K.rose];
const svg = (w, h, c, k = '') => `<svg viewBox="0 0 ${w} ${h}" class="dessin ${k}" style="max-width:${Math.round(w * 1.12)}px" role="img" aria-hidden="true">${c}</svg>`;
const r1 = x => Math.round(x * 10) / 10;
const pt = (cx, cy, r, a) => [r1(cx + r * Math.cos(a * Math.PI / 180)), r1(cy + r * Math.sin(a * Math.PI / 180))];
const txt = (x, y, t, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-size="${o.t || 15}" font-weight="${o.g || 700}" fill="${o.f || K.encre}" text-anchor="${o.a || 'middle'}">${t}</text>`;
const lig = (a, b, c, d, o = {}) => `<line x1="${r1(a)}" y1="${r1(b)}" x2="${r1(c)}" y2="${r1(d)}" stroke="${o.c || K.encre}" stroke-width="${o.e || 2.5}" stroke-linecap="round"${o.p ? ` stroke-dasharray="${o.p}"` : ''}/>`;
const poly = (p, o = {}) => `<polygon points="${p.map(q => q.map(r1).join(',')).join(' ')}" fill="${o.f || K.clair}" stroke="${o.c || K.encre}" stroke-width="${o.e || 2.5}" stroke-linejoin="round"${o.x || ''}/>`;
const rect = (x, y, w, h, o = {}) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${o.r || 0}" fill="${o.f || K.clair}" stroke="${o.c || K.encre}" stroke-width="${o.e ?? 2.5}"${o.x || ''}/>`;
const rond = (x, y, r, o = {}) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${o.f || K.clair}" stroke="${o.c || K.encre}" stroke-width="${o.e ?? 2.5}"${o.x || ''}/>`;

// ---- Numération : milliers, plaques, barres, cubes ----
export const blocs = (m, ce, d, u) => {
  let x = 6, o = ''; const H = 104;
  const carre = (x, y, n, f) => { let a = rect(x, y, 40, 40, { f, e: 1.5 }); for (let i = 1; i < 5; i++) a += lig(x + i * 8, y, x + i * 8, y + 40, { e: .7 }) + lig(x, y + i * 8, x + 40, y + i * 8, { e: .7 }); return a; };
  for (let i = 0; i < m; i++) { const X = x + (i % 2) * 58, Y = 6 + Math.floor(i / 2) * 50; o += poly([[X, Y + 8], [X + 9, Y], [X + 49, Y], [X + 40, Y + 8]], { f: '#ffc9b8', e: 1.5 }) + poly([[X + 40, Y + 8], [X + 49, Y], [X + 49, Y + 34], [X + 40, Y + 44]], { f: '#e89a84', e: 1.5 }) + rect(X, Y + 8, 40, 36, { f: '#ffb09b', e: 1.5 }) + txt(X + 20, Y + 31, '1000', { t: 12 }); }
  if (m) x += Math.min(m, 2) * 58 + 4;
  const Hm = Math.max(H, Math.ceil(m / 2) * 50 + 10, Math.ceil(ce / 3) * 46 + 10);
  for (let i = 0; i < ce; i++) o += carre(x + (i % 3) * 45, 6 + Math.floor(i / 3) * 46, 10, '#a9e0da');
  if (ce) x += Math.min(ce, 3) * 45 + 6;
  for (let i = 0; i < d; i++) { const X = x + (i % 10) * 11, Y = 6 + Math.floor(i / 10) * 48; o += rect(X, Y, 7, 42, { f: K.sable, e: 1.2 }); for (let j = 1; j < 6; j++) o += lig(X, Y + j * 7, X + 7, Y + j * 7, { e: .6 }); }
  if (d) x += Math.min(d, 10) * 11 + 8;
  for (let i = 0; i < u; i++) o += rect(x + (i % 4) * 13, 6 + Math.floor(i / 4) * 13, 9, 9, { f: K.corail, e: 1.2 });
  if (u) x += Math.min(u, 4) * 13;
  return svg(Math.max(x + 6, 120), Hm, o);
};

// ---- Fractions : disque, bande ou grille ; coul[i] = part coloriée ----
export const parts = (forme, n, plein, o = {}) => {
  const f = i => (Array.isArray(plein) ? plein.includes(i) : i < plein) ? o.c || K.corail : K.blanc, tap = i => o.tap ? ` data-i="${i}" class="part"` : '';
  if (forme === 'disque') {
    let a = ''; for (let i = 0; i < n; i++) { const [x1, y1] = pt(80, 80, 72, -90 + i * 360 / n), [x2, y2] = pt(80, 80, 72, -90 + (i + 1) * 360 / n); a += `<path d="M80 80L${x1} ${y1}A72 72 0 ${n < 2 ? 1 : 0} 1 ${x2} ${y2}Z" fill="${f(i)}" stroke="${K.encre}" stroke-width="2.5" stroke-linejoin="round"${tap(i)}/>`; }
    return svg(160, 160, a, 'moyen');
  }
  if (forme === 'bande') return svg(320, 70, suite(n, i => rect(6 + i * 308 / n, 8, 308 / n, 54, { f: f(i), x: tap(i) })).join(''));
  const col = n % 4 === 0 ? 4 : n % 5 === 0 ? 5 : n % 3 === 0 ? 3 : n, l = n / col, t = Math.min(56, 260 / col);
  return svg(col * t + 8, l * t + 8, suite(n, i => rect(4 + (i % col) * t, 4 + Math.floor(i / col) * t, t, t, { f: f(i), x: tap(i) })).join(''), 'moyen');
};
export const plusieurs = (forme, n, a) => { // a/n avec a > n : plusieurs unités côte à côte
  const k = Math.ceil(a / n); let o = '';
  for (let u = 0; u < k; u++) for (let i = 0; i < n; i++) {
    const fill = u * n + i < a ? K.corail : K.blanc, cx = 52 + u * 104;
    if (forme === 'disque') { const [x1, y1] = pt(cx, 52, 46, -90 + i * 360 / n), [x2, y2] = pt(cx, 52, 46, -90 + (i + 1) * 360 / n); o += `<path d="M${cx} 52L${x1} ${y1}A46 46 0 0 1 ${x2} ${y2}Z" fill="${fill}" stroke="${K.encre}" stroke-width="2"/>`; }
    else o += rect(6 + u * 104 + i * 92 / n, 26, 92 / n, 48, { f: fill, e: 2 });
  }
  return svg(k * 104, 104, o);
};

// ---- Droite graduée : etiq = {indice: texte}, marque = indice d'un point, tap = toucher une graduation ----
export const droite = (n, etiq, o = {}) => {
  let droit = -99;                                          // fin de la dernière étiquette : la suivante descend d'une ligne si elle la touche
  const X = i => 20 + i * 300 / n, g = o.gros || 0; let a = lig(8, 46, 334, 46, { e: 3 }) + `<path d="M330 39l9 7l-9 7" fill="none" stroke="${K.encre}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (let i = 0; i <= n; i++) {
    const G = g ? i % g === 0 : etiq[i] != null; a += lig(X(i), G ? 34 : 39, X(i), G ? 58 : 53, { e: G ? 3 : 2 });
    if (etiq[i] != null) { const t = String(etiq[i]).replace(/<[^>]*>/g, '').length * 3.9 + 3, y = X(i) - t < droit ? 75 : 60; if (y === 60) droit = X(i) + t; a += `<foreignObject x="${r1(X(i) - 40)}" y="${y}" width="80" height="44"><div xmlns="http://www.w3.org/1999/xhtml" class="etiq">${etiq[i]}</div></foreignObject>`; }
  }
  if (o.marque != null) a += `<path d="M${r1(X(o.marque))} 33l-9 -17a10 10 0 1 1 18 0z" fill="${K.corail}" stroke="${K.encre}" stroke-width="2"/>` + (o.nom ? txt(X(o.marque), 15, o.nom, { t: 11, f: '#fff' }) : '');
  if (o.tap) for (let i = 0; i <= n; i++) a += `<rect x="${r1(X(i) - 150 / n)}" y="4" width="${r1(300 / n)}" height="66" fill="transparent" data-i="${i}" class="cran"/>`;
  return svg(344, o.bas || 92, a, 'large');
};

// ---- Horloge ----
export const horloge = (h, m, o = {}) => {
  let a = rond(90, 90, 82, { f: K.blanc, c: K.encre, e: 6 });
  for (let i = 0; i < 60; i++) { const g = i % 5 === 0, [x1, y1] = pt(90, 90, 76, i * 6 - 90), [x2, y2] = pt(90, 90, g ? 69 : 73, i * 6 - 90); a += lig(x1, y1, x2, y2, { e: g ? 2.6 : 1, c: g ? K.encre : K.gris }); }
  for (let i = 1; i <= 12; i++) { const [x, y] = pt(90, 90, 58, i * 30 - 90); a += txt(x, y + 5.5, i, { t: 16 }); }
  const [hx, hy] = pt(90, 90, 36, (h % 12) * 30 + m / 2 - 90), [mx, my] = pt(90, 90, 62, m * 6 - 90);
  a += lig(90, 90, hx, hy, { e: 8 }) + lig(90, 90, mx, my, { e: 5, c: K.corail });
  if (o.sec != null) { const [sx, sy] = pt(90, 90, 66, o.sec * 6 - 90); a += lig(90, 90, sx, sy, { e: 2, c: K.lagon }); }
  return svg(180, 180, a + rond(90, 90, 5, { f: K.encre }), 'moyen');
};

// ---- Pièces et billets (valeurs en centimes) ----
const PIECE = { 1: ['#c98455', 17], 2: ['#c98455', 19], 5: ['#c98455', 21], 10: ['#e9c04d', 20], 20: ['#e9c04d', 22], 50: ['#e9c04d', 24], 100: ['#e6e6e2', 23], 200: ['#e9c04d', 25] };
const BILLET = { 500: '#b9c4c0', 1000: '#f0a594', 2000: '#9cc3e8', 5000: '#f5c389', 10000: '#a9d6a0' };
export const argent = v => {
  if (BILLET[v]) return `<svg viewBox="0 0 84 46" class="billet">${rect(2, 2, 80, 42, { f: BILLET[v], r: 5, e: 2 })}<path d="M50 38V20a12 12 0 0 1 24 0V38" fill="none" stroke="#fffdf6" stroke-width="4" opacity=".7"/>${txt(27, 30, v / 100 + ' €', { t: 17, g: 800 })}</svg>`;
  const [f, r] = PIECE[v]; return `<svg viewBox="0 0 54 54" class="piece">${rond(27, 27, r, { f, e: 2 })}${v >= 100 ? rond(27, 27, r - 7, { f: v === 100 ? '#e9c04d' : '#e6e6e2', e: 1 }) : ''}${txt(27, v >= 100 ? 32.5 : 27, v >= 100 ? v / 100 + ' €' : v, { t: v >= 100 ? 14 : 14, g: 800 })}${v < 100 ? txt(27, 38, 'c', { t: 11 }) : ''}</svg>`;
};
export const monnaie = (l, titre = '') => `<div class="monnaie">${titre ? `<b>${titre}</b>` : ''}${[...l].sort((a, b) => b - a).map(argent).join('')}</div>`;

// ---- Règle graduée, balance, verre gradué ----
export const regle = (max, de, a, mm) => {
  const X = v => 14 + v * 312 / max; let o = rect(4, 40, 336, 46, { f: K.sable, r: 5 });
  for (let i = 0; i <= max; i++) { o += lig(X(i), 40, X(i), 56, { e: 2 }) + txt(X(i), 74, i, { t: max > 12 ? 10 : 13 }); if (mm && i < max) for (let j = 1; j < 10; j++) o += lig(X(i + j / 10), 40, X(i + j / 10), j === 5 ? 51 : 47, { e: .8 }); }
  return svg(344, 92, o + rect(X(de), 16, X(a) - X(de), 14, { f: K.corail, r: 7 }) + lig(X(de), 14, X(de), 40, { e: 1.2, p: '3 3' }) + lig(X(a), 14, X(a), 40, { e: 1.2, p: '3 3' }), 'large');
};
export const balance = (gauche, droites, penche = 0) => {
  const b = (x, y, t, f, w = 46) => rect(x - w / 2, y - 34, w, 34, { f, r: 6 }) + txt(x, y - 12, t, { t: 13 });
  const dg = penche * 16; let o = lig(160, 40, 160, 140, { e: 6 }) + rect(110, 138, 100, 12, { f: K.sable, r: 6 }) + lig(70, 62 + dg, 250, 62 - dg, { e: 6 }) + rond(160, 62, 7, { f: K.corail });
  const pl = (x, y, l) => lig(x - 62, y, x + 62, y, { e: 5 }) + lig(x, y, x, y - 1, { e: 5 }) + l.map((z, i) => b(x + (i - (l.length - 1) / 2) * (l.length > 2 ? 41 : 50), y - 2, z.t, z.f || K.clair, l.length > 2 ? 39 : 48)).join('');
  o += lig(70, 62 + dg, 70, 104 + dg, { e: 2 }) + lig(250, 62 - dg, 250, 104 - dg, { e: 2 }) + pl(70, 104 + dg, gauche) + pl(250, 104 - dg, droites);
  return svg(320, 154, o, 'large');
};
export const verre = (max, pas, v, u) => { let o = `<path d="M30 10V150a10 10 0 0 0 10 10H110a10 10 0 0 0 10 -10V10" fill="${K.blanc}" stroke="${K.encre}" stroke-width="3"/>`; const Y = x => 152 - x * 130 / max; o += rect(33, Y(v), 84, 158 - Y(v), { f: '#8fd3e8', e: 0, r: 4 }); for (let x = 0; x <= max; x += pas) { const g = (x / pas) % 2 === 0; o += lig(120, Y(x), g ? 100 : 108, Y(x), { e: 2 }); if (g && x) o += txt(128, Y(x) + 5, `${fmt(x)} ${u}`, { t: 13, a: 'start' }); } return svg(200, 168, o, 'moyen'); };

// ---- Figures planes ----
const tourne = (p, a, cx = 100, cy = 85) => p.map(([x, y]) => { const r = a * Math.PI / 180, X = x - cx, Y = y - cy; return [cx + X * Math.cos(r) - Y * Math.sin(r), cy + X * Math.sin(r) + Y * Math.cos(r)]; });
const angleDroit = (A, B, C, t = 13) => { const u = (P, Q) => { const d = Math.hypot(Q[0] - P[0], Q[1] - P[1]); return [(Q[0] - P[0]) / d * t, (Q[1] - P[1]) / d * t]; }, a = u(B, A), b = u(B, C); return `<path d="M${r1(B[0] + a[0])} ${r1(B[1] + a[1])}l${r1(b[0])} ${r1(b[1])}l${r1(-a[0])} ${r1(-a[1])}" fill="none" stroke="${K.corail}" stroke-width="2.5"/>`; };
const egal = (A, B, n = 1) => { const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, d = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / d, uy = (B[1] - A[1]) / d; return suite(n, i => { const k = (i - (n - 1) / 2) * 5, X = mx + ux * k, Y = my + uy * k; return lig(X - uy * 7 - ux * 2, Y + ux * 7 - uy * 2, X + uy * 7 + ux * 2, Y - ux * 7 + uy * 2, { c: K.corail, e: 2.5 }); }).join(''); };
export const FIGURES = {
  carré: () => ({ p: [[55, 40], [145, 40], [145, 130], [55, 130]], d: [0, 1, 2, 3], e: [[0, 1, 2, 3]] }),
  rectangle: () => { const h = ri(24, 38); return { p: [[35, 85 - h], [165, 85 - h], [165, 85 + h], [35, 85 + h]], d: [0, 1, 2, 3], e: [[0, 2], [1, 3]] }; },
  losange: () => { const h = ri(32, 46); return { p: [[100, 85 - h], [172, 85], [100, 85 + h], [28, 85]], d: [], e: [[0, 1, 2, 3]] }; },
  'triangle rectangle': () => ({ p: [[45, 135], [ri(130, 165), 135], [45, ri(30, 60)]], d: [0], e: [] }),
  'triangle isocèle': () => ({ p: [[100, 22], [60, 138], [140, 138]], d: [], e: [[0, 2]] }),
  'triangle équilatéral': () => ({ p: [[100, 22], [36, 133], [164, 133]], d: [], e: [[0, 1, 2]] }),
  triangle: () => ({ p: [[ri(105, 135), 28], [30, 120], [170, 138]], d: [], e: [] }),
  'trapèze': () => ({ p: [[70, 45], [ri(115, 130), 45], [172, 128], [28, 128]], d: [], e: [], par: 1 }),
  'trapèze rectangle': () => ({ p: [[45, 45], [ri(100, 125), 45], [168, 128], [45, 128]], d: [0, 3], e: [], par: 1 }),
  quadrilatère: () => ({ p: [[60, 30], [160, 55], [140, 138], [30, 110]], d: [], e: [] }),
  pentagone: () => ({ p: suite(5, i => pt(100, 88, 66, -90 + i * 72)), d: [], e: [] }),
  hexagone: () => ({ p: suite(6, i => pt(100, 85, 68, i * 60)), d: [], e: [] }),
  octogone: () => ({ p: suite(8, i => pt(100, 85, 68, 22.5 + i * 45)), d: [], e: [] }),
};
export const figure = (nom, o = {}) => {
  if (nom === 'cercle' || nom === 'disque') return svg(200, 170, rond(100, 85, 62, { f: nom === 'disque' ? o.f || K.clair : K.blanc }) + (o.code === false ? '' : rond(100, 85, 3, { f: K.encre })), 'moyen');
  const f = FIGURES[nom](), p = tourne(f.p, o.rot || 0); let a = poly(p, { f: o.f }), n = p.length;
  if (o.code !== false) { for (const i of f.d) a += angleDroit(p[(i + n - 1) % n], p[i], p[(i + 1) % n]); f.e.forEach((g, k) => g.forEach(i => { a += egal(p[i], p[(i + 1) % n], k + 1); })); }
  return svg(200, 170, a, 'moyen');
};
// Polygone avec longueurs ou sommets nommés
export const polygone = (p, cotes, o = {}) => {
  const n = p.length, cx = somme(p.map(q => q[0])) / n, cy = somme(p.map(q => q[1])) / n; let a = poly(p, { f: o.f });
  (o.droits || []).forEach(i => { a += angleDroit(p[(i + n - 1) % n], p[i], p[(i + 1) % n]); });
  p.forEach((q, i) => { const z = p[(i + 1) % n], mx = (q[0] + z[0]) / 2, my = (q[1] + z[1]) / 2; if (cotes[i] != null) { let nx = z[1] - q[1], ny = q[0] - z[0]; const d = Math.hypot(nx, ny); nx /= d; ny /= d; if (nx * (mx - cx) + ny * (my - cy) < 0 && !o.horaire) { nx = -nx; ny = -ny; } a += txt(mx + nx * (Math.abs(nx) > .5 ? 26 : 16), my + ny * 16 + 5, cotes[i], { t: 14 }); } });
  if (o.noms) p.forEach((q, i) => { const d = Math.hypot(q[0] - cx, q[1] - cy); a += txt(q[0] + (q[0] - cx) / d * 15, q[1] + (q[1] - cy) / d * 15 + 5, o.noms[i], { f: K.lagon }); });
  (o.angles || []).forEach((t, i) => { if (t) { const q = p[i], d = Math.hypot(q[0] - cx, q[1] - cy); a += txt(q[0] - (q[0] - cx) / d * 32, q[1] - (q[1] - cy) / d * 30 + 5, t, { t: 13, f: '#c2402d' }); } });
  return svg(o.w || 300, o.h || 180, a);
};
export const rectangleCote = (L, l, tL, tl) => { const k = Math.min(190 / L, 100 / l), w = L * k, h = l * k, x = 150 - w / 2, y = 24; return svg(300, h + 36, rect(x, y, w, h) + suite(4, i => { const q = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; return angleDroit(q[(i + 3) % 4], q[i], q[(i + 1) % 4], 9); }).join('') + txt(150, 16, tL) + txt(x + w + 10, y + h / 2 + 5, tl, { a: 'start' })); };
export const quadrillage = (cases, w, h, o = {}) => { const t = o.t || 26; let a = ''; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = cases.includes(y * w + x); a += rect(4 + x * t, 4 + y * t, t, t, { f: p ? K.corail : K.blanc, c: p ? K.encre : '#b9c9d0', e: 1.2 }); } return svg(w * t + 8, h * t + 8, a + (o.plus || ''), 'moyen'); };
export const angle = (deg, rot, o = {}) => {
  const L = 96; const [ax, ay] = pt(0, 0, L, rot), [bx, by] = pt(0, 0, L, rot - deg), xs = [0, ax, bx], ys = [0, ay, by], x0 = 100 - (Math.min(...xs) + Math.max(...xs)) / 2, y0 = 80 - (Math.min(...ys) + Math.max(...ys)) / 2;
  const [p, q] = pt(x0, y0, 26, rot), [u, v] = pt(x0, y0, 26, rot - deg), [mx, my] = pt(x0, y0, 46, rot - deg / 2);
  return svg(200, 160, `<path d="M${r1(x0)} ${r1(y0)}L${p} ${q}A26 26 0 ${deg > 180 ? 1 : 0} 0 ${u} ${v}Z" fill="${K.sable}" stroke="${K.corail}" stroke-width="2"/>` + lig(x0, y0, x0 + ax, y0 + ay, { e: 4 }) + lig(x0, y0, x0 + bx, y0 + by, { e: 4 }) + (o.t ? txt(mx, my + 5, o.t, { t: 14 }) : ''), 'moyen');
};
export const deuxDroites = (type, rot) => { const a = { paralleles: [[-90, -26, 90, -26], [-90, 26, 90, 26]], perpendiculaires: [[-90, 0, 90, 0], [0, -68, 0, 68]], secantes: [[-90, 22, 90, -22], [-80, -42, 80, 48]] }[type]; const q = a.map(([x1, y1, x2, y2]) => tourne([[x1, y1], [x2, y2]], rot, 0, 0)); return svg(210, 200, q.map((s, i) => lig(105 + s[0][0], 100 + s[0][1], 105 + s[1][0], 100 + s[1][1], { e: 4, c: i ? K.corail : K.lagon })).join('') + (type === 'perpendiculaires' ? angleDroit([105 + q[0][1][0], 100 + q[0][1][1]], [105, 100], [105 + q[1][0][0], 100 + q[1][0][1]]) : ''), 'moyen'); };
export const cercle = (quoi, a, t) => { const [x1, y1] = pt(100, 90, 70, a), [x2, y2] = pt(100, 90, 70, a + 180), [x3, y3] = pt(100, 90, 70, a + 115); const o = rond(100, 90, 70, { f: K.clair }); const seg = quoi === 'rayon' ? [100, 90, x1, y1] : quoi === 'diamètre' ? [x1, y1, x2, y2] : [x1, y1, x3, y3]; return svg(200, 180, o + lig(...seg, { e: 5, c: K.corail }) + rond(100, 90, 4, { f: K.encre }) + txt(88, 86, 'O', { t: 14 }) + (t ? (() => { const d = Math.hypot(seg[2] - seg[0], seg[3] - seg[1]), k = quoi === 'diamètre' ? .27 : .55, nx = -(seg[3] - seg[1]) / d, ny = (seg[2] - seg[0]) / d; return txt(seg[0] + (seg[2] - seg[0]) * k + nx * (15 + 12 * Math.abs(nx)), seg[1] + (seg[3] - seg[1]) * k + ny * 17 + 5, t, { t: 15 }); })() : ''), 'moyen'); };

// ---- Solides en perspective ----
export const solide = nom => {
  const t = { p: '5 5', e: 1.8 }; let a = '', f = pick(['#bfe6e2', '#ffd9cf', '#fbe6b0', '#dcd3f5']);
  if (nom === 'cube' || nom === 'pavé') { const [w, h, d] = nom === 'cube' ? [78, 78, 32] : pick([[128, 56, 34], [54, 92, 30], [120, 40, 44]]), x = 100 - (w + d) / 2, y = 80 - (h - d) / 2; a = poly([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], { f: K.blanc }) + poly([[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]], { f: '#e8eef0' }) + rect(x, y, w, h, { f }) + lig(x + d, y - d, x + d, y + h - d, t) + lig(x, y + h, x + d, y + h - d, t) + lig(x + d, y + h - d, x + w + d, y + h - d, t); }
  else if (nom === 'pyramide' || nom === 'pyramide3') { const b = nom === 'pyramide3' ? [[36, 128], [120, 146], [166, 112]] : [[34, 128], [116, 146], [170, 116], [88, 98]], S = [102, 18]; a = poly([S, b[0], b[1]], { f }) + poly([S, b[1], b[2]], { f: K.blanc }) + (b[3] ? lig(...S, ...b[3], t) + lig(...b[0], ...b[3], t) + lig(...b[3], ...b[2], t) : lig(...b[0], ...b[2], t)); }
  else if (nom === 'cylindre') a = `<path d="M50 42V122a50 16 0 0 0 100 0V42" fill="${f}" stroke="${K.encre}" stroke-width="2.5"/><ellipse cx="100" cy="42" rx="50" ry="16" fill="${K.blanc}" stroke="${K.encre}" stroke-width="2.5"/><path d="M50 122a50 16 0 0 1 100 0" fill="none" stroke="${K.encre}" stroke-width="1.8" stroke-dasharray="5 5"/>`;
  else if (nom === 'cône') a = `<path d="M100 16L46 124a54 17 0 0 0 108 0Z" fill="${f}" stroke="${K.encre}" stroke-width="2.5" stroke-linejoin="round"/><path d="M46 124a54 17 0 0 1 108 0" fill="none" stroke="${K.encre}" stroke-width="1.8" stroke-dasharray="5 5"/>`;
  else if (nom === 'boule') a = rond(100, 82, 62, { f }) + `<path d="M38 82a62 20 0 0 0 124 0" fill="none" stroke="${K.encre}" stroke-width="2"/><path d="M38 82a62 20 0 0 1 124 0" fill="none" stroke="${K.encre}" stroke-width="1.8" stroke-dasharray="5 5"/>`;
  else { const n = nom === 'prisme6' ? 6 : nom === 'prisme5' ? 5 : 3, h = pick([58, 72]), P = suite(n, i => pt(100, 38, 56, 90 + 360 / n / 2 + (n === 3 ? -38 : 0) + i * 360 / n)).map(([x, y]) => [x, 38 + (y - 38) * .36]), Q = P.map(([x, y]) => [x, y + h]); let v = ''; for (let i = 0; i < n; i++) { const j = (i + 1) % n; if ((P[i][0] - P[j][0]) >= -.01) v += poly([P[i], P[j], Q[j], Q[i]], { f }); else a += lig(...Q[i], ...Q[j], t); } P.forEach((q, i) => { const j = (i + 1) % n, k = (i + n - 1) % n; if (P[i][0] - P[j][0] < 0 && P[k][0] - P[i][0] < 0) a += lig(...q, ...Q[i], t); }); a = v + poly(P, { f: K.blanc }) + a; }
  return svg(200, 160, a, 'moyen');
};
// Assemblage de cubes : piles[y][x] = hauteur (rangée 0 au fond)
export const cubes = piles => {
  const H = piles.length, W = piles[0].length, a = 25, b = 13, h = 27; let o = '', maxZ = Math.max(...piles.flat());
  const X = (x, y) => 6 + H * a + (x - y) * a, Y = (x, y, z) => 8 + maxZ * h + (x + y) * b - z * h;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let z = 0; z < piles[y][x]; z++) {
    const p = X(x, y), q = Y(x, y, z + 1);
    o += poly([[p, q], [p + a, q + b], [p, q + 2 * b], [p - a, q + b]], { f: '#fff3cf', e: 1.8 }) + poly([[p - a, q + b], [p, q + 2 * b], [p, q + 2 * b + h], [p - a, q + b + h]], { f: '#f9b4a6', e: 1.8 }) + poly([[p + a, q + b], [p, q + 2 * b], [p, q + 2 * b + h], [p + a, q + b + h]], { f: '#ee8672', e: 1.8 });
  }
  return svg(12 + (W + H) * a, 14 + maxZ * h + (W + H) * b + 4, o, 'moyen');
};
export const patron = (cells, w, h, t = 30) => svg(w * t + 8, h * t + 8, cells.map(([x, y]) => rect(4 + x * t, 4 + y * t, t, t, { f: K.sable, e: 2 })).join(''));

// ---- Grille à toucher : rempli = cases pleines, axe = {v: x} | {h: y} | {d: 1} ----
export const grille = (w, h, o = {}) => {
  const t = Math.min(40, 300 / w); let a = '';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; a += rect(6 + x * t, 6 + y * t, t, t, { f: (o.rempli || []).includes(i) ? K.lagon : K.blanc, c: '#a9bdc6', e: 1.4, x: o.tap ? ` data-i="${i}" class="case"` : '' }); }
  const W = w * t, H = h * t, ax = o.axe;
  if (ax) a += ax.v != null ? lig(6 + ax.v * t, 0, 6 + ax.v * t, H + 12, { c: K.corail, e: 4, p: '9 7' }) : ax.h != null ? lig(0, 6 + ax.h * t, W + 12, 6 + ax.h * t, { c: K.corail, e: 4, p: '9 7' }) : lig(2, 2, W + 10, H + 10, { c: K.corail, e: 4, p: '9 7' });
  for (const [i, k] of o.objets || []) { const cx = 6 + (i % w + .5) * t, cy = 6 + (Math.floor(i / w) + .5) * t; a += `<g transform="translate(${r1(cx)} ${r1(cy)}) scale(${r1(t / 40)})" pointer-events="none">${OBJETS[k]}</g>`; }
  return svg(W + 12, H + 12, a, 'large');
};
const fl = r => `<g transform="rotate(${r})"><path d="M-12 -7h12v-8l15 15l-15 15v-8h-12z" fill="${K.corail}" stroke="${K.encre}" stroke-width="2" stroke-linejoin="round"/></g>`;
export const OBJETS = {
  est: fl(0), sud: fl(90), ouest: fl(180), nord: fl(270),
  étoile: `<path d="M0 -14l4 9l10 1l-7 7l2 10l-9 -5l-9 5l2 -10l-7 -7l10 -1z" fill="${K.or}" stroke="${K.encre}" stroke-width="2" stroke-linejoin="round"/>`,
  coquillage: `<path d="M-13 9C-16 -10 -5 -14 0 -14S16 -10 13 9Z" fill="${K.rose}" stroke="${K.encre}" stroke-width="2"/><path d="M-6 9L-8 -8M0 9V-13M6 9L8 -8" stroke="${K.encre}" stroke-width="1.5"/>`,
  ancre: `<path d="M0 -8V13M-11 3c0 13 22 13 22 0M-6 -3H6" fill="none" stroke="${K.encre}" stroke-width="3.4" stroke-linecap="round"/><circle cy="-11" r="3.4" fill="none" stroke="${K.encre}" stroke-width="3"/>`,
  crabe: `<ellipse cy="3" rx="11" ry="8" fill="${K.corail}" stroke="${K.encre}" stroke-width="2"/><path d="M-10 0l-5 -8M10 0l5 -8M-9 8l-5 5M9 8l5 5" stroke="${K.encre}" stroke-width="2.4" stroke-linecap="round"/><circle cx="-4" cy="1" r="1.6"/><circle cx="4" cy="1" r="1.6"/>`,
  palmier: `<path d="M-2 14C1 4 1 0 -1 -5" stroke="#a5683a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-1 -6C-14 -14 -15 -2 -15 1C-9 -5 -4 -6 -1 -6C-6 -14 6 -17 12 -9C5 -9 2 -8 -1 -6C8 -8 14 -2 14 3C8 -3 3 -5 -1 -6" fill="${K.vert}" stroke="${K.encre}" stroke-width="1.6" stroke-linejoin="round"/>`,
};

// ---- Tableaux et graphiques ----
export const tableau = (tete, lignes) => `<table class="tab"><thead><tr>${tete.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${lignes.map(l => `<tr>${l.map((x, i) => i ? `<td>${x === '□' ? '<span class="trou">?</span>' : x}</td>` : `<th>${x}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
export const barres = (noms, vals, pas, max, titre = '') => {
  const n = noms.length, W = 340, X0 = 44, w = (W - X0 - 8) / n, Y = v => 172 - v * 142 / max; let a = titre ? txt(W / 2, 14, titre, { t: 13 }) : '';
  for (let v = 0; v <= max; v += pas) a += lig(X0, Y(v), W - 6, Y(v), { e: 1, c: '#c4d2d9' }) + txt(X0 - 6, Y(v) + 4.5, fmt(v), { t: 12, a: 'end' });
  vals.forEach((v, i) => { if (v != null) a += rect(X0 + i * w + w * .2, Y(v), w * .6, 172 - Y(v), { f: COUL[i % 7], r: 3, e: 2 }); else a += txt(X0 + (i + .5) * w, 162, '?', { t: 24, f: K.corail }); a += txt(X0 + (i + .5) * w, 189, noms[i], { t: n > 4 ? 11 : 12.5 }); });
  return svg(W, 196, a + lig(X0, 172, W - 6, 172, { e: 2.5 }) + lig(X0, 24, X0, 172, { e: 2.5 }), 'large');
};
export const courbe = (noms, vals, pas, min, max, u) => {
  const n = noms.length, X = i => 50 + i * 270 / (n - 1), Y = v => 170 - (v - min) * 138 / (max - min); let a = '';
  for (let v = min; v <= max; v += pas) a += lig(46, Y(v), 330, Y(v), { e: 1, c: '#c4d2d9' }) + txt(42, Y(v) + 4.5, fmt(v), { t: 12, a: 'end' });
  noms.forEach((x, i) => { a += lig(X(i), 32, X(i), 170, { e: .8, c: '#dde6ea' }) + txt(X(i), 187, x, { t: 11.5 }); });
  a += `<polyline points="${vals.map((v, i) => r1(X(i)) + ',' + r1(Y(v))).join(' ')}" fill="none" stroke="${K.corail}" stroke-width="3.5" stroke-linejoin="round"/>` + vals.map((v, i) => rond(X(i), Y(v), 5, { f: K.blanc, c: K.corail, e: 3 })).join('');
  return svg(340, 194, a + txt(8, 16, u, { t: 12.5, a: 'start' }), 'large');
};
export const camembert = (noms, parts) => { const T = somme(parts); let d = -90, a = '', y = 34; parts.forEach((p, i) => { const e = d + p * 360 / T, [x1, y1] = pt(84, 86, 74, d), [x2, y2] = pt(84, 86, 74, e); a += `<path d="M84 86L${x1} ${y1}A74 74 0 ${e - d > 180 ? 1 : 0} 1 ${x2} ${y2}Z" fill="${COUL[i % 7]}" stroke="${K.encre}" stroke-width="2.5" stroke-linejoin="round"/>`; if (Math.abs(p * 360 / T - 90) < .01) { const u = pt(84, 86, 12, d), v = pt(84, 86, 12, e), m = [u[0] + v[0] - 84, u[1] + v[1] - 86]; a += `<path d="M${u}L${m}L${v}" fill="none" stroke="${K.encre}" stroke-width="2"/>`; } d = e; a += rect(176, y - 12, 15, 15, { f: COUL[i % 7], r: 3, e: 1.5 }) + txt(198, y + 1, noms[i], { t: 14, a: 'start' }); y += 27; }); return svg(330, 172, a, 'large'); };
// Points d'un motif évolutif
export const motif = etapes => { let x = 10, a = '', h = 0; etapes.forEach((pts, k) => { const w = Math.max(...pts.map(p => p[0])) + 1, H = Math.max(...pts.map(p => p[1])) + 1; pts.forEach(([i, j]) => { a += rond(x + 9 + i * 17, 26 + j * 17, 6.5, { f: COUL[k % 3], e: 1.8 }); }); a += txt(x + w * 8.5, 12, `étape ${k + 1}`, { t: 11 }); x += Math.max(w * 17, 46) + 14; h = Math.max(h, H); }); return svg(x, 26 + h * 17, a); };
// Urne : liste de couleurs
export const urne = l => { const col = { rouge: K.corail, bleue: K.bleu, verte: K.vert, jaune: K.or, violette: K.violet }; const n = l.length, k = n > 8 ? 5 : 4, L = Math.ceil(n / k); return svg(190, 46 + L * 30, `<path d="M22 16C10 60 8 ${30 + L * 30} 40 ${40 + L * 30}H150C182 ${30 + L * 30} 180 60 168 16" fill="${K.clair}" stroke="${K.encre}" stroke-width="3" stroke-linejoin="round"/>` + l.map((x, i) => rond(95 + ((i % k) - (Math.min(k, i < Math.floor(n / k) * k ? k : n % k) - 1) / 2) * 29, 20 + L * 30 - Math.floor(i / k) * 29, 12, { f: col[x], e: 2 })).join(''), 'moyen'); };
// Suite de symboles
export const SYMB = { triangle: `<path d="M0 -11L12 10H-12Z"/>`, carré: `<rect x="-10" y="-10" width="20" height="20"/>`, rond: `<circle r="11"/>`, croix: `<path d="M-9 -9L9 9M9 -9L-9 9" stroke-width="5" stroke-linecap="round"/>`, étoile: `<path d="M0 -13l4 8.500l9 1l-7 6.500l2 9.500l-8 -5l-8 5l2 -9.500l-7 -6.500l9 -1z"/>`, losange: `<path d="M0 -13L11 0L0 13L-11 0Z"/>` };
const CS = { triangle: K.corail, carré: K.lagon, rond: K.or, croix: 'none', étoile: K.violet, losange: K.vert };
export const symbole = (n, t = 30) => `<svg viewBox="-16 -16 32 32" width="${t}" height="${t}" class="symb"><g fill="${CS[n]}" stroke="${K.encre}" stroke-width="2.4" stroke-linejoin="round">${SYMB[n]}</g></svg>`;
export const symboles = l => `<div class="symbs">${l.map(n => SYMB[n] ? symbole(n) : `<b>${n}</b>`).join('')}</div>`;
export const lignesSymb = ll => `<div class="eqs">${ll.map(l => `<div>${l.map(n => SYMB[n] ? symbole(n, 28) : `<b>${n}</b>`).join(' ')}</div>`).join('')}</div>`;
// Pyramide de nombres (rangées du haut vers le bas) et carré magique
export const pyramide = r => { const w = 64, h = 36, n = r[r.length - 1].length; return svg(n * w + 8, r.length * h + 8, r.map((l, y) => l.map((v, x) => rect(4 + (n - l.length) * w / 2 + x * w, 4 + y * h, w, h, { f: v === '□' ? K.sable : K.blanc, e: 2 }) + txt(4 + (n - l.length) * w / 2 + (x + .5) * w, 4 + y * h + 24, v === '□' ? '?' : v, { t: 16, f: v === '□' ? '#c2402d' : K.encre })).join('')).join('')); };
export const carre = g => { const t = 52, n = g.length; return svg(n * t + 8, n * t + 8, g.map((l, y) => l.map((v, x) => rect(4 + x * t, 4 + y * t, t, t, { f: v === '□' ? K.sable : K.blanc, e: 2 }) + txt(4 + (x + .5) * t, 4 + y * t + 32, v === '□' ? '?' : v, { t: 18, f: v === '□' ? '#c2402d' : K.encre })).join('')).join(''), 'moyen'); };

// ---- Opération posée en colonnes ----
// lignes : chaînes déjà alignables (virgule comprise) ; op : signe ; trous : '□' possible
export const posee = (op, lignes, res = null) => {
  const dec = Math.max(...[...lignes, res || ''].map(x => (x.split(',')[1] || '').length)), aligne = op !== '×' && dec;
  const ajuste = x => { if (!aligne) return x; const [e, d = ''] = x.split(','); return e + (d ? ',' + d : ' ') + ' '.repeat(dec - d.length); };
  const l = lignes.map(ajuste), r = res && ajuste(res), n = Math.max(...l.map(x => x.length), r ? r.length : 0) + 1;
  const rang = (x, sig) => { const p = x.padStart(n - 1, ' '); return `<div class="rang"><span class="sig">${sig}</span>${[...p].map(ch => ch === ',' ? '<span class="virg">,</span>' : `<span>${ch === '□' ? '<b class="trou">?</b>' : ch === ' ' ? '' : ch}</span>`).join('')}</div>`; };
  return `<div class="posee">${l.map((x, i) => rang(x, i === l.length - 1 ? op : '')).join('')}<div class="trait"></div>${r ? rang(r, '') : ''}</div>`;
};
// Schéma en barres : le tout au-dessus, les parties dessous
export const schema = (tout, p) => { const T = somme(p.map(x => x.v)); let x = 6, a = rect(6, 6, 318, 34, { f: K.sable, r: 6 }) + txt(165, 28, tout, { t: 14 }); p.forEach((q, i) => { const w = Math.max(q.v / T * 318, 40) * 1; q.w = w; }); const k = 318 / somme(p.map(q => q.w)); p.forEach((q, i) => { const w = q.w * k; a += rect(x, 44, w, 34, { f: ['#bfe6e2', '#ffd3c9', '#dcd3f5', '#fbe6b0'][i % 4], r: 6 }) + txt(x + w / 2, 66, q.t, { t: w < 60 ? 11 : 14 }); x += w; }); return svg(330, 84, a, 'large'); };
export const schemaFois = (n, part, tout) => { const k = Math.min(n, 10), w = 318 / k; return svg(330, 84, rect(6, 6, 318, 34, { f: K.sable, r: 6 }) + txt(165, 28, tout, { t: 14 }) + suite(k, i => rect(6 + i * w, 44, w, 34, { f: '#bfe6e2', r: 5 }) + txt(6 + (i + .5) * w, 66, n > 10 && i === 8 ? '…' : part, { t: w < 40 ? 11 : 14 })).join(''), 'large'); };
OBJETS.jeton = rond(0, 0, 14, { f: K.corail, e: 2.4 }) + rond(0, 0, 8, { f: 'none', c: K.papier || '#fffdf6', e: 2 });
// ---- CP : collections, sacs de dix, groupes, bandes, rubans, assemblages ----
const obj = (k, x, y, e = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${e})">${OBJETS[k]}</g>`;
// n objets un peu en désordre ; les « barre » derniers sont rayés
export const collection = (n, k, o = {}) => { const c = Math.min(n, o.col || (n > 10 ? 7 : 5)), j = o.droit ? 0 : 5; return svg(c * 46 + 12, Math.ceil(n / c) * 42 + 10, suite(n, i => { const x = 6 + (i % c + .5) * 46 + ri(-j, j), y = 5 + (Math.floor(i / c) + .5) * 42 + ri(-j, j) * .7; return obj(k, x, y) + (i >= n - (o.barre || 0) ? lig(x - 16, y + 15, x + 16, y - 15, { c: '#c2402d', e: 4 }) : ''); }).join('')); };
// Une rangée par sorte d'objets : [[combien, quoi], …]
export const rangees = l => { const m = Math.max(...l.map(x => x[0])), t = Math.min(46, 330 / m); return svg(m * t + 12, l.length * 42 + 8, l.map(([n, k], y) => suite(n, i => obj(k, 6 + (i + .5) * t, 25 + y * 42, Math.min(1, t / 36))).join('')).join('')); };
// Sacs de dix perles et perles seules
export const sacs = (d, u) => { let o = ''; for (let i = 0; i < d; i++) { const X = 5 + (i % 5) * 67, Y = 5 + Math.floor(i / 5) * 40; o += rect(X, Y, 62, 33, { f: '#fff3cf', r: 13, e: 2 }) + suite(10, j => rond(X + 11 + (j % 5) * 10, Y + 11 + Math.floor(j / 5) * 11, 4, { f: K.or, e: 1.2 })).join(''); } const y0 = Math.ceil(d / 5) * 40 + 18; for (let i = 0; i < u; i++) o += rond(20 + (i % 7) * 27 + ri(-3, 3), y0 + Math.floor(i / 7) * 23 + ri(-2, 2), 6.5, { f: K.or, e: 1.8 }); return svg(344, y0 + (u ? Math.ceil(u / 7) * 23 - 8 : -14), o, 'large'); };
// Des groupes entourés : l = [combien dans chacun], k = l'objet
export const groupes = (l, k) => { const h = Math.ceil(Math.max(...l) / 3) * 27 + 14, c = l.length === 4 ? 2 : Math.min(3, l.length); return svg(c * 104 + 6, Math.ceil(l.length / c) * (h + 8) + 6, l.map((n, g) => { const X = 6 + (g % c) * 104, Y = 5 + Math.floor(g / c) * (h + 8); return rect(X, Y, 98, h, { f: K.blanc, r: 14, e: 2 }) + suite(n, i => obj(k, X + 21 + (i % 3) * 28, Y + 20 + Math.floor(i / 3) * 27, .62)).join(''); }).join('')); };
// Barres de dix et cubes seuls, assez gros pour être comptés du doigt
export const dizaines = (d, u) => { let o = ''; for (let i = 0; i < d; i++) o += rect(4 + i * 21, 4, 15, 120, { f: K.or, r: 2, e: 2 }) + suite(9, j => lig(4 + i * 21, 16 + j * 12, 19 + i * 21, 16 + j * 12, { e: 1.2 })).join(''); const x0 = 4 + d * 21 + (d ? 8 : 0); for (let i = 0; i < u; i++) o += rect(x0 + Math.floor(i / 5) * 24, 4 + (i % 5) * 24, 17, 17, { f: K.corail, r: 3, e: 2 }); return svg(Math.max(x0 + Math.ceil(u / 5) * 24 + 2, 120), 128, o); };
export const bande = l => { const t = Math.min(58, 332 / l.length); return svg(l.length * t + 8, 54, l.map((v, i) => rect(4 + i * t, 4, t, 46, { f: v === '□' ? K.sable : K.blanc, e: 2 }) + txt(4 + (i + .5) * t, 34, v === '□' ? '?' : v, { t: t < 42 ? 16 : 20, f: v === '□' ? '#c2402d' : K.encre })).join(''), 'large'); };
export const rubans = l => svg(344, l.length * 36 + 6, l.map((r, i) => txt(15, 28 + i * 36, r.n, { t: 19 }) + rect(34 + (r.d || 0), 11 + i * 36, r.v, 22, { f: r.f || COUL[i % 7], r: 4, e: 2 })).join(''), 'large');
export const carreaux = (n, max = 12) => svg(344, 74, rect(10, 8, n * 27, 20, { f: K.corail, r: 3, e: 2 }) + suite(max, i => rect(10 + i * 27, 38, 27, 27, { f: i % 2 ? K.blanc : K.clair, e: 1.6 })).join(''), 'large');
// Sauts sur une ligne : pts = nombres sous la ligne, pas = textes au-dessus des sauts
export const sauts = (pts, pas) => { const n = pts.length - 1, X = i => 34 + i * 276 / n, f = p => p === '?' ? '#c2402d' : K.encre; return svg(344, 94, lig(10, 60, 334, 60, { e: 3 }) + pts.map((p, i) => lig(X(i), 53, X(i), 67) + txt(X(i), 86, p, { t: 18, f: f(p) })).join('') + pas.map((p, i) => `<path d="M${r1(X(i))} 52Q${r1((X(i) + X(i + 1)) / 2)} 8 ${r1(X(i + 1))} 52" fill="none" stroke="${K.lagon}" stroke-width="3"/>` + txt((X(i) + X(i + 1)) / 2, 21, p, { t: 16, f: p === '?' ? '#c2402d' : K.encre })).join(''), 'large'); };
// Étiquettes de prix : [[nom, euros], …]
export const prix = l => svg(l.length * 112 + 4, 70, l.map(([n, p], i) => { const x = 4 + i * 112; return `<path d="M${x + 16} 4H${x + 96}a8 8 0 0 1 8 8V58a8 8 0 0 1 -8 8H${x + 16}L${x} 48V22Z" fill="${K.sable}" stroke="${K.encre}" stroke-width="2.5" stroke-linejoin="round"/>` + rond(x + 13, 35, 3.5, { f: K.blanc, e: 2 }) + txt(x + 60, 26, n, { t: 14 }) + txt(x + 60, 53, p + ' €', { t: 22, g: 900 }); }).join(''));
// Petite balance : p = 1 si la gauche est plus lourde, -1 si c'est la droite, 0 si elles sont égales
export const pese = (a, b, p) => { const g = 62 + p * 15, d = 62 - p * 15, boite = (x, y, t, f) => rect(x - 22, y - 40, 44, 38, { f, r: 6 }) + txt(x, y - 14, t, { t: 21 }); return svg(200, 128, lig(100, 34, 100, 116, { e: 6 }) + rect(66, 112, 68, 10, { f: K.sable, r: 5 }) + lig(44, g, 156, d, { e: 5 }) + rond(100, 62, 6, { f: K.corail }) + lig(14, g, 74, g, { e: 5 }) + lig(126, d, 186, d, { e: 5 }) + boite(44, g, a, '#ffd3c9') + boite(156, d, b, '#bfe6e2'), 'moyen'); };
export const deux = (...l) => `<div class="deux">${l.join('')}</div>`;
// Assemblage de formes simples : [type, x, y, largeur, hauteur, couleur]
export const assemblage = l => svg(260, 176, l.map(([k, x, y, w, h, f]) => k === 'disque' ? rond(x + w / 2, y + w / 2, w / 2, { f, e: 2.2 }) : k === 'triangle' ? poly([[x, y + h], [x + w / 2, y], [x + w, y + h]], { f, e: 2.2 }) : rect(x, y, w, h, { f, e: 2.2 })).join(''));
export const croix = pts => svg(200, 140, pts.map(([x, y]) => lig(x - 8, y - 8, x + 8, y + 8, { e: 4, c: K.corail }) + lig(x + 8, y - 8, x - 8, y + 8, { e: 4, c: K.corail })).join(''), 'moyen');
export const des = (...l) => { const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }; return svg(l.length * 84 + 4, 80, l.map((n, i) => rect(5 + i * 84, 4, 72, 72, { f: K.blanc, r: 15 }) + P[n].map(([x, y]) => rond(41 + i * 84 + x * 20, 40 + y * 20, 7, { f: COUL[i % 4], e: 1.5 })).join('')).join('')); };
export const cadre = n => svg(248, 104, suite(10, i => rect(4 + (i % 5) * 48, 4 + Math.floor(i / 5) * 48, 48, 48, { f: K.blanc, e: 2 }) + (i < n ? rond(28 + (i % 5) * 48, 28 + Math.floor(i / 5) * 48, 15, { f: K.corail, e: 2 }) : '')).join(''));
export const batons = n => { let x = 4, o = ''; for (let i = 0; i < n; i++) { o += lig(x, 4, x, 24, { e: 3 }); x += (i + 1) % 5 ? 7 : 15; } return `<svg viewBox="0 0 ${x + 2} 28" width="${x + 2}" height="28" class="batons">${o}</svg>`; };
export const teinte = (n, f, t = 30) => `<svg viewBox="-16 -16 32 32" width="${t}" height="${t}" class="symb"><g fill="${f}" stroke="${K.encre}" stroke-width="2.4" stroke-linejoin="round">${SYMB[n]}</g></svg>`;
export { euros, fix };
