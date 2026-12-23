// La mascotte Pi, ses chapeaux, les animaux de l'aquarium et les îles de la carte : tout est dessiné en SVG.
import { K } from './dessins.js';

const E = K.encre, T = `stroke="${E}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`, FIN = `stroke="${E}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
const p = (d, f = 'none', t = T) => `<path d="${d}" fill="${f}" ${t}/>`;
const o = (x, y, rx, ry, f, t = T) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${t}/>`;
const oeil = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${E}" stroke-width="2"/><circle cx="${x + r * .25}" cy="${y}" r="${r * .5}" fill="${E}"/>`;
const rire = (x, y, l = 5) => p(`M${x - l} ${y}q${l} ${l * .9} ${l * 2} 0`, 'none', FIN);
const mot = (x, y, t, s = 16, f = E, r = 0) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="800" text-anchor="middle" fill="${f}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}>${t}</text>`;
const pts = (l, r, f) => l.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('');

// Poisson tourné vers la droite.
const poisson = ({ c, c2, rx = 30, ry = 21, y = 52, haut = 1, plus = '', avant = '' }) => {
  const g = 52 - rx; return avant + p(`M${g + 6} ${y}L${g - 13} ${y - 17}Q${g - 6} ${y} ${g - 13} ${y + 17}Z`, c2) + (haut ? p(`M40 ${y - ry + 3}Q48 ${y - ry - 15} 64 ${y - ry + 4}Z`, c2) : '') + o(52, y, rx, ry, c) + plus + p(`M50 ${y + 3}q-11 3 -12 12q11 1 16 -7z`, c2, FIN) + oeil(52 + rx * .55, y - ry * .25, 5.5) + rire(52 + rx * .66, y + ry * .36, 4);
};
const cetace = (c, ventre, plus = '', q = '') => p('M8 40q-4 -14 -4 -18q9 3 13 9q6 -8 14 -9q0 10 -10 19', c) + p('M12 44C24 66 40 34 62 32C84 31 95 44 93 57C91 72 74 78 54 76C32 74 16 64 12 44Z', c) + p('M91 62C84 73 70 77 54 76C44 75 36 73 29 69C48 72 70 70 91 62Z', ventre, FIN) + p('M54 68q-3 12 -14 15q-1 -10 4 -17z', c, FIN) + oeil(78, 50, 4.5) + q + plus;
const pinces = (c, y = 40) => p(`M30 ${y + 12}Q12 ${y + 6} 14 ${y - 8}`, 'none') + p(`M70 ${y + 12}Q88 ${y + 6} 86 ${y - 8}`, 'none') + p(`M14 ${y - 6}c-10 -4 -10 -18 0 -22l1 9l8 -7c5 10 1 18 -9 20z`, c) + p(`M86 ${y - 6}c10 -4 10 -18 0 -22l-1 9l-8 -7c-5 10 -1 18 9 20z`, c);
const long = (c, c2, q) => pinces(c, 34) + p('M44 26Q34 12 22 8M56 26Q66 12 78 8', 'none', FIN) + p('M34 56l-14 6M34 64l-12 11M66 56l14 6M66 64l12 11', 'none', FIN) + o(50, 44, 17, 20, c) + [62, 71, 79].map((y, i) => o(50, y, 14 - i * 2, 6, i % 2 ? c2 : c, FIN)).join('') + p('M50 84L36 96Q50 92 64 96Z', c2, FIN) + oeil(43, 37, 5) + oeil(57, 37, 5) + rire(50, 48, 5) + q;

