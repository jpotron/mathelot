// Petits sons fabriqués sur place et lecture des énoncés à voix haute.
import { etat } from './sauvegarde.js';
import { parole } from './outils.js';

let ctx = null;
const note = (f, quand, duree, type = 'triangle', vol = .16, vers = null) => {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + quand; o.type = type; o.frequency.setValueAtTime(f, t); if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + duree);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + duree); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + duree + .03);
};
const SONS = {
  touche: () => note(520, 0, .05, 'sine', .05),
  bon: () => { note(523, 0, .16); note(659, .08, .16); note(784, .16, .28); },
  super: () => { [523, 659, 784, 1047].forEach((f, i) => note(f, i * .07, .24)); },
  rate: () => { note(330, 0, .16, 'sine', .13); note(262, .12, .26, 'sine', .13); },
  perle: () => note(1318, 0, .18, 'sine', .08, 1760),
  bulle: () => note(300, 0, .22, 'sine', .14, 900),
  etoile: () => { [784, 988, 1175, 1568].forEach((f, i) => note(f, i * .09, .35, 'triangle', .13)); },
  fin: () => { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, i * .11, .3)); },
  tic: () => note(880, 0, .05, 'square', .03),
};
export const son = nom => { if (!etat.son) return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); SONS[nom](); } catch { /* pas de son sur cet appareil */ } };
export const vibrer = ms => { try { if (etat.son && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); } catch { /* sans vibreur */ } };

// Dans l'application Android, la voix passe par le téléphone : ce mode n'a pas de speechSynthesis.
const pont = window.MathelotAndroid || null;
let voix = null; const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;
const choisir = () => { const l = synth.getVoices().filter(v => /^fr/i.test(v.lang)); voix = l.find(v => /fr[-_]FR/i.test(v.lang) && v.localService) || l.find(v => /fr[-_]FR/i.test(v.lang)) || l[0] || null; };
if (synth) { choisir(); synth.addEventListener?.('voiceschanged', choisir); }
export const peutLire = () => !!(pont || synth);
export const taire = () => { try { if (pont) pont.taire(); else synth && synth.cancel(); } catch { /* rien à arrêter */ } };
export const dire = t => { if (pont) { pont.dire(parole(t), .92); return; } if (!synth) return; taire(); const u = new SpeechSynthesisUtterance(parole(t)); u.lang = 'fr-FR'; if (voix) u.voice = voix; u.rate = .92; synth.speak(u); };
