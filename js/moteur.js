// Choisit la prochaine question : domaine, difficulté adaptée, jamais une question déjà posée.
import { alea, ri, pick, melange, chance, borne, suite } from './outils.js';
import { RECETTES, DOMAINES, CLASSES, CP, nomClasse, PALIER_MIN, PALIER_MAX } from './base.js';
import './q-nombres.js'; import './q-calcul.js'; import './q-poses.js'; import './q-fractions.js'; import './q-tresor.js'; import './q-mesures.js'; import './q-formes.js'; import './q-problemes.js'; import './q-logique.js'; import './q-cp-nombres.js'; import './q-cp-monde.js';

const MEMOIRE = 9000;                                     // nombre de questions gardées en mémoire par enfant
const hache = t => { let h = 0x811c9dc5, g = 0x1b873593; for (let i = 0; i < t.length; i++) { const k = t.charCodeAt(i); h = Math.imul(h ^ k, 16777619); g = Math.imul(g ^ k, 2246822519) ^ (g >>> 13); } return ((h >>> 0).toString(36) + (g >>> 0).toString(36)).slice(0, 9); };
// L'empreinte d'une question : même énoncé, mêmes nombres, même dessin = même question.
export const empreinte = q => hache([q.recette, q.t, q.cle != null ? JSON.stringify(q.cle) : '', q.type === 'choix' && !q.images ? [...q.choix].sort().join('|') : '', q.items ? q.items.map(x => x.x).sort().join('|') : '', q.paires ? q.paires.map(x => x.join('=')).sort().join('|') : ''].join('#'));

export const nouveauProfil = (nom, classe, extra = {}) => ({
  id: Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), nom, classe, perles: 0, betes: [], chapeaux: ['marin'], chapeau: 'marin', couleur: '#ff6b57', record: 0,
  dom: Object.fromEntries(DOMAINES.map(d => [d.id, { L: classe * 3, s: 0, n: 0 }])), rec: {}, vu: [], jours: {}, n: 0, ok: 0, traversees: 0, cree: new Date().toISOString().slice(0, 10), ...extra });

// Le plafond laisse l'enfant prendre un an d'avance ; il n'y a pas de plancher : on redescend jusqu'au début du CP si besoin.
export const plafond = p => Math.min(PALIER_MAX, p.classe * 3 + 5);

// Un voyage : une petite série de questions, du plus facile au plus difficile.
export const nouveauVoyage = (p, dom, n = 10) => {
  let plan; if (dom) plan = suite(n, () => dom); else {
    const faibles = [...DOMAINES].sort((a, b) => force(p, a.id) - force(p, b.id)).slice(0, 3).map(d => d.id); plan = melange(DOMAINES.map(d => d.id)); while (plan.length < n) plan.splice(ri(3, plan.length), 0, pick(faibles)); plan = plan.slice(0, n);
  }
  return { dom: dom || null, plan, n, i: 0, frein: 0, rates: 0, suite: 0, res: [], recents: [], perles: 0, montees: [] };
};
const force = (p, d) => p.dom[d].L + p.dom[d].s / 10;

const poids = (r, L, p, recents) => {
  if (recents.includes(r.id)) return 0;
  const h = p.rec[r.id]; let w = 1; if (Math.floor(r.max / 3) >= Math.floor(L / 3) && r.min >= Math.floor(L / 3) * 3 - 1) w = 1.4;     // notions au programme de l'année
  if (!h) w *= 1.5; else if (h.n >= 3 && h.ok / h.n < .6) w *= 1.8;                                                                    // jamais vue, ou encore fragile
  return w;
};
const tirer = l => { let t = l.reduce((a, [, w]) => a + w, 0) * alea(); for (const [r, w] of l) { t -= w; if (t <= 0) return r; } return l[l.length - 1][0]; };

export const fabriquer = (r, L) => { const q = r.fait(borne(L, r.min, r.max)); q.recette = r.id; q.dom = r.dom; q.L = L; q.notion = r.notion; q.id = empreinte(q); return q; };

