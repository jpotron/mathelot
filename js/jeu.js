// Les écrans du jeu : accueil, carte des îles, voyage, défi éclair, aquarium, coffre, espace parents.
import { CLASSES, CP, nomClasse, nomDomaine, PALIER_MIN, PALIER_MAX, DOMAINES, RECETTES, nouveauProfil, nouveauVoyage, suivante, noter, etoiles, nomPalier, changerClasse, eclair, compterJour } from './moteur.js';
import { html, pick, borne, uniques, pl, fmt } from './outils.js';
import { etat, actif, sauver, proteger, fichier, importer, surEchec, lecture } from './sauvegarde.js';
import { BETES, CHAPEAUX, COULEURS, pi, chapeauSeul, ile, bateau, ICO } from './creatures.js';
import { son, vibrer, dire, taire, peutLire } from './sons.js';
import { monter, solution, essaisPermis, el, bouton } from './questions.js';

const app = document.getElementById('app'), couche = document.getElementById('couche'), annonce = document.getElementById('annonce');
let menage = [], ici = null, installer = null; const pont = window.MathelotAndroid || null;   // présent dans l'application Android
const quitter = f => menage.push(f);
const aller = (f, ...a) => { taire(); menage.forEach(x => x()); menage = []; couche.innerHTML = ''; app.innerHTML = ''; app.className = f.name; ici = f; window.scrollTo(0, 0); f(...a); if (f !== carte && f !== accueil && !(history.state && history.state.mer)) history.pushState({ mer: 1 }, ''); };
window.addEventListener('popstate', () => { if (actif() && ici !== carte && ici !== accueil) aller(carte); });
// Touche retour de l'application Android : vrai si le jeu a trouvé quelque chose à fermer.
window.retour = () => { const d = couche.querySelector('dialog[open]'), a = app.querySelector('.ardoise .clair'); if (d) d.close(); else if (a) a.click(); else if (ici !== carte && actif()) aller(carte); else return false; return true; };
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; });
const surTouche = f => { const g = e => { if (!couche.childElementCount && !e.ctrlKey && !e.metaKey && !e.altKey) f(e); }; window.addEventListener('keydown', g); quitter(() => window.removeEventListener('keydown', g)); };
const domaine = id => DOMAINES.find(d => d.id === id), GRAND = 'gros';
const lu = t => { annonce.textContent = ''; setTimeout(() => { annonce.textContent = t; }, 60); };

// Une feuille qui monte du bas de l'écran.
const feuille = (contenu, cls = '') => { const d = el('dialog', 'feuille ' + cls); if (typeof contenu === 'string') d.innerHTML = contenu; else d.append(...[].concat(contenu)); const f = bouton('rond fermer', ICO.fermer, () => d.close(), 'Fermer'); d.prepend(f); d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); couche.append(d); d.showModal(); return d; };
const confirmer = (titre, texte, oui, f) => { const d = feuille(`<h2>${titre}</h2><p>${texte}</p>`); const r = el('div', 'rangee'); r.append(bouton('gros clair', 'Annuler', () => d.close()), bouton('gros danger', oui, () => { d.close(); f(); })); d.append(r); };
const mot = t => { const m = el('div', 'mot', t); m.setAttribute('role', 'status'); document.body.append(m); setTimeout(() => m.remove(), 3200); };
surEchec(() => mot('La mémoire du téléphone est pleine : la progression ne peut plus être enregistrée.'));

