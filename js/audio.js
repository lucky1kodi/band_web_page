/*
 * AUDIO SETTINGS — edit these three values to customise the sound.
 * LOOP_SECONDS: how long one smooth cycle lasts (300–900 = 5–15 min).
 * BASE_HZ: central pitch. CURVE_DEPTH: amount of pitch movement.
 *
 * Equation: f(t) = BASE_HZ * 2 ^ (CURVE_DEPTH * sin(2πt / LOOP_SECONDS))
 * This is a smooth periodic curve: the end joins the beginning seamlessly.
 */
const LOOP_SECONDS = 600;       // 10 minutes
const BASE_HZ = 110;             // A2
const CURVE_DEPTH = 0.22;        // octave movement amount
const START_VOLUME = 0.045;

let context = null, oscillator = null, gain = null, animationFrame = null;
let startedAt = 0, running = false;

function frequencyAt(t) {
  return BASE_HZ * Math.pow(2, CURVE_DEPTH * Math.sin(2 * Math.PI * t / LOOP_SECONDS));
}

function updateTone() {
  if (!running) return;
  const elapsed = (context.currentTime - startedAt) % LOOP_SECONDS;
  const hz = frequencyAt(elapsed);
  // Smoothly glide toward the next mathematically calculated frequency.
  oscillator.frequency.setTargetAtTime(hz, context.currentTime, 0.35);
  animationFrame = requestAnimationFrame(updateTone);
}

async function startAudio() {
  if (running) return;
  context = context || new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === 'suspended') await context.resume();

  oscillator = context.createOscillator();
  gain = context.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = BASE_HZ;
  gain.gain.value = 0;
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();

  startedAt = context.currentTime;
  running = true;
  gain.gain.setTargetAtTime(Number(document.getElementById('volume')?.value ?? START_VOLUME), context.currentTime, 0.8);
  updateTone();
  document.getElementById('audio-toggle').textContent = 'STOP AUDIO';
  document.getElementById('audio-status').textContent = 'ENGINE RUNNING · SINE CURVE';
}

function stopAudio() {
  if (!running) return;
  running = false;
  cancelAnimationFrame(animationFrame);
  gain.gain.setTargetAtTime(0, context.currentTime, 0.12);
  const oldOscillator = oscillator;
  setTimeout(() => { try { oldOscillator.stop(); } catch (_) {} }, 500);
  document.getElementById('audio-toggle').textContent = 'START AUDIO';
  document.getElementById('audio-status').textContent = 'ENGINE IDLE';
}

document.getElementById('audio-toggle')?.addEventListener('click', () => running ? stopAudio() : startAudio());
document.getElementById('volume')?.addEventListener('input', event => {
  if (running && gain) gain.gain.setTargetAtTime(Number(event.target.value), context.currentTime, 0.08);
});