const D = {
  thon: () => poisson({ c: '#5aa9d6', c2: '#2f7fb5', plus: mot(46, 58, '+', 26, '#fff') }),
  truite: () => poisson({ c: '#f2a68f', c2: '#d9765d', ry: 17, rx: 33, plus: pts([[36, 46], [48, 42], [44, 56], [58, 58]], 2.5, '#a34a35') + mot(48, 58, '−', 22, '#fff') }),
  crabe: () => pinces(K.corail, 40) + p('M28 66l-14 8M32 74l-10 12M72 66l14 8M68 74l10 12', 'none') + p('M42 46V34M58 46V34', 'none') + o(50, 62, 28, 19, K.corail) + oeil(42, 32, 6) + oeil(58, 32, 6) + rire(50, 60, 6) + mot(50, 78, '×', 16, '#fff'),
  sole: () => p('M20 50Q48 16 80 38Q92 50 80 62Q48 84 20 50Z', '#d9b98a') + p('M22 50L6 36Q12 50 6 64Z', '#b8935e') + p('M30 38Q50 18 76 33M30 62Q50 82 76 67', 'none', FIN) + pts([[40, 46], [52, 58], [46, 34], [60, 66]], 3, '#a37b45') + oeil(70, 41, 5) + oeil(74, 53, 5) + rire(80, 60, 3),
  hippo: () => p('M58 88C42 92 36 78 47 74C52 72 55 78 50 80', 'none') + p('M46 20C62 10 74 22 70 34L88 38Q90 45 82 46L68 46C64 52 70 58 68 68C66 80 58 86 52 88C58 76 42 70 40 54C38 40 48 38 47 30Q45 24 46 20Z', K.or) + p('M42 50q-14 -4 -14 6q0 9 13 8', '#f7dd9a') + p('M46 20l-4 -8l9 3l4 -8l5 7l7 -4l0 8', '#f7dd9a', FIN) + [54, 62, 70].map(y => p(`M46 ${y}q9 4 19 0`, 'none', FIN)).join('') + oeil(62, 30, 5),
  meduse: () => [26, 38, 50, 62, 74].map((x, i) => p(`M${x} 50q${i % 2 ? 7 : -7} 10 0 20t0 ${i % 2 ? 18 : 24}`, 'none', `stroke="${i % 2 ? '#b89be8' : '#7a62c9'}" stroke-width="5" stroke-linecap="round"`)).join('') + p('M14 52C12 22 32 10 50 10S88 22 86 52Q77 44 68 52Q59 44 50 52Q41 44 32 52Q23 44 14 52Z', '#c9b4f2') + oeil(40, 32, 5.5) + oeil(60, 32, 5.5) + rire(50, 40, 5) + mot(50, 24, '12', 11, '#5b45a8'),
  raie: () => p('M50 74Q54 90 44 98', 'none') + p('M50 14C62 24 82 34 96 46C80 52 68 62 50 78C32 62 20 52 4 46C18 34 38 24 50 14Z', '#7fb8c9') + oeil(42, 34, 4.5) + oeil(58, 34, 4.5) + rire(50, 42, 5) + [22, 30, 38, 46, 54, 62, 70, 78].map((x, i) => `<path d="M${x} ${i > 1 && i < 6 ? 56 : 50}v${i % 2 ? 5 : 8}" ${FIN}/>`).join(''),
  calmar: () => [32, 40, 48, 56, 64].map((x, i) => p(`M${x + 2} 58q${i < 2 ? -8 : i > 2 ? 8 : 0} 14 ${i < 2 ? -4 : i > 2 ? 4 : 0} 32`, 'none', `stroke="#e07f9d" stroke-width="6" stroke-linecap="round"`)).join('') + p('M50 4L76 30L64 32V56Q50 66 36 56V32L24 30Z', K.rose) + oeil(43, 46, 5.5) + oeil(58, 46, 5.5) + rire(50, 55, 4) + mot(50, 30, '=', 18, '#a8385e'),
  etoile: () => p('M50 8L62 36L92 38L69 58L77 88L50 71L23 88L31 58L8 38L38 36Z', '#ff9a5c') + pts([[50, 22], [22, 44], [78, 44], [34, 76], [66, 76]], 3.4, '#ffd9a8') + oeil(43, 48, 5) + oeil(57, 48, 5) + rire(50, 57, 5),
  tortue: () => o(24, 70, 10, 7, '#8fcf8a') + o(74, 74, 9, 7, '#8fcf8a') + o(84, 46, 12, 10, '#8fcf8a') + p('M12 62C12 26 72 22 78 58Q46 74 12 62Z', '#3f9a62') + p('M44 34L58 56H30Z', '#8fcf8a', FIN) + p('M30 56L20 62M58 56L70 60M44 34V28', 'none', FIN) + oeil(88, 43, 4) + rire(88, 50, 3),
  baleine: () => cetace('#6f9fd8', '#dcebfa', p('M66 30q-2 -12 -10 -14M66 30q2 -12 10 -14', 'none', `stroke="#4db6d6" stroke-width="4" stroke-linecap="round"`) + mot(50, 58, '1 000', 13, '#fff'), rire(84, 58, 4)),
  dauphin: () => p('M46 30Q52 12 64 14Q60 24 64 32Z', '#8fa7bd') + p('M10 34L4 18Q18 22 22 34Z', '#8fa7bd') + p('M12 36C30 26 58 22 76 38Q88 42 96 48Q88 54 76 54C58 72 28 62 12 36Z', '#a9c1d6') + p('M76 54C62 66 40 64 26 50C44 58 62 56 76 54Z', '#eef5fa', FIN) + oeil(72, 42, 4.2) + mot(46, 50, '∞', 20, E),
  requin: () => poisson({ c: '#93a6b5', c2: '#6f8596', rx: 34, ry: 18, haut: 0, avant: p('M42 38L52 12Q60 24 62 38Z', '#6f8596'), plus: p('M26 60Q52 78 82 58Q56 66 26 60Z', '#f1f5f7', FIN) + mot(46, 54, '15', 15, '#fff') }) + p('M70 60l3 5l3 -5l3 5l3 -5', '#fff', FIN),
  crevette: () => p('M74 32Q90 18 94 34M74 30Q84 8 96 14', 'none', FIN) + p('M70 26C92 34 86 62 62 74C46 82 28 78 20 88Q18 74 28 68C46 66 58 58 56 46C44 44 48 22 70 26Z', '#ff9e8a') + p('M62 48q12 2 18 8M56 62q9 4 12 11M44 68q5 5 5 12', 'none', FIN) + p('M54 52l-10 4M50 60l-9 5M42 65l-7 7', 'none', FIN) + oeil(68, 36, 5) + mot(30, 40, ',', 34, K.corail),
  oursin: () => Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return p(`M${50 + 24 * Math.cos(a)} ${52 + 24 * Math.sin(a)}L${50 + (i % 2 ? 40 : 45) * Math.cos(a)} ${52 + (i % 2 ? 40 : 45) * Math.sin(a)}`, 'none', `stroke="#4d3a86" stroke-width="4" stroke-linecap="round"`); }).join('') + o(50, 52, 28, 27, '#7a62c9') + oeil(41, 48, 5.5) + oeil(59, 48, 5.5) + rire(50, 57, 6) + mot(50, 40, '5', 13, '#fff'),
  langouste: () => long('#f0704f', '#ffb199', mot(50, 60, '⅓', 14, '#fff')),
  homard: () => long('#4f7fc4', '#a9c4ea', mot(50, 60, '≈', 16, '#fff')),
  bernard: () => p('M66 70q12 0 18 8M62 76q6 6 8 14M70 62q14 -4 20 -12', 'none') + o(68, 66, 16, 13, '#ffb199') + p('M66 54V42M76 54V44', 'none', FIN) + oeil(66, 40, 5) + oeil(77, 42, 5) + rire(73, 68, 4) + p('M58 82C28 92 6 76 10 52C14 30 40 22 54 38C64 50 66 70 58 82Z', K.sable) + p('M54 74C36 80 22 70 24 56C26 46 40 44 44 54C46 60 38 64 35 59', 'none') + mot(36, 40, 'm', 13),
  espadon: () => poisson({ c: '#5d7fd0', c2: '#3f5eab', rx: 28, ry: 15, plus: p('M34 60Q54 68 74 58Q54 62 34 60Z', '#dbe4fa', FIN) + mot(44, 56, '12', 13, '#fff') }) + p('M78 50L99 45L79 56Z', '#3f5eab'),
  clown: () => poisson({ c: '#ff8a3d', c2: '#e56a1c', ry: 23, plus: p('M34 36Q30 52 34 68L42 72Q38 52 42 32Z', '#fff', FIN) + p('M58 30Q54 52 58 74L66 71Q62 52 66 34Z', '#fff', FIN) }) + mot(50, 57, '11', 13, '#fff'),
  cube: () => p('M22 54L6 40V70Z', '#d9a514') + p('M24 36L38 22H86L72 36Z', '#ffe9a8') + p('M72 36L86 22V68L72 82Z', '#e0b030') + p('M24 36H72V82H24Z', K.or) + oeil(58, 52, 6) + rire(60, 66, 5) + p('M36 60q-9 2 -9 10q9 1 13 -6z', '#d9a514', FIN),
  anguille: () => p('M10 82C36 92 24 56 44 56C64 56 46 88 66 84C82 80 66 44 74 30C78 20 92 22 92 32C92 40 84 42 80 46', 'none', `stroke="${E}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"`) + p('M10 82C36 92 24 56 44 56C64 56 46 88 66 84C82 80 66 44 74 30C78 20 92 22 92 32', 'none', `stroke="#74c69a" stroke-width="11.500" stroke-linecap="round" stroke-linejoin="round"`) + oeil(84, 27, 4.5) + p('M12 26V52H38', 'none') + p('M12 42H22V52', 'none', FIN),
  phoque: () => p('M14 84Q4 74 8 66Q18 68 24 78', '#8a98a5') + p('M20 82C34 66 40 60 42 40C42 18 78 16 80 38C80 54 78 72 86 84Z', '#a9b6c2') + p('M50 82C56 70 70 70 76 84Z', '#e4eaee', FIN) + oeil(54, 38, 5) + oeil(70, 38, 5) + o(62, 47, 4, 3, E) + p('M62 50v4M56 56q6 4 12 0M50 49l-11 -2M50 53l-10 2M74 49l10 -2M74 53l10 2', 'none', FIN) + mot(63, 82, '14', 12),
  huitre: () => p('M10 54C10 80 90 80 90 54C70 66 30 66 10 54Z', '#9fb3b8') + p('M10 52C8 18 34 8 50 16C66 8 92 18 90 52C70 40 30 40 10 52Z', '#c4d2d3') + p('M26 24q2 12 10 20M50 17V41M74 24q-2 12 -10 20', 'none', FIN) + `<circle cx="50" cy="56" r="9" fill="#fffdf6" ${FIN}/>` + mot(50, 61, '8', 13) + oeil(36, 30, 5) + oeil(64, 30, 5),
  morse: () => p('M14 88C10 58 30 60 32 38C34 14 74 14 78 38C80 58 92 62 88 88Z', '#a87b60') + o(47, 50, 11, 9, '#d9b59d', FIN) + o(64, 50, 11, 9, '#d9b59d', FIN) + p('M45 58L43 76L51 59M60 59L67 76L66 58', '#fff', FIN) + oeil(46, 34, 5) + oeil(64, 34, 5) + o(55, 43, 5, 3.500, E) + mot(29, 82, '7', 15, '#fff'),
  sardine: () => [[18, 28], [30, 50], [18, 72]].map(([x, y]) => `<g transform="translate(${x - 10} ${y - 24}) scale(.62 .46)">${poisson({ c: '#a8c6d8', c2: '#6d94ab', rx: 33, ry: 20, haut: 0 })}</g>`).join('') + mot(82, 58, '10', 18, '#4a7189'),
  limace: () => p('M10 80C6 66 24 66 34 62C44 40 66 34 78 42C92 50 92 78 80 82Z', '#ff9fc0') + p('M70 42L66 26M80 44L86 28', 'none') + pts([[66, 24], [86, 26]], 4, K.violet) + p('M22 66q-4 -14 6 -18q2 10 4 14M36 58q-4 -16 8 -20q2 10 2 14', K.violet, FIN) + oeil(74, 54, 5) + rire(78, 66, 5) + mot(46, 77, '1 000', 13, '#fff'),
  cachalot: () => p('M10 46L2 26Q14 26 18 36Q26 26 34 30Q30 44 20 50', '#7d86a8') + p('M14 46C26 60 34 34 58 28H84Q94 30 94 46V56Q92 66 80 68C54 82 22 76 14 46Z', '#97a1c4') + p('M92 60Q78 64 62 62', 'none', FIN) + oeil(68, 52, 4.500) + p('M50 68q-4 12 -14 14q0 -10 5 -16z', '#7d86a8', FIN) + `<circle cx="80" cy="42" r="3.500" fill="${K.or}" ${FIN}/>` + p('M38 50h8v8h-8z', K.corail, FIN) + p('M52 58l5 -9l5 9z', K.vert, FIN),
  bigorneau: () => p('M12 84Q8 72 26 72L78 72Q94 72 92 84Z', '#ffd3a8') + p('M84 72V54M74 72V56', 'none', FIN) + oeil(84, 52, 5) + oeil(74, 54, 5) + p('M18 74C10 44 34 14 48 12C66 30 74 56 62 74Z', '#b9794f') + p('M22 60Q40 66 64 58M26 46Q42 50 59 42M34 30Q44 34 54 27', 'none', FIN) + mot(42, 74, '9', 14, '#fff') + rire(80, 78, 4),
  axolotl: () => p('M14 74Q2 62 8 48Q20 54 30 62', '#ffb3c7') + o(48, 72, 26, 14, '#ffc7d6') + p('M36 84v8M58 84v8', 'none') + p('M44 34L30 24M42 42L26 40M44 50L30 56M84 34L94 24M86 42L98 40M84 50L94 56', 'none', `stroke="#e0567f" stroke-width="5" stroke-linecap="round"`) + o(64, 43, 24, 19, '#ffc7d6') + oeil(54, 40, 4.500) + oeil(75, 40, 4.500) + rire(64, 47, 8) + `<path d="M64 14V32" stroke="${K.corail}" stroke-width="3" stroke-dasharray="4 4"/>`,
  narval: () => cetace('#b9a7e0', '#f0eafb', p('M88 38L98 8L80 34Z', K.sable, FIN) + p('M84 29l8 4M88 21l6 3', 'none', FIN) + mot(48, 58, '÷', 20, '#fff'), rire(84, 58, 4)),
  moule: () => p('M50 92C14 76 10 34 34 12Q46 6 50 20Q54 6 66 12C90 34 86 76 50 92Z', '#3f5a86') + p('M50 20V92', 'none') + p('M26 34q4 26 18 42M74 34q-4 26 -18 42', 'none', `stroke="#7f9cc9" stroke-width="3" stroke-linecap="round"`) + oeil(39, 42, 6) + oeil(61, 42, 6) + rire(50, 54, 6) + mot(50, 78, '1 L', 13, '#fff'),
};
export const BETES = [
  ['addithon', 'thon', 'Addithon', 'L’ordre ne change rien à une somme : 3 + 8 = 8 + 3.'],
  ['soustruite', 'truite', 'Soustruite', 'Pour vérifier 52 − 17 = 35, elle calcule 35 + 17.'],
  ['multiplicrabe', 'crabe', 'Multiplicrabe', '7 × 8 ou 8 × 7 : il pince toujours 56.'],
  ['divisole', 'sole', 'Divisole', 'Diviser par 5, c’est partager en 5 parts égales.'],
  ['hippocompte', 'hippo', 'Hippocompte', 'Il compte de 11 en 11 : 11, 22, 33, 44, 55…'],
  ['meduzaine', 'meduse', 'Méduzaine', 'Une douzaine, c’est 12. Deux douzaines, c’est 24.'],
  ['raiegle', 'raie', 'Raie-gle', 'On commence à mesurer au 0 de la règle, pas au 1 !'],
  ['calcumar', 'calmar', 'Calcumar', 'Le signe = veut dire « a la même valeur que ».'],
  ['pentastere', 'etoile', 'Pentastère', 'Elle a 5 bras et 5 axes de symétrie.'],
  ['tortriangle', 'tortue', 'Tortriangle', 'Un triangle a toujours 3 côtés, 3 sommets et 3 angles.'],
  ['baleinombre', 'baleine', 'Baleinombre', '1 000, c’est 10 centaines, ou 100 dizaines.'],
  ['dauphinfini', 'dauphin', 'Dauphinfini', 'Il n’y a pas de plus grand nombre : on peut toujours ajouter 1.'],
  ['requinze', 'requin', 'Requinze', 'Un quart d’heure, c’est 15 minutes. Il est toujours à l’heure.'],
  ['crevirgule', 'crevette', 'Crevirgule', 'La virgule se place juste après le chiffre des unités.'],
  ['oursinq', 'oursin', 'Oursinq', 'Multiplier par 5, c’est multiplier par 10 puis prendre la moitié.'],
  ['langoustiers', 'langouste', 'Langoustiers', 'Un tiers, c’est une part quand on partage en 3 parts égales.'],
  ['homarrondi', 'homard', 'Homarrondi', '198, c’est presque 200. Pratique pour calculer vite !'],
  ['hermetre', 'bernard', 'Bernard-l’Hermètre', 'Dans un mètre, il y a 100 centimètres.'],
  ['espadouze', 'espadon', 'Espadouze', '12 se partage par 2, par 3, par 4 et par 6.'],
  ['clownze', 'clown', 'Clownze', '11 × 11 = 121 : ça se lit pareil dans les deux sens.'],
  ['poissoncube', 'cube', 'Poisson-cube', 'Un cube a 6 faces, 8 sommets et 12 arêtes.'],
  ['anguillangle', 'anguille', 'Anguillangle', 'Un angle droit a la forme du coin d’une feuille.'],
  ['phoquatorze', 'phoque', 'Phoquatorze', '14, c’est le double de 7 : deux semaines font 14 jours.'],
  ['huitre', 'huitre', 'Huit-re', 'Multiplier par 8, c’est doubler trois fois de suite.'],
  ['morsept', 'morse', 'Morsept', 'Les deux faces opposées d’un dé font toujours 7.'],
  ['sardizaine', 'sardine', 'Sardizaine', 'Elles nagent par dizaines : 10 dizaines font une centaine.'],
  ['limille', 'limace', 'Limille', 'Un kilomètre, c’est 1 000 mètres. À son allure, c’est long !'],
  ['cachalogique', 'cachalot', 'Cachalogique', 'Carré, triangle, carré, triangle… Il devine toujours la suite.'],
  ['bigorneuf', 'bigorneau', 'Bigorneuf', 'Ajouter 9, c’est ajouter 10 puis enlever 1.'],
  ['axeolotl', 'axolotl', 'Axe-olotl', 'Plie-le sur son axe : les deux moitiés se superposent.'],
  ['narvaleur', 'narval', 'Narvaleur', 'Dans 444, chaque 4 a une valeur différente : 400, 40 et 4.'],
  ['moulitre', 'moule', 'Moulitre', 'Un litre, c’est 100 centilitres : 4 verres de 25 cL.'],
].map(([id, d, nom, dit]) => ({ id, nom, dit, dessin: () => `<svg viewBox="0 0 100 100" class="bete" aria-hidden="true">${D[d]()}</svg>` }));