// ---- Rangs ----
const RANGS = [[0, 'Moussaillon'], [3, 'Mousse'], [8, 'Matelot'], [15, 'Gabier'], [25, 'Quartier-maitre'], [40, 'Bosco'], [60, 'Second'], [90, 'Capitaine'], [130, 'Commodore'], [180, 'Amiral']];
const rang = n => RANGS.filter(r => r[0] <= n).pop()[1], apres = n => RANGS.find(r => r[0] > n);
const barre = (n, res, cls = '') => `<div class="echelle ${cls}" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${res[i] === 1 ? 'bien' : res[i] === .5 ? 'moyen' : res[i] === 0 ? 'rate' : ''}"></i>`).join('')}</div>`;
const etoile3 = k => `<span class="etoiles" aria-label="${k >= 4 ? '3 étoiles et de l’avance' : pl(Math.min(3, k), 'étoile') + ' sur 3'}">${[1, 2, 3].map(i => `<b class="${i <= k ? 'pleine' : ''}${k > 3 ? ' avance' : ''}">${ICO.etoile}</b>`).join('')}</span>`;

// ---- Accueil : qui joue ? ----
function accueil(nouveau = false) {
  if (etat.profils.length && !nouveau) {
    app.innerHTML = `<div class="titre"><div class="proue">${pi(etat.profils[0].couleur, etat.profils[0].chapeau, 'joie')}</div><h1>Mathelot</h1><p>Qui prend la mer ?</p></div>`;
    const l = el('div', 'equipage'); for (const p of etat.profils) l.append(bouton('marin', `${pi(p.couleur, p.chapeau)}<span><strong>${html(p.nom)}</strong><small>${nomClasse(p.classe)} · ${rang(p.traversees)}</small></span>`, () => { etat.actif = p.id; sauver(); son('bulle'); aller(carte); }));
    l.append(bouton('marin neuf', `${ICO.plus}<span><strong>Nouveau matelot</strong></span>`, () => aller(accueil, true))); app.append(l); return;
  }
  let classe = null, couleur = COULEURS[0];
  app.innerHTML = `<div class="titre"><div class="proue">${pi(couleur, 'marin', 'joie')}</div><h1>Mathelot</h1><p>L’archipel des maths</p></div>
    <form class="carnet"><p class="bulle">Salut ! Moi, c’est <strong>Pi</strong>. J’ai huit bras, mais j’ai besoin de ta tête pour explorer les neuf îles.</p>
    <label for="nom">Comment t’appelles-tu ?</label><input id="nom" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Ton prénom">
    <h2>Tu es en quelle classe ?</h2><div class="classes"></div><h2>De quelle couleur suis-je ?</h2><div class="couleurs"></div></form>`;
  const f = app.querySelector('form'), nom = f.querySelector('input'), go = bouton(GRAND, 'Embarquer !', () => partir());
  const cl = f.querySelector('.classes'); CLASSES.forEach((c, i) => cl.append(bouton('classe', c === '6e' ? '6<sup>e</sup>' : c, () => { classe = i + CP; son('touche'); [...cl.children].forEach((b, j) => { b.classList.toggle('pris', j === i); b.setAttribute('aria-pressed', j === i); }); etatBouton(); })));
  const co = f.querySelector('.couleurs'); COULEURS.forEach((c, i) => { const b = bouton('pastille' + (i ? '' : ' pris'), '', () => { couleur = c; son('bulle'); [...co.children].forEach(x => x.classList.toggle('pris', x === b)); app.querySelector('.proue').innerHTML = pi(c, 'marin', 'joie'); }, 'Couleur ' + (i + 1)); b.style.background = c; co.append(b); });
  const etatBouton = () => { go.disabled = classe === null || !nom.value.trim(); }; nom.addEventListener('input', etatBouton); etatBouton();
  const partir = () => { if (go.disabled) return; const p = nouveauProfil(nom.value.trim(), classe, { couleur }); etat.profils.push(p); etat.actif = p.id; sauver(true); proteger(); son('fin'); aller(carte); };
  f.addEventListener('submit', e => { e.preventDefault(); nom.blur(); partir(); }); f.append(go);
  if (etat.profils.length) app.append(bouton('lien', 'Revenir', () => aller(accueil))); else { const i = bouton('lien', 'J’ai déjà une sauvegarde', () => choisirFichier()); app.append(i); }
}
const choisirFichier = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.addEventListener('change', async () => { const f = i.files[0]; if (!f) return; const p = importer(await f.text()); if (p) { mot(`La progression de ${html(p.nom)} est revenue.`); aller(carte); } else mot('Ce fichier n’est pas une sauvegarde de Mathelot.'); }); i.click(); };

// ---- La carte ----
const POS = [27, 70, 34, 73, 30, 68, 27, 71, 46], PAS = 132;
const conseil = p => [...DOMAINES].sort((a, b) => (p.dom[a.id].L + p.dom[a.id].s / 5) - (p.dom[b.id].L + p.dom[b.id].s / 5) || p.dom[a.id].n - p.dom[b.id].n)[0].id;
const entete = p => {
  const h = el('header', 'pavillon'); h.append(bouton('matelot', `${pi(p.couleur, p.chapeau)}<span><strong>${html(p.nom)}</strong><small>${rang(p.traversees)} · ${nomClasse(p.classe)}</small></span>`, () => aller(etat.profils.length ? accueil : carte), 'Changer de joueur'));
  h.append(el('span', 'bourse', `${ICO.perle}<b>${fmt(p.perles)}</b>`), bouton('rond', ICO.reglage, () => aller(parents), 'Réglages et espace parents')); return h;
};
const menu = ou => { const n = el('nav', 'menu'); for (const [f, i, t] of [[carte, 'carte', 'Carte'], [aquarium, 'poisson', 'Aquarium'], [defi, 'eclair', 'Éclair'], [coffre, 'chapeau', 'Coffre']]) { const b = bouton(f === ou ? 'ici' : '', `${ICO[i]}<span>${t}</span>`, () => { son('touche'); aller(f); }); if (f === ou) b.setAttribute('aria-current', 'page'); n.append(b); } return n; };
const cle = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function carte() {
  const p = actif(); if (!p) return aller(accueil); app.append(entete(p));
  const v = p.voyage, s = el('section', 'cap'), ap = apres(p.traversees);
  s.innerHTML = `<div class="nef">${bateau(p.couleur)}</div><div><h1>${v ? 'Ton voyage t’attend' : 'Prêt à lever l’ancre ?'}</h1><p>${v ? `Question ${v.i + 1} sur ${v.n}${v.dom ? `, ${domaine(v.dom).ile}` : ''}` : ap ? `Encore ${pl(ap[0] - p.traversees, 'voyage')} pour devenir ${ap[1]}` : 'Dix questions de toutes les îles'}</p></div>`;
  s.append(bouton(GRAND, v ? 'Reprendre' : 'Prendre la mer', () => { son('bulle'); aller(voyage, v || nouveauVoyage(p, null, 10)); })); app.append(s);
  const m = el('section', 'archipel'), H = PAS * 9 + 30, c = conseil(p), y = i => 78 + i * PAS; m.style.height = H + 'px';
  let route = `M${POS[0]} ${y(0)}`; for (let i = 1; i < 9; i++) route += `C${POS[i - 1]} ${y(i - 1) + 80} ${POS[i]} ${y(i) - 80} ${POS[i]} ${y(i)}`;
  const fond = (r, k) => POS.map((x, i) => `<ellipse cx="${x}" cy="${y(i) + 6}" rx="${r}" ry="${r * 2.6}" class="fond${k}"/>`).join('');
  m.innerHTML = `<svg class="fonds" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">${fond(30, 0)}<path d="${route}" class="route"/>${fond(23, 1)}</svg>`;
  DOMAINES.forEach((d, i) => { const b = bouton('iles', `${d.id === c ? `<span class="fanion">${ICO.drapeau}</span>` : ''}${ile(d.id)}<strong>${d.ile}</strong>${etoile3(etoiles(p, d.id))}`, () => escale(p, d)); b.style.left = POS[i] + '%'; b.style.top = y(i) - 62 + 'px'; m.append(b); });
  app.append(m, menu(carte));
}
const escale = (p, d) => {
  const e = p.dom[d.id], k = etoiles(p, d.id), a = RECETTES.filter(r => r.dom === d.id && r.min <= e.L && e.L <= r.max).map(r => r.notion), n = uniques(a).slice(0, 5);
  const f = feuille(`<div class="escale">${ile(d.id)}<h2>${d.ile}</h2><p class="sous">${nomDomaine(d, p)}</p>${etoile3(k)}<div class="jauge" role="img" aria-label="Progression vers le prochain niveau"><i style="width:${Math.round(borne(e.s, .15, 4) / 4 * 100)}%"></i></div><p class="petit">${k > 3 ? 'Tu as de l’avance sur ta classe !' : 'Remplis la jauge pour passer au niveau suivant.'}</p><ul class="notions">${n.map(x => `<li>${html(x)}</li>`).join('')}</ul></div>`);
  f.append(bouton(GRAND, 'Accoster : 8 questions', () => { f.close(); const go = () => { son('bulle'); aller(voyage, nouveauVoyage(p, d.id, 8)); }; if (p.voyage) confirmer('Changer de cap ?', 'Le voyage commencé sera abandonné. Tes perles et tes progrès restent acquis.', 'Changer de cap', go); else go(); }));
};

