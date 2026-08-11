// One-off generator for the app's sound effects. Synthesizes simple tones
// directly to WAV (no samples/licensing concerns) so we don't need to bundle
// or source external audio assets.
const fs = require('fs');
const path = require('path');

const SAMPLE_RATE = 44100;

function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const blockAlign = 2; // 16-bit mono
  const byteRate = SAMPLE_RATE * blockAlign;
  const dataSize = numSamples * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // fmt chunk size
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34); // bits per sample
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.writeFileSync(filePath, buffer);
}

function silence(seconds) {
  return new Array(Math.round(SAMPLE_RATE * seconds)).fill(0);
}

// A single tone with a quick attack and exponential-ish decay envelope.
// `brightness` mixes in a couple of harmonics for a brassier, less pure-sine timbre.
function tone(freq, seconds, { attack = 0.005, decay = 0.15, brightness = 0 } = {}) {
  const n = Math.round(SAMPLE_RATE * seconds);
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    let env;
    if (t < attack) {
      env = t / attack;
    } else {
      env = Math.exp(-(t - attack) / decay);
    }
    let sample = Math.sin(2 * Math.PI * freq * t);
    if (brightness > 0) {
      sample += brightness * 0.5 * Math.sin(2 * Math.PI * freq * 2 * t);
      sample += brightness * 0.25 * Math.sin(2 * Math.PI * freq * 3 * t);
      sample /= 1 + brightness * 0.75;
    }
    out[i] = sample * env;
  }
  return out;
}

function concat(...chunks) {
  return chunks.flat();
}

function mixInto(base, addition, offsetSamples) {
  for (let i = 0; i < addition.length; i++) {
    const idx = offsetSamples + i;
    if (idx < base.length) {
      base[idx] += addition[i];
    }
  }
}

// --- "complete.wav": a quick, satisfying two-note pop/chime ---
const complete = concat(tone(880, 0.09, { attack: 0.002, decay: 0.07 }), tone(1318.5, 0.14, { attack: 0.002, decay: 0.12 }));
writeWav(path.join(__dirname, '../assets/sounds/complete.wav'), complete);

// --- "fanfare.wav": a short ascending brass-ish arpeggio for "all done" ---
const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
const noteDuration = 0.18;
const noteGap = 0.12;
const totalDuration = noteGap * (notes.length - 1) + noteDuration + 0.3;
const fanfare = new Array(Math.round(SAMPLE_RATE * totalDuration)).fill(0);
notes.forEach((freq, i) => {
  const t = tone(freq, noteDuration + 0.2, { attack: 0.008, decay: 0.22, brightness: 0.6 });
  mixInto(fanfare, t, Math.round(i * noteGap * SAMPLE_RATE));
});
writeWav(path.join(__dirname, '../assets/sounds/fanfare.wav'), fanfare);

console.log('Wrote assets/sounds/complete.wav and assets/sounds/fanfare.wav');