const MEM = new WeakMap(); const dejaVu = p => { let s = MEM.get(p.vu); if (!s) MEM.set(p.vu, s = new Set(p.vu)); return s; };
export const chercher = (p, dom, L, recents = [], seules = null) => {
  const vu = dejaVu(p); let secours = null;
  for (const dL of [0, -1, 1, -2, 2]) {
    const l = L + dL; if (l < PALIER_MIN || l > PALIER_MAX) continue;
    for (const rec of dL ? [[]] : [recents, recents.slice(-1)]) {
      const c = RECETTES.filter(r => r.dom === dom && r.min <= l && l <= r.max && (!seules || seules(r))).map(r => [r, poids(r, l, p, rec)]).filter(x => x[1] > 0);
      if (!c.length) continue; for (let k = 0; k < 40; k++) { const q = fabriquer(tirer(c), l); if (!vu.has(q.id)) return q; secours = secours || q; }
    }
  }
  return secours;
};
const retenir = (p, q) => { const s = dejaVu(p); if (!s.has(q.id)) { s.add(q.id); p.vu.push(q.id); if (p.vu.length > MEMOIRE) p.vu.splice(0, 500).forEach(x => s.delete(x)); } };

export const suivante = (p, v) => {
  let dom = v.plan[v.i];
  if (v.rates >= 2 && !v.dom) { // deux erreurs de suite : une question de confiance dans un point fort
    const reste = v.plan.slice(v.i).sort((a, b) => force(p, b) - force(p, a))[0], k = v.plan.indexOf(reste, v.i);[v.plan[v.i], v.plan[k]] = [v.plan[k], v.plan[v.i]]; dom = reste;
  }
  const base = p.dom[dom].L, t = v.i / Math.max(1, v.n - 1), a = alea();
  let d = t < .25 ? -1 : t < .8 ? (a < .25 ? -1 : 0) : (v.frein ? 0 : a < .55 ? 1 : 0); if (a > .93) d -= 1; d -= v.frein;
  const L = borne(base + d, PALIER_MIN, plafond(p)), q = chercher(p, dom, L, v.recents);
  v.recents.push(q.recette); if (v.recents.length > 4) v.recents.shift(); retenir(p, q); q.defi = d > 0 && L > base; q.aide = v.rates >= 2 || (v.frein >= 2 && L === PALIER_MIN); return q;
};

const jour = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const compterJour = (p, ok, sec = 0) => { const j = p.jours[jour()] || (p.jours[jour()] = [0, 0, 0]); j[0]++; if (ok) j[1]++; j[2] += Math.min(180, Math.round(sec)); const k = Object.keys(p.jours); if (k.length > 400) delete p.jours[k.sort()[0]]; };