// ---- Un voyage ----
const BRAVO = ['Bravo !', 'Exact !', 'Bien vu !', 'En plein dans le mille !', 'Bien calculé !', 'Vent dans le dos !', 'Tu as l’œil !', 'Impeccable !', 'C’est ça !', 'Joli coup de barre !', 'Droit au but !', 'Tu tiens le cap !'];
const RETENTE = ['Tu as insisté, et tu as trouvé !', 'Voilà ! Le deuxième essai était le bon.', 'Tu as corrigé ta route : bravo !', 'Bien rattrapé !'];
const PRESQUE = ['Pas tout à fait. Lis l’indice et réessaie.', 'Presque ! Prends ton temps et réessaie.', 'Vérifie encore une fois avec l’indice.', 'On change de cap : regarde l’indice.'];
const TANTPIS = ['Regarde comment on fait :', 'Celle-là était coriace. Voici le chemin :', 'On apprend aussi comme ça. Regarde :', 'Pas grave, voici l’explication :'];
let derniers = []; const varie = l => { const r = pick(l.filter(x => !derniers.includes(x)).length ? l.filter(x => !derniers.includes(x)) : l); derniers = [r, ...derniers].slice(0, 5); return r; };

// Sur un petit écran, le dessin rétrécit (jusqu'à 60 %) pour que la question et la réponse tiennent sans défiler.
const ajuster = f => { f.style.paddingBottom = ''; const s = f.querySelector('.figure > svg.dessin'); if (!s) return; s.style.width = ''; const trop = f.scrollHeight - f.clientHeight; if (trop <= 0) return; const b = s.getBoundingClientRect(); if (b.height) s.style.width = Math.round(b.width * Math.max(.6, (b.height - trop - 2) / b.height)) + 'px'; };
function voyage(v) {
  const p = actif(); let q, c, debut, fini = false, bilan = null, ardoise = null;
  app.innerHTML = `<header class="route"><span class="g"></span><div class="mer"><span class="nef">${bateau(p.couleur)}</span><div class="graduation"></div></div><span class="bourse">${ICO.perle}<b></b></span></header>
    <div class="feuillet"><div class="tete"><span class="lieu"></span><span class="d"></span></div><p class="texte"></p><div class="figure"></div><div class="rep"></div><div class="aide" hidden></div></div>
    <footer class="pont"><div class="touches"></div><div class="actions"></div></footer>`;
  const $ = s => app.querySelector(s), z = { texte: $('.texte'), dessin: $('.figure'), rep: $('.rep'), clavier: $('.touches') }, aide = $('.aide'), actions = $('.actions');
  $('.g').append(bouton('rond', ICO.fermer, () => aller(carte), 'Retour à la carte'));
  const valider = bouton(GRAND, 'Valider', () => juger()), pouce = bouton('outil', `${ICO.pouce}<span>Indice</span>`, () => { v.indice = true; sauver(); montrerAide(); }), crayon = bouton('outil', `${ICO.crayon}<span>Ardoise</span>`, () => tableau());
  actions.append(pouce, crayon, valider);
  const avance = () => { $('.graduation').innerHTML = barre(v.n, v.res); $('.nef').style.left = `${borne(v.i / v.n * 100, 0, 100)}%`; $('.bourse b').textContent = fmt(p.perles); };
  const montrerAide = (texte = '', parle = true) => { if (!q.indice && !q.schema) return; aide.hidden = false; aide.innerHTML = `${pi(p.couleur, p.chapeau, 'pense')}<div>${texte ? `<strong>${texte}</strong>` : ''}${q.indice ? `<p>${html(q.indice)}</p>` : ''}${q.schema || ''}</div>`; pouce.disabled = true; if (c.aide) c.aide(); aide.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); if (parle && lecture(p)) dire([texte, q.indice].filter(Boolean).join('\n')); };
  const pret = tout => { if (fini) return; valider.disabled = !c.prete() && !c.suivant; if (tout === true && c.seul) conclure(c.valeur() === 0 ? 1 : c.valeur() < 3 ? 2 : 0); };
  const charger = () => {
    q = v.q || suivante(p, v); v.q = q; v.essai = v.essai || 0; p.voyage = v; sauver(); fini = false; ardoise = null; debut = performance.now(); taire();
    aide.hidden = true; aide.innerHTML = ''; pouce.disabled = !q.indice; actions.hidden = false; app.querySelector('.retour')?.remove(); app.querySelector('.ardoise')?.remove(); app.dataset.type = q.type;
    $('.lieu').textContent = domaine(q.dom).ile; const d = $('.d'); d.innerHTML = q.defi ? `<b class="prime">Défi ${ICO.perle}+2</b>` : ''; if (peutLire()) d.append(bouton('rond petit', ICO.voix, () => dire(enonce()), 'Lire la question à voix haute'));
    c = monter(q, z, pret); valider.hidden = !!c.seul; valider.disabled = !c.suivant; if (!c.seul) valider.disabled = !c.prete(); ajuster($('.feuillet')); $('.feuillet').scrollTop = 0; avance(); lu(z.texte.textContent);
    if (q.aide || v.indice || v.essai) montrerAide(v.essai ? PRESQUE[1] : '', false); if (lecture(p)) dire(enonce());
  };
  const enonce = () => q.t + (q.type === 'choix' && !q.images ? '\n' + q.choix.join('\n') : /multi|ordre/.test(q.type) && q.items.some(x => /[a-zé]{3}/.test(x.x)) ? '\n' + q.items.map(x => x.x).join('\n') : '');
  const juger = () => {
    if (fini) return; if (!c.prete()) { if (c.suivant) c.suivant(); return; }
    if (c.juste()) return conclure(v.essai ? 2 : 1);
    v.essai++; son('rate'); vibrer(60); z.rep.classList.remove('secoue'); void z.rep.offsetWidth; z.rep.classList.add('secoue');
    if (v.essai >= essaisPermis(q)) return conclure(0); sauver(); c.vider(); valider.disabled = !c.prete(); const t = varie(PRESQUE); montrerAide(t); lu(t);
  };
  const conclure = e => {
    fini = true; taire(); const r = noter(p, v, q, e, !!v.indice, (performance.now() - debut) / 1000); if (!e) (v.fautes = v.fautes || []).push(q.notion); delete v.q; v.essai = 0; v.indice = false;
    if (v.i >= v.n) bilan = terminer(p, v); sauver(!!bilan || v.i % 4 === 0); c.montrer(); avance(); actions.hidden = true; z.clavier.innerHTML = ''; app.querySelector('.ardoise')?.remove(); if (e) son(r.gain > 3 ? 'super' : 'bon'); else if (c.seul) son('rate');
    const titre = e === 1 ? varie(BRAVO) : e ? varie(RETENTE) : varie(TANTPIS), sol = e ? '' : solution(q), f = el('section', 'retour ' + (e ? 'bien' : 'a-revoir'));
    f.innerHTML = `<div class="mine">${pi(p.couleur, p.chapeau, e ? 'joie' : 'doux')}</div><div class="dit"><strong>${titre}</strong>${sol ? `<div class="sol">${sol}</div>` : ''}${q.expl && q.expl !== (q.choix || [])[q.bon] ? `<p class="expl">${html(q.expl)}</p>` : ''}${!e && q.schema ? q.schema : ''}${r.gain ? `<span class="gain">${ICO.perle}+${r.gain}${v.suite >= 5 && v.suite % 5 === 0 ? ` · ${v.suite} réussites de suite !` : ''}</span>` : ''}</div>`;
    const s = bouton(GRAND, bilan ? 'Voir le butin' : 'Continuer', () => { if (bilan) aller(arrivee, bilan); else charger(); }); f.append(s); app.append(f); $('.feuillet').style.paddingBottom = f.offsetHeight + 12 + 'px'; const bas = z.rep.getBoundingClientRect().bottom - f.getBoundingClientRect().top; if (bas > 0) $('.feuillet').scrollBy({ top: bas + 14, behavior: 'smooth' }); lu(titre + ' ' + f.querySelector('.dit').textContent); s.focus({ preventScroll: true });
    if (!e && lecture(p)) dire([titre, q.type === 'choix' && !q.images ? q.choix[q.bon] : '', q.expl].filter(Boolean).join('\n'));
  };
  // L'ardoise : pour poser un calcul ou faire un dessin avec le doigt.
  const tableau = () => {
    const a = el('section', 'ardoise', '<canvas aria-label="Ardoise pour dessiner avec le doigt"></canvas>'), t = el('div', 'rangee'), k = a.querySelector('canvas'); ardoise = ardoise || []; let trait = null;
    t.append(bouton('outil', `${ICO.gomme}<span>Effacer</span>`, () => { ardoise.length = 0; peindre(); }), bouton('gros clair', 'Ranger l’ardoise', () => { a.remove(); $('.feuillet').style.paddingBottom = ''; })); a.prepend(t); app.append(a); const g = k.getContext('2d'), dpr = window.devicePixelRatio || 1, B = k.getBoundingClientRect(); k.width = B.width * dpr; k.height = B.height * dpr; g.scale(dpr, dpr);
    const peindre = () => { g.clearRect(0, 0, B.width, B.height); g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.13)'; g.beginPath(); for (let x = 28; x < B.width; x += 28) { g.moveTo(x, 0); g.lineTo(x, B.height); } for (let y = 28; y < B.height; y += 28) { g.moveTo(0, y); g.lineTo(B.width, y); } g.stroke(); g.lineWidth = 3.4; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fffdf6'; for (const l of ardoise) { g.beginPath(); l.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (l.length === 1) g.lineTo(l[0][0] + .1, l[0][1]); g.stroke(); } };
    const ou = e => { const r = k.getBoundingClientRect(); return [Math.round(e.clientX - r.left), Math.round(e.clientY - r.top)]; }; k.addEventListener('pointerdown', e => { try { k.setPointerCapture(e.pointerId); } catch { /* pointeur déjà parti */ } trait = [ou(e)]; ardoise.push(trait); peindre(); }); k.addEventListener('pointermove', e => { if (trait) { trait.push(ou(e)); peindre(); } }); ['pointerup', 'pointercancel'].forEach(n => k.addEventListener(n, () => { trait = null; })); peindre(); const f = $('.feuillet'); f.style.paddingBottom = Math.max(18, f.offsetTop + f.offsetHeight - a.offsetTop + 12) + 'px'; f.scrollTop = 0;   // la question reste lisible au-dessus de l'ardoise
  };
  surTouche(e => { if (fini) { if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') app.querySelector('.retour .gros')?.click(); return; } if (e.key === 'Enter' && !['BUTTON'].includes(document.activeElement?.tagName)) return juger(); const k = /^\d$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'efface' : /^[.,]$/.test(e.key) ? ',' : null; if (k && c.frappe) { e.preventDefault(); c.frappe(k); } });
  charger();
}
const terminer = (p, v) => {
  const avant = rang(p.traversees), justes = v.res.filter(x => x > 0).length, reste = BETES.filter(b => !p.betes.includes(b.id)); let bete = null, bonus = 0; p.traversees++; p.voyage = null;
  if (justes >= Math.ceil(v.n * .4)) { if (reste.length) { bete = pick(reste); p.betes.push(bete.id); } else { bonus = 15; p.perles += bonus; } }
  return { v, justes, bete, bonus, rang: rang(p.traversees) !== avant ? rang(p.traversees) : null };
};
function arrivee(b) {
  const p = actif(), { v } = b, taux = b.justes / v.n, titre = taux === 1 ? 'Traversée parfaite !' : taux >= .8 ? 'Quel vent dans les voiles !' : taux >= .5 ? 'Belle traversée !' : 'Tu as tenu bon dans la tempête', dit = taux >= .5 ? `${pl(b.justes, 'bonne réponse', 'bonnes réponses')} sur ${v.n}` : `${pl(b.justes, 'bonne réponse', 'bonnes réponses')} sur ${v.n}. Le prochain voyage sera plus calme.`;
  son('fin'); app.innerHTML = `<div class="titre"><div class="proue">${pi(p.couleur, p.chapeau, 'joie')}</div><h1>${titre}</h1><p>${dit}</p>${barre(v.n, v.res)}<p class="bourse">${ICO.perle}<b>+${v.perles + b.bonus}</b></p></div>`;
  if (b.bete) { const s = bouton('surprise', `<span class="bulle-air">?</span><span>Une bulle remonte… Touche-la !</span>`, () => { son('bulle'); const c = el('div', 'surprise ouverte', `${b.bete.dessin()}<strong>${b.bete.nom}</strong><p>${b.bete.dit}</p><small>Il rejoint ton aquarium (${p.betes.length} sur ${BETES.length})</small>`); s.replaceWith(c); setTimeout(() => son('etoile'), 200); lu(`${b.bete.nom}. ${b.bete.dit}`); }); app.append(s); }
  else if (b.bonus) app.append(el('p', 'note', 'Ton aquarium est complet : tu gagnes 15 perles de plus.')); else app.append(el('p', 'note', `Il faut ${Math.ceil(v.n * .4)} réussites pour attirer un animal marin. Tu y étais presque !`));
  const l = el('ul', 'journal'); if (b.rang) l.append(el('li', 'or', `${ICO.etoile}<span>Nouveau grade : <strong>${b.rang}</strong></span>`)); for (const d of v.montees) l.append(el('li', 'or', `${ICO.etoile}<span>Niveau suivant : <strong>${nomDomaine(domaine(d), p)}</strong></span>`)); for (const n of uniques(v.fautes || []).slice(0, 3)) l.append(el('li', '', `${ICO.drapeau}<span>À revoir bientôt : ${html(n)}</span>`)); if (l.childElementCount) app.append(l);
  const r = el('div', 'rangee fin'); r.append(bouton('gros clair', 'La carte', () => aller(carte)), bouton(GRAND, 'Encore un voyage', () => aller(voyage, nouveauVoyage(p, v.dom, v.n)))); app.append(r);
}

// ---- Défi éclair : une minute de calcul mental ----
function defi() {
  const p = actif(); app.append(entete(p)); const s = el('section', 'panneau centre', `${ile('calcul')}<h1>Défi éclair</h1><p>Une minute de calcul mental. Combien en réussis-tu ?</p><p class="record">Ton record : <b>${p.record}</b></p>`); s.append(bouton(GRAND, 'C’est parti !', () => aller(chrono))); app.append(s, menu(defi));
}
function chrono() {
  const p = actif(), DUREE = 60; let fin = performance.now() + DUREE * 1000, ok = 0, n = 0, q, c, bloque = false, recents = [], mort = false, tic = 0; app.innerHTML = `<header class="route"><span class="g"></span><div class="temps"><i></i></div><span class="score">0</span></header><div class="feuillet eclair"><p class="texte"></p><div class="figure"></div><div class="rep"></div><p class="verdict" role="status"></p></div><footer class="pont"><div class="touches"></div></footer>`;
  const $ = s => app.querySelector(s), z = { texte: $('.texte'), dessin: $('.figure'), rep: $('.rep'), clavier: $('.touches') }; $('.g').append(bouton('rond', ICO.fermer, () => aller(defi), 'Arrêter'));
  const suite = () => { q = eclair(p, recents); recents = [...recents, q.id].slice(-60); $('.verdict').textContent = ''; $('.verdict').className = 'verdict'; c = monter(q, z, change); bloque = false; };
  const change = () => { if (bloque || mort) return; const att = fmt(q.champs[0].rep).replace(/\s|\u202f/g, ''), v = c.valeur()[0]; if (v.length < att.length) return; n++; bloque = true; const bon = c.juste(); compterJour(p, bon, 4); if (bon) { ok++; p.perles++; son('bon'); $('.score').textContent = ok; $('.verdict').className = 'verdict bien'; $('.verdict').textContent = 'Oui !'; setTimeout(() => { if (!mort) suite(); }, 220); } else { son('rate'); c.rouge(); fin += 1400; $('.verdict').className = 'verdict non'; $('.verdict').innerHTML = `C’était ${html(fmt(q.champs[0].rep))}`; setTimeout(() => { if (!mort) suite(); }, 1400); } };
  const t = setInterval(() => { const r = Math.max(0, fin - performance.now()); $('.temps i').style.width = Math.min(100, r / DUREE / 10) + '%'; if (r < 5000 && Math.ceil(r / 1000) !== tic) { tic = Math.ceil(r / 1000); if (tic) son('tic'); } if (!r) { stop(); resultat(); } }, 100), stop = () => { mort = true; clearInterval(t); }; quitter(() => { stop(); sauver(); });
  const resultat = () => { const rec = ok > p.record; if (rec) p.record = ok; sauver(true); son(rec ? 'fin' : 'etoile'); app.innerHTML = ''; app.className = 'defi'; app.append(entete(p)); const s = el('section', 'panneau centre', `${pi(p.couleur, p.chapeau, 'joie')}<h1>${rec ? 'Nouveau record !' : 'Terminé !'}</h1><p class="gros-chiffre">${ok}</p><p>${pl(ok, 'bon calcul', 'bons calculs')} sur ${n}, ${pl(ok, 'perle gagnée', 'perles gagnées')}</p>${rec ? '' : `<p class="record">Ton record : <b>${p.record}</b></p>`}`); s.append(bouton(GRAND, 'Rejouer', () => aller(chrono))); app.append(s, menu(defi)); };
  surTouche(e => { const k = /^\d$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'efface' : /^[.,]$/.test(e.key) ? ',' : null; if (k && !bloque && !mort) { e.preventDefault(); c.frappe(k); } }); suite();
}

// ---- L'aquarium ----
function aquarium() {
  const p = actif(); app.append(entete(p)); const moi = p.betes.map(id => BETES.find(b => b.id === id)).filter(Boolean), s = el('section', 'bocal'); const vus = [...moi].reverse().slice(0, 9);
  s.innerHTML = moi.length ? vus.map((b, i) => `<span class="nage" style="top:${8 + (i * 37) % 74}%;animation-duration:${17 + (i * 7) % 13}s;animation-delay:-${(i * 5.3) % 21}s">${b.dessin()}</span>`).join('') : '<p>Ton aquarium est vide. Termine un voyage pour accueillir ton premier animal.</p>'; app.append(el('h1', 'nom-page', `Aquarium <small>${moi.length} sur ${BETES.length}</small>`), s);
  const g = el('section', 'album'); for (const b of BETES) { const a = p.betes.includes(b.id); if (a) g.append(bouton('carte-bete', `${b.dessin()}<span>${b.nom}</span>`, () => { son('bulle'); feuille(`<div class="escale">${b.dessin()}<h2>${b.nom}</h2><p>${b.dit}</p></div>`); })); else g.append(el('div', 'carte-bete inconnue', '<b>?</b>')); } app.append(g, menu(aquarium));
}

// ---- Le coffre : chapeaux et couleurs ----
function coffre() {
  const p = actif(), tout = () => { app.innerHTML = ''; app.append(entete(p)); const s = el('section', 'cabine', pi(p.couleur, p.chapeau, 'content')); app.append(el('h1', 'nom-page', 'Le coffre de Pi'), s); const co = el('div', 'couleurs'); COULEURS.forEach((c, i) => { const b = bouton('pastille' + (c === p.couleur ? ' pris' : ''), '', () => { p.couleur = c; sauver(); son('bulle'); tout(); }, 'Couleur ' + (i + 1)); b.style.background = c; co.append(b); }); app.append(co);
    const g = el('section', 'album'); for (const h of CHAPEAUX) { const a = p.chapeaux.includes(h.id), porte = p.chapeau === h.id, b = bouton('carte-bete' + (porte ? ' pris' : '') + (!a && p.perles < h.prix ? ' cher' : ''), `${chapeauSeul(h.id)}<span>${h.nom}</span><em>${porte ? 'Porté' : a ? 'Mettre' : ICO.perle + h.prix}</em>`, () => { if (a) { p.chapeau = h.id; son('bulle'); sauver(); return tout(); } if (p.perles < h.prix) return mot(`Il te manque ${pl(h.prix - p.perles, 'perle')}. Encore un voyage ?`); confirmer(h.nom, `L’échanger contre ${h.prix} perles ?`, 'Échanger', () => { p.perles -= h.prix; p.chapeaux.push(h.id); p.chapeau = h.id; sauver(true); son('etoile'); tout(); }); }); g.append(b); } app.append(g, menu(coffre)); }; tout();
}

// ---- Espace parents ----
function parents() {
  const p = actif(), J = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { d, j: p.jours[cle(d)] || [0, 0, 0] }; }), tot = J.reduce((a, { j }) => a.map((x, i) => x + j[i]), [0, 0, 0]), max = Math.max(10, ...J.map(x => x.j[0]));
  const h = el('header', 'pavillon'); h.append(bouton('rond', ICO.retour, () => aller(carte), 'Retour'), el('h1', 'nom-page', 'Espace parents')); app.append(h);
  const bloc = (t, x) => { const s = el('section', 'panneau', `<h2>${t}</h2>${x}`); app.append(s); return s; }, notion = id => (RECETTES.find(r => r.id === id) || {}).notion;
  bloc(`La semaine de ${html(p.nom)}`, `<p>${tot[0] ? `${pl(tot[0], 'question')} en ${Math.max(1, Math.round(tot[2] / 60))} min, ${Math.round(tot[1] / tot[0] * 100)} % de réussite au premier essai.` : 'Aucune question ces sept derniers jours.'}</p><div class="semaine" role="img" aria-label="Questions par jour : ${J.map(({ d, j }) => `${d.toLocaleDateString('fr-FR', { weekday: 'long' })} ${j[0]}`).join(', ')}">${J.map(({ d, j }) => `<div><span>${j[0] || ''}</span><i style="height:${Math.round(j[0] / max * 84)}px"></i><b>${d.toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 3)}</b></div>`).join('')}</div><p class="petit">Questions posées chaque jour. Depuis le ${new Date(p.cree + 'T12:00').toLocaleDateString('fr-FR')} : ${pl(p.n, 'question')}, ${pl(p.traversees, 'voyage')}.</p>`);
  bloc('Son niveau par domaine', `<div class="niveaux"><div class="regle-classes">${CLASSES.map((c, i) => `<span class="${i + CP === p.classe ? 'ici' : ''}">${c}</span>`).join('')}</div>${DOMAINES.map(d => { const e = p.dom[d.id]; return `<div class="niveau"><p><strong>${nomDomaine(d, p)}</strong><span>${e.n < 4 ? 'à découvrir' : nomPalier(e.L)}</span></p><div class="piste" role="img" aria-label="${nomDomaine(d, p)} : ${nomPalier(e.L)}">${CLASSES.map((_, i) => `<i class="${i + CP === p.classe ? 'ici' : ''}"></i>`).join('')}<b class="${e.n < 4 ? 'flou' : ''}" style="left:${borne((e.L - PALIER_MIN + .5 + borne(e.s, 0, 4) / 8) / (PALIER_MAX - PALIER_MIN + 1) * 100, 2, 98)}%"></b></div></div>`; }).join('')}</div><p class="petit">Le point montre le niveau des questions posées en ce moment ; la zone foncée est sa classe. Le jeu vise environ quatre réussites sur cinq : il monte quand tout va bien et redescend, jusqu’au CP s’il le faut, quand les erreurs s’accumulent.</p>`);
  const rec = Object.entries(p.rec).map(([id, r]) => ({ t: notion(id), n: r.n, x: r.ok / r.n })).filter(x => x.t), faible = rec.filter(x => x.n >= 3 && x.x < .6).sort((a, b) => a.x - b.x).slice(0, 6), fort = rec.filter(x => x.n >= 4 && x.x >= .85).sort((a, b) => b.n - a.n).slice(0, 6), ligne = x => `<li><span>${html(x.t)}</span><b>${Math.round(x.x * 100)} %</b></li>`;
  bloc('À travailler ensemble', faible.length ? `<ul class="liste">${faible.map(ligne).join('')}</ul><p class="petit">Part de réussite au premier essai. Ces notions reviennent plus souvent dans les voyages.</p>` : '<p>Rien de particulier pour l’instant : il faut quelques voyages pour repérer les points fragiles.</p>'); if (fort.length) bloc('Bien acquis', `<ul class="liste">${fort.map(ligne).join('')}</ul>`);
  const cl = bloc('Changer de classe', '<p>Les acquis sont gardés. Seule la difficulté de départ est ajustée.</p><div class="classes"></div>').querySelector('.classes'); CLASSES.forEach((c, i) => cl.append(bouton('classe' + (i + CP === p.classe ? ' pris' : ''), c === '6e' ? '6<sup>e</sup>' : c, () => { if (i + CP === p.classe) return; confirmer(`Passer en ${c} ?`, `Les questions suivront le programme de ${c}.`, 'Changer', () => { changerClasse(p, i + CP); p.voyage = null; sauver(true); aller(parents); }); })));
  const rg = bloc('Réglages', ''); const inter = (t, vrai, f) => { const l = el('label', 'inter', `<span>${t}</span><input type="checkbox" role="switch"${vrai ? ' checked' : ''}><i></i>`); l.querySelector('input').addEventListener('change', e => { f(e.target.checked); sauver(); son('touche'); }); rg.append(l); }; inter('Sons', etat.son, x => { etat.son = x; }); if (peutLire()) inter(`Lire les questions à voix haute à ${html(p.nom)}`, lecture(p), x => { p.lecture = x; });
  const app2 = pont || window.matchMedia('(display-mode: standalone)').matches || navigator.standalone; if (!app2) { const s = bloc('Installer sur le téléphone', `<p>${/iP(hone|ad|od)/.test(navigator.userAgent) ? 'Dans Safari, touche le bouton Partager, puis « Sur l’écran d’accueil ». La progression est alors bien mieux protégée : sinon, l’iPhone peut l’effacer après sept jours sans jouer.' : `Le jeu s’ouvre alors comme une application, en plein écran et sans connexion.${installer ? '' : ' Dans Chrome : menu ⋮, puis « Ajouter à l’écran d’accueil ».'}`}</p>`); if (installer) s.append(bouton(GRAND, 'Installer', async () => { installer.prompt(); await installer.userChoice; installer = null; aller(parents); })); }
  const sv = bloc('Sauvegarde', '<p>La progression reste sur ce téléphone, sans compte ni Internet. Une copie permet de la retrouver ou de la passer sur un autre appareil.</p>'), r = el('div', 'rangee'); r.append(bouton('gros clair', 'Garder une copie', async () => { const f = fichier(p); if (pont) return pont.garder(f.name, await f.text()); try { if (navigator.canShare && navigator.canShare({ files: [f] }) && /Android|iP(hone|ad)/.test(navigator.userAgent)) { await navigator.share({ files: [f], title: 'Mathelot' }); return; } } catch (e) { if (e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); mot('La copie est dans les téléchargements.'); }), bouton('gros clair', 'Reprendre une copie', choisirFichier)); sv.append(r);
  const eq = bloc('Équipage', ''); eq.append(bouton('gros clair', 'Ajouter un enfant', () => aller(accueil, true)), bouton('lien danger', `Effacer la progression de ${html(p.nom)}`, () => confirmer(`Effacer ${html(p.nom)} ?`, 'Ses niveaux, ses perles et son aquarium seront perdus. On ne peut pas revenir en arrière.', 'Effacer', () => { etat.profils = etat.profils.filter(x => x !== p); etat.actif = null; sauver(true); aller(accueil); })));
  bloc('D’où viennent les questions ?', '<p>Elles sont fabriquées par le jeu à partir des programmes officiels de mathématiques : <a href="https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A" target="_blank" rel="noopener">CP, CE1 et CE2</a>, <a href="https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A" target="_blank" rel="noopener">CM1, CM2 et 6<sup>e</sup></a>. Une question déjà posée à un enfant ne lui est pas reposée.</p>');
}

// ---- Départ ----
document.addEventListener('visibilitychange', () => { if (document.hidden) { taire(); sauver(true); } });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
if (etat.profils.length === 1) etat.actif = etat.profils[0].id;
aller(etat.profils.length === 1 ? carte : accueil);
if (pont) pont.pret();