// ---- Pi, le poulpe ----
const CHAP = {
  marin: () => p('M27 33Q50 41 73 33L71 24Q50 31 29 24Z', '#fff') + p('M31 25C24 8 76 8 69 25Q50 31 31 25Z', '#fff') + p('M28 30Q50 38 72 30', 'none', `stroke="${K.lagon}" stroke-width="3.500"`) + `<circle cx="50" cy="9" r="4.500" fill="${K.corail}" ${FIN}/>`,
  bandana: () => p('M24 36C24 10 76 10 76 36Q50 26 24 36Z', K.corail) + p('M76 34l13 -5l-3 9l6 7l-15 -5z', K.corail) + pts([[38, 22], [50, 17], [62, 22], [44, 27], [57, 27]], 2.600, '#fff'),
  paille: () => o(50, 31, 37, 7.500, '#f3d27a') + p('M31 30C30 8 70 8 69 30Q50 36 31 30Z', '#f3d27a') + p('M31 27Q50 34 69 27', 'none', `stroke="${K.corail}" stroke-width="5"`),
  bonnet: () => p('M26 34C22 6 78 6 74 34Z', K.lagon) + p('M24 36q0 -9 6 -9H70q6 0 6 9z', '#bfe6e2') + `<circle cx="50" cy="9" r="6" fill="#fff" ${FIN}/>`,
  fleur: () => [0, 72, 144, 216, 288].map(a => `<ellipse cx="66" cy="13" rx="5.500" ry="8" fill="${K.rose}" ${FIN} transform="rotate(${a} 66 22)"/>`).join('') + `<circle cx="66" cy="22" r="5" fill="${K.or}" ${FIN}/>`,
  pirate: () => p('M14 36C20 12 38 6 50 8C62 6 80 12 86 36Q50 22 14 36Z', E) + `<circle cx="50" cy="19" r="5.500" fill="#fff"/>` + p('M42 27l16 5M58 27l-16 5', 'none', 'stroke="#fff" stroke-width="3" stroke-linecap="round"') + pts([[48, 18], [52.500, 18]], 1.300, E),
  capitaine: () => p('M24 25C18 6 82 6 76 25Q50 34 24 25Z', '#fff') + p('M26 25Q50 34 74 25V33Q50 42 26 33Z', E) + p('M30 35Q50 48 70 35Q50 40 30 35Z', '#0d1f31') + p('M50 14l2.500 5l5 .5l-4 3.500l1 5l-4.500 -2.500l-4.500 2.500l1 -5l-4 -3.500l5 -.5z', K.or, FIN),
  toque: () => p('M32 36V22C18 22 20 4 36 8C40 -2 60 -2 64 8C80 4 82 22 68 22V36Q50 41 32 36Z', '#fff') + p('M32 30Q50 35 68 30', 'none', FIN),
  plongeur: () => p('M22 40Q20 28 34 28H66Q80 28 78 40', 'none', `stroke="${E}" stroke-width="4"`) + p('M84 52V18q0 -8 6 -8', 'none', `stroke="${K.corail}" stroke-width="6" stroke-linecap="round"`),
  sorcier: () => o(50, 32, 38, 7, '#5b45a8') + p('M30 31L56 -4L70 31Q50 37 30 31Z', K.violet) + p('M46 18l2 4l4.500 .5l-3.300 3l1 4.500l-4.200 -2.200l-4 2.200l.8 -4.500l-3.200 -3l4.500 -.5z', K.or, 'stroke="none"') + pts([[58, 12], [60, 24]], 2, K.or),
  viking: () => p('M26 28Q8 26 10 6Q18 16 30 18M74 28Q92 26 90 6Q82 16 70 18', '#fffdf6') + p('M24 35C24 6 76 6 76 35Q50 27 24 35Z', '#a9b6c2') + p('M46 9h8v20h-8z', K.or, FIN),
  couronne: () => p('M27 34L23 10L37 21L50 5L63 21L77 10L73 34Q50 41 27 34Z', K.or) + pts([[50, 25], [37, 28], [63, 28]], 3.200, K.corail),
};
export const CHAPEAUX = [['marin', 'Bonnet de marin', 0], ['bandana', 'Bandana', 40], ['paille', 'Chapeau de paille', 60], ['bonnet', 'Bonnet à pompon', 80], ['fleur', 'Fleur de corail', 100], ['plongeur', 'Masque de plongée', 130], ['pirate', 'Chapeau de pirate', 160], ['toque', 'Toque de cuistot', 200], ['capitaine', 'Casquette de capitaine', 250], ['sorcier', 'Chapeau de sorcier', 320], ['viking', 'Casque viking', 400], ['couronne', 'Couronne des mers', 600]].map(([id, nom, prix]) => ({ id, nom, prix }));
export const COULEURS = ['#ff6b57', '#7a62c9', '#17a2a2', '#f4b740', '#4caf6d', '#3c8dde', '#f58fb0', '#8a98a5'];
const clair = c => `color-mix(in srgb, ${c} 62%, white)`;
// humeur : 'content', 'joie', 'pense', 'doux'
export const pi = (c = COULEURS[0], chapeau = 'marin', humeur = 'content') => {
  const L = [[24, 'M27 66C16 72 20 84 8 86'], [0, 'M36 72C32 84 34 92 24 95'], [0, 'M46 74C46 86 48 92 42 97'], [0, 'M54 74C54 86 52 92 58 97'], [0, 'M64 72C68 84 66 92 76 95'], [0, 'M73 66C84 72 80 84 92 86']].map(x => x[1]);
  if (humeur === 'joie') { L[0] = 'M27 62C14 60 14 48 5 44'; L[5] = 'M73 62C86 60 86 48 95 44'; } if (humeur === 'pense') L[5] = 'M72 70C84 74 84 64 74 60';
  const yeux = humeur === 'joie' ? p('M34 50q5 -8 10 0M56 50q5 -8 10 0', 'none') : [39, 61].map(x => `<ellipse cx="${x}" cy="49" rx="7.500" ry="${humeur === 'doux' ? 7 : 8.500}" fill="#fff" stroke="${E}" stroke-width="2.400"/><circle cx="${x + (humeur === 'pense' ? 2.500 : 0)}" cy="${humeur === 'pense' ? 46 : 50}" r="4" fill="${E}"/><circle cx="${x + 1.500}" cy="48" r="1.300" fill="#fff"/>`).join('');
  const bouche = { joie: p('M41 58Q50 72 59 58Z', '#8f2f2a', FIN), pense: p('M46 63h8', 'none', FIN), doux: p('M43 61q7 5 14 0', 'none', FIN), content: p('M42 60q8 9 16 0', 'none', FIN) }[humeur];
  return `<svg viewBox="-4 -6 108 112" class="pi" aria-hidden="true">${L.map(d => p(d, 'none', `stroke="${E}" stroke-width="13" stroke-linecap="round"`) + p(d, 'none', `stroke="${c}" stroke-width="8" stroke-linecap="round"`)).join('')}${p('M22 50C20 14 80 14 78 50C79 66 74 78 50 78S21 66 22 50Z', c)}<g fill="${clair(c)}"><circle cx="29" cy="60" r="4"/><circle cx="71" cy="60" r="4"/></g>${chapeau === 'plongeur' ? `<rect x="26" y="37" width="48" height="25" rx="11" fill="#cdf0f5" stroke="${E}" stroke-width="3"/>` : ''}${yeux}${bouche}${(CHAP[chapeau] || CHAP.marin)()}</svg>`;
};
export const chapeauSeul = id => `<svg viewBox="0 -8 100 58" class="chapeau" aria-hidden="true">${id === 'plongeur' ? `<rect x="24" y="30" width="52" height="24" rx="11" fill="#cdf0f5" stroke="${E}" stroke-width="3"/>` : ''}${CHAP[id]()}</svg>`;

