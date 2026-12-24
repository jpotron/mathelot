// Garde la progression sur l'appareil, avec une copie de secours. Rien ne part sur Internet.
import { nouveauProfil, DOMAINES, CP, PALIER_MIN, PALIER_MAX } from './moteur.js';

const CLE = 'mathelot-1', SECOURS = 'mathelot-1-secours', VERSION = 1;
const nombre = (x, d, min = 0, max = 1e9) => Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : d;

// Remet d'aplomb un profil venu du stockage ou d'un fichier : ce qui manque ou est abimé reprend une valeur sure.
export const reparer = x => {
  if (!x || typeof x !== 'object' || typeof x.nom !== 'string') return null;
  const classe = Math.round(nombre(x.classe, 0, CP, 4)), p = nouveauProfil(x.nom.slice(0, 20), classe);
  if (typeof x.id === 'string' && /^[a-z0-9]{4,30}$/.test(x.id)) p.id = x.id;
  for (const k of ['perles', 'record', 'n', 'ok', 'traversees']) p[k] = Math.round(nombre(x[k], 0));
  for (const k of ['betes', 'chapeaux']) if (Array.isArray(x[k])) p[k] = [...new Set(x[k].filter(v => typeof v === 'string' && v.length < 30))];
  if (!p.chapeaux.includes('marin')) p.chapeaux.unshift('marin');
  if (p.chapeaux.includes(x.chapeau)) p.chapeau = x.chapeau;
  if (/^#[0-9a-f]{6}$/i.test(x.couleur)) p.couleur = x.couleur;
  if (/^\d{4}-\d\d-\d\d$/.test(x.cree)) p.cree = x.cree;
  if (typeof x.lecture === 'boolean') p.lecture = x.lecture;
  for (const d of DOMAINES) { const e = x.dom && x.dom[d.id]; if (e) p.dom[d.id] = { L: Math.round(nombre(e.L, classe * 3, PALIER_MIN, PALIER_MAX)), s: nombre(e.s, 0, -9, 9), n: Math.round(nombre(e.n, 0)) }; }
  if (x.rec && typeof x.rec === 'object') for (const [k, r] of Object.entries(x.rec)) if (/^[a-z0-9_]{2,40}$/.test(k) && r) p.rec[k] = { n: nombre(r.n, 0), ok: nombre(r.ok, 0), d: String(r.d || '').slice(-8) };
  if (Array.isArray(x.vu)) p.vu = x.vu.filter(v => typeof v === 'string' && v.length < 16);
  if (x.jours && typeof x.jours === 'object') for (const [k, j] of Object.entries(x.jours)) if (/^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(j)) p.jours[k] = [0, 1, 2].map(i => nombre(j[i], 0));
  if (x.voyage && Array.isArray(x.voyage.plan) && x.voyage.i < x.voyage.n && Array.isArray(x.voyage.res)) p.voyage = x.voyage;
  return p;
};
const lire = cle => { try { const d = JSON.parse(localStorage.getItem(cle)); if (!d || !Array.isArray(d.profils)) return null; return { version: VERSION, actif: d.actif || null, son: d.son !== false, lecture: !!d.lecture, profils: d.profils.map(reparer).filter(Boolean) }; } catch { return null; } };

export const etat = lire(CLE) || lire(SECOURS) || { version: VERSION, actif: null, son: true, lecture: false, profils: [] };
export const actif = () => etat.profils.find(p => p.id === etat.actif) || null;
// Lecture à voix haute : réglée par enfant ; d'office au CP, où l'on apprend seulement à lire.
export const lecture = p => p.lecture ?? (etat.lecture || p.classe === CP);
let alerte = () => {}; export const surEchec = f => { alerte = f; };
export const sauver = (secours = false) => {
  const t = JSON.stringify(etat);
  try { localStorage.setItem(CLE, t); if (secours) localStorage.setItem(SECOURS, t); return true; }
  catch { try { localStorage.removeItem(SECOURS); localStorage.setItem(CLE, t); return true; } catch { alerte(); return false; } }
};
// Demande au téléphone de ne pas effacer la sauvegarde quand la place manque.
export const proteger = async () => { try { return !!(navigator.storage && navigator.storage.persist && await navigator.storage.persist()); } catch { return false; } };

export const fichier = p => { const { voyage, ...x } = p; return new File([JSON.stringify({ mathelot: VERSION, profil: x })], `mathelot-${p.nom.normalize('NFD').replace(/[^a-zA-Z0-9]+/g, '').toLowerCase() || 'sauvegarde'}-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' }); };
// Reprend un fichier de sauvegarde : remplace le profil de même identifiant, sinon l'ajoute.
export const importer = texte => {
  let d; try { d = JSON.parse(texte); } catch { return null; }
  const p = d && d.mathelot && reparer(d.profil); if (!p) return null;
  const i = etat.profils.findIndex(x => x.id === p.id); if (i >= 0) etat.profils[i] = p; else etat.profils.push(p);
  etat.actif = p.id; sauver(true); return p;
};
