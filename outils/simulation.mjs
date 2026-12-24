// Simule des enfants virtuels pour vérifier l'adaptation et l'absence de répétitions.
// node outils/simulation.mjs [questions par enfant]
import { nouveauProfil, nouveauVoyage, suivante, noter, DOMAINES, CP, nomClasse, PALIER_MIN } from '../js/moteur.js';
import { semer, alea } from '../js/outils.js';
semer(+process.env.GRAINE || 5); const N = +process.argv[2] || 1500; let echec = 0;
// Un enfant réussit presque toujours sous son vrai niveau, une fois sur deux un peu au-dessus, rarement plus haut.
const reussite = (vrai, L) => .97 / (1 + Math.exp((L - vrai - 1.2) * 1.5));
const joue = (classe, ecart, progres) => {
  const p = nouveauProfil('T', classe), vrai = Object.fromEntries(DOMAINES.map(d => [d.id, classe * 3 + 1 + ecart + (alea() - .5) * 2])), vus = new Set(); let doubles = 0, ok1 = 0, ok = 0, n = 0, pire = 0, echecs = 0, tardOk = 0, tardN = 0, pireTard = 0; const mail = [];
  while (n < N) {
    const v = nouveauVoyage(p, alea() < .3 ? DOMAINES[Math.floor(alea() * 9)].id : null);
    while (v.i < v.n) {
      const q = suivante(p, v), c = [q.recette, q.t, JSON.stringify(q.cle ?? ''), (q.choix && !q.images ? [...q.choix].sort() : q.items ? q.items.map(x => x.x).sort() : q.paires ? q.paires.map(x => x.join('=')).sort() : []).join()].join('#'); if (vus.has(c)) doubles++; vus.add(c);
      const pr = reussite(vrai[q.dom], q.L), un = alea() < pr, deux = !un && alea() < pr * .7; noter(p, v, q, un ? 1 : deux ? 2 : 0, false, 20); n++; if (un) ok1++; if (un || deux) ok++; echecs = un || deux ? 0 : echecs + 1; pire = Math.max(pire, echecs); if (n > 150) { tardN++; if (un || deux) tardOk++; pireTard = Math.max(pireTard, echecs); }
      vrai[q.dom] += progres;
    }
  }
  const ecartMoyen = DOMAINES.reduce((a, d) => a + p.dom[d.id].L - Math.max(PALIER_MIN, Math.min(vrai[d.id], classe * 3 + 5)), 0) / 9;
  return { p, n, doubles, un: Math.round(ok1 / n * 100), tot: Math.round(ok / n * 100), tard: Math.round(tardOk / tardN * 100), pire, pireTard, ecartMoyen, vrai };
};
console.log('classe profil        1er essai  réussite  après 150  échecs de suite  répétitions  écart au vrai niveau');
for (let c = CP; c < 5; c++) for (const [nom, e] of [['très en retard', -5], ['fragile', -2], ['au niveau', 0], ['en avance', 3]]) {
  const r = joue(c, e, 0); if (r.doubles || r.tard < 75 && c * 3 + 1 + e > PALIER_MIN - 1) echec = 1;
  console.log(nomClasse(c).padEnd(6), nom.padEnd(14), `${r.un} %`.padStart(8), `${r.tot} %`.padStart(9), `${r.tard} %`.padStart(10), String(r.pire).padStart(12), String(r.doubles).padStart(14), r.ecartMoyen.toFixed(1).padStart(16));
}
const r = joue(1, 0, .012); console.log('Enfant de CE2 qui progresse :', DOMAINES.map(d => `${d.id} ${r.p.dom[d.id].L}/${r.vrai[d.id].toFixed(0)}`).join(', '));
console.log(echec ? 'À REVOIR' : 'ADAPTATION CORRECTE'); process.exit(echec);