// ---- Les neuf îles de la carte ----
const terre = (f = K.sable, x = '') => `<ellipse cx="70" cy="82" rx="64" ry="13" fill="#fff" opacity=".45"/>` + p('M10 80C14 66 32 60 70 60S126 66 130 80Q70 94 10 80Z', f) + x;
const palme = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M0 0C4 -12 3 -20 0 -28', 'none', `stroke="${E}" stroke-width="8" stroke-linecap="round"`)}${p('M0 0C4 -12 3 -20 0 -28', 'none', `stroke="#b9794f" stroke-width="4.500" stroke-linecap="round"`)}${p('M0 -28C-14 -40 -22 -26 -22 -20C-14 -26 -6 -28 0 -28C-6 -42 10 -46 18 -36C10 -36 4 -34 0 -28C10 -32 20 -24 20 -16C12 -22 6 -26 0 -28Z', K.vert, FIN)}</g>`;
const DI = {
  nombres: () => palme(112, 66, .9) + terre() + p('M22 66V44q0 -10 11 -10t11 10V68Z', '#c4d2d3') + p('M48 70V34q0 -11 12 -11t12 11V72Z', '#dfe8e9') + p('M76 70V50q0 -9 10 -9t10 9V69Z', '#c4d2d3') + mot(33, 58, '1', 18) + mot(60, 56, '2', 24) + mot(86, 64, '3', 16),
  calcul: () => p('M78 22L128 8V34Z', '#fff3b8', 'opacity=".9"') + terre('#c9d7da') + p('M54 70L59 30H79L84 70Q69 75 54 70Z', '#fff') + p('M57 47H81L82.500 58H55.500Z', K.corail, FIN) + p('M58 16H80V30H58Z', K.or) + p('M55 16L69 4L83 16Z', K.corail) + p('M31 34l-9 15h8l-4 14l14 -19h-8l5 -10z', K.or, FIN),
  poses: () => terre('#e3c48b') + p('M24 70V14H90', 'none', `stroke="${E}" stroke-width="7"`) + p('M24 70V14H90', 'none', `stroke="${K.or}" stroke-width="3"`) + p('M24 30L42 14', 'none') + p('M82 14V32', 'none', FIN) + p('M70 32H94V46H70Z', K.corail) + mot(82, 44, '+', 15, '#fff') + p('M44 56H120Q114 76 98 76H60Q48 74 44 56Z', K.lagon) + p('M50 63H116', 'none', 'stroke="#fff" stroke-width="3"'),
  fractions: () => `<ellipse cx="70" cy="60" rx="66" ry="32" fill="#fff" opacity=".4"/>` + p('M66 52V22C36 22 16 36 14 52Z', K.sable) + p('M76 50V20C106 20 126 34 128 50Z', K.vert) + p('M76 60H128C126 76 106 88 76 88Z', K.sable) + p('M66 62V90C36 90 16 76 14 62Z', '#ffc9b8') + palme(48, 46, .6) + mot(100, 42, '¼', 18, '#fff') + mot(98, 78, '¼', 18),
  tresor: () => palme(26, 66, .85) + terre() + p('M46 48H104V72Q75 78 46 72Z', '#b9794f') + p('M46 48C46 26 104 26 104 48Z', '#cf8d5f') + p('M46 48H104V54H46Z', K.or, FIN) + p('M69 46h12v14h-12z', K.or, FIN) + `<circle cx="75" cy="53" r="2.500" fill="${E}"/>` + [[112, 70], [120, 76], [34, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${K.or}" ${FIN}/>`).join('') + mot(112, 74.500, '€', 10),
  mesures: () => terre('#d8e8c4') + p('M34 70V28L51 12L68 28V72Z', '#fff') + p('M29 30L51 8L73 30Z', K.lagon) + `<circle cx="51" cy="44" r="12" fill="#fffdf6" ${T}/>` + p('M51 37V44L57 47', 'none', FIN) + p('M78 58L128 66V78L78 70Z', K.sable) + [86, 94, 102, 110, 118].map((x, i) => p(`M${x} ${59.500 + i * 1.300}v${i % 2 ? 4 : 7}`, 'none', FIN)).join(''),
  formes: () => terre('#ffd3c9') + p('M36 22L16 66Q36 74 56 66Z', K.violet) + p('M58 44L66 36H94L86 44Z', '#fff3cf', FIN) + p('M86 44L94 36V62L86 72Z', '#e0a52e', FIN) + p('M58 44H86V72H58Z', K.or) + `<circle cx="110" cy="58" r="15" fill="${K.lagon}" ${T}/>` + p('M95 58a15 5 0 0 0 30 0', 'none', FIN),
  problemes: () => terre('#b9c7cc') + p('M18 70C16 34 40 14 66 16C96 12 124 38 122 70Q70 84 18 70Z', '#93a6b0') + p('M44 72C42 46 56 34 70 34S98 46 96 72Q70 79 44 72Z', '#21425f') + mot(70, 66, '?', 32, K.or) + pts([[34, 44], [104, 40], [86, 24]], 3, '#c4d2d9'),
  logique: () => `<circle cx="66" cy="12" r="8" fill="#fff" opacity=".8"/><circle cx="78" cy="6" r="6" fill="#fff" opacity=".6"/>` + terre('#cfd9c0') + p('M20 72L54 24H86L120 72Q70 84 20 72Z', '#a86f5a') + p('M54 24H86L92 33Q84 44 78 35Q72 52 64 37Q56 44 48 33Z', K.corail) + ['carré', 'rond', 'triangle'].map((f, i) => f === 'carré' ? p('M43 56h11v11h-11z', K.or, FIN) : f === 'rond' ? `<circle cx="70" cy="62" r="6.500" fill="${K.lagon}" ${FIN}/>` : p('M85 67l7 -12l7 12z', '#fff', FIN)).join(''),
};
export const ile = id => `<svg viewBox="0 -4 140 102" class="ile" aria-hidden="true">${DI[id]()}</svg>`;
export const bateau = (c = COULEURS[0]) => `<svg viewBox="0 0 60 56" class="bateau" aria-hidden="true">${p('M30 40V6', 'none')}${p('M33 8Q52 18 50 34H33Z', '#fffdf6')}${p('M27 12Q12 22 12 34H27Z', c)}${p('M5 38H55Q50 53 40 53H20Q9 52 5 38Z', '#b9794f')}</svg>`;
const ico = d => `<svg viewBox="0 0 24 24" class="ico" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const ICO = {
  perle: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#fffdf6" stroke="#17324d" stroke-width="2.2"/><path d="M7.500 11a5 5 0 0 1 4 -4" fill="none" stroke="#f58fb0" stroke-width="2.4" stroke-linecap="round"/></svg>',
  voix: ico('<path d="M4 9.500v5h3.500l5 4v-13l-5 4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>'), muet: ico('<path d="M4 9.500v5h3.500l5 4v-13l-5 4z" fill="currentColor"/><path d="M16.500 9.500l5 5M21.500 9.500l-5 5"/>'),
  fermer: ico('<path d="M6 6l12 12M18 6L6 18"/>'), retour: ico('<path d="M15 5l-7 7l7 7"/>'), pouce: ico('<path d="M9 18h6M10 21h4M8.500 15.500c0 -2 -2.500 -3 -2.500 -6.500a6 6 0 0 1 12 0c0 3.500 -2.500 4.500 -2.500 6.500z"/>'),
  crayon: ico('<path d="M4 20l1 -4.500L16.500 4l3.500 3.500L8.500 19z"/><path d="M14 6.500l3.500 3.500"/>'), efface: ico('<path d="M8 6h12v12H8l-5 -6z"/><path d="M11 9.500l5 5M16 9.500l-5 5"/>'), gomme: ico('<path d="M8 20h12M5 15.500L14 6l5 5l-9 9H8z"/>'),
  carte: ico('<path d="M3.500 6.500l5.500 -2.500l6 2.500l5.500 -2.500v13.500l-5.500 2.500l-6 -2.500l-5.500 2.500zM9 4v13.500M15 6.500v13.500"/>'), poisson: ico('<path d="M3 7.500v9l5 -3.500q3 4.500 7.500 4.500q4 0 5.500 -5.500q-1.500 -5.500 -5.500 -5.500q-4.500 0 -7.500 4.500z"/><path d="M16.500 11v.1"/>'), eclair: ico('<path d="M13 3L5 13.500h6L10 21l8.500 -11h-6z"/>'), chapeau: ico('<path d="M3 17q9 4 18 0M6.500 17.500V9q0 -3 5.500 -3t5.500 3v8.500M6.500 13.500q5.500 2 11 0"/>'),
  reglage: ico('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>'), etoile: '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M12 2.500l2.900 6.200l6.700 .8l-5 4.600l1.400 6.700L12 17.500l-6 3.300l1.400 -6.700l-5 -4.600l6.700 -.8z" fill="currentColor" stroke="#17324d" stroke-width="1.800" stroke-linejoin="round"/></svg>',
  drapeau: ico('<path d="M6 21V4M6 5h11l-3 4l3 4H6" fill="#ff6b57"/>'), ok: ico('<path d="M5 13l4.500 4.500L19 7"/>'), plus: ico('<path d="M12 5v14M5 12h14"/>'), moins: ico('<path d="M5 12h14"/>'),
};