// essais : 1 = juste du premier coup, 2 = juste au second essai, 0 = raté. indice : l'enfant a demandé un coup de pouce.
export const noter = (p, v, q, essais, indice, sec) => {
  const e = p.dom[q.dom], ok = essais > 0, net = essais === 1 && !indice, diff = q.L - e.L, h = p.rec[q.recette] || (p.rec[q.recette] = { n: 0, ok: 0, d: '' });
  h.n++; if (essais === 1) h.ok++; h.d = (h.d + (essais === 1 ? '1' : ok ? '½' : '0')).slice(-8); if (h.n > 40) { h.n = Math.round(h.n / 2); h.ok = Math.round(h.ok / 2); }
  p.n++; if (essais === 1) p.ok++; compterJour(p, essais === 1, sec); e.n++;
  // Au début, le palier bouge vite pour trouver le bon niveau ; ensuite il faut confirmer.
  // Une erreur pèse environ trois fois plus qu'une réussite : l'enfant se stabilise là où il réussit environ deux questions sur trois du premier coup, quatre sur cinq avec le second essai.
  const essai = e.n <= 8, haut = essai ? 2 : 4, bas = essai ? -3 : -4; let g;
  if (net) g = diff > 0 ? 2 : diff === 0 ? 1 : diff === -1 ? .7 : .4; else if (ok) g = essais === 1 ? .2 : diff > 0 ? -.4 : -1; else g = diff > 0 ? -1.5 : diff === 0 ? -2.5 : -3.5;
  e.s = Math.round((e.s + g) * 100) / 100; let bouge = 0; if (e.s >= haut && e.L < plafond(p)) { e.L++; e.s = 0; bouge = 1; } else if (e.s >= haut) e.s = haut; else if (e.s <= bas) { if (e.L > PALIER_MIN) { e.L--; bouge = -1; } e.s = 1; }
  if (v) {
    if (ok) { v.rates = 0; v.suite = essais === 1 ? v.suite + 1 : 0; if (v.suite >= 2) v.frein = Math.max(0, v.frein - 1); } else { v.rates++; v.suite = 0; if (v.rates >= 2 || v.res.slice(-4).filter(x => !x).length >= 2) v.frein = Math.min(3, v.frein + 1); }
    v.res.push(essais === 1 ? 1 : ok ? .5 : 0); const gain = (essais === 1 ? 3 : ok ? 1 : 0) + (q.defi && essais === 1 ? 2 : 0) + (essais === 1 && v.suite && v.suite % 5 === 0 ? 3 : 0); v.perles += gain; p.perles += gain; if (bouge > 0 && !v.montees.includes(q.dom)) v.montees.push(q.dom); v.i++; return { bouge, gain };
  }
  return { bouge, gain: 0 };
};

// Étoiles d'une île pour la classe de l'enfant : 0 à 3 ; 4 = en avance.
export const etoiles = (p, d) => borne(p.dom[d].L - p.classe * 3, 0, 4);
export const nomPalier = L => `${nomClasse(Math.floor(L / 3))} · ${['début', 'milieu', 'fin'][(L - PALIER_MIN) % 3]} d’année`;
// Changer de classe garde les acquis : un domaine en retard repart du début de la nouvelle classe seulement si l'on monte et qu'il était presque au niveau.
export const changerClasse = (p, c) => { const av = p.classe; p.classe = c; for (const d of DOMAINES) { const e = p.dom[d.id]; if (c > av && e.L >= av * 3 + 1 && e.L < c * 3) { e.L = c * 3; e.s = 0; e.n = 0; } if (e.L > plafond(p)) { e.L = plafond(p); e.s = 0; } if (c < av && e.L > c * 3 + 2) { e.L = c * 3 + 1; e.s = 0; e.n = 0; } } };

// Défi éclair : du calcul mental à réponse unique, un peu en dessous du niveau pour aller vite.
const RAPIDES = new Set(['c_add', 'c_mul', 'c_double', 'c_dizaines', 'c_x10', 'c_presque', 'c_sous_petit', 'c_complement', 'c_zeros', 'c_x4x8', 'c_decimaux', 'c_moitie_impair', 'c_div48', 'cp_add', 'cp_sous', 'cp_double', 'cp_pas12', 'cp_dix', 'cp_complement', 'cp_petit', 'cp_neuf', 'cp_moins']);
export const eclair = (p, recent) => { const L = Math.max(PALIER_MIN, p.dom.calcul.L - ri(1, 2)); for (let k = 0; k < 60; k++) { const q = fabriquer(pick(RECETTES.filter(r => RAPIDES.has(r.id) && r.min <= L && L <= r.max)), L); if (q.type === 'saisie' && q.champs.length === 1 && !q.dessin && !recent.includes(q.id)) return q; } return fabriquer(RECETTES.find(r => r.id === (L < 0 ? 'cp_add' : 'c_mul')), Math.min(L, 11)); };
// Le nom d'un domaine, adapté au CP : pas encore de fractions ni de décimaux.
export const nomDomaine = (d, p) => p.classe === CP && d.cp || d.nom;
export { RECETTES, DOMAINES, CLASSES, CP, nomClasse, PALIER_MIN, PALIER_MAX, chance };
