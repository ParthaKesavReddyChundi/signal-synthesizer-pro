/**
 * Pure signal math functions for waveform generation.
 * No UI dependencies — only math.
 */

export const WAVEFORM_TYPES = [
  "CW (Continuous Wave)",
  "Pulsed RF",
  "Pulsed LFM",
  "LFM (Linear FM)",
  "Poly-Phase Coded RF",
  "Pulse Train",
] as const;

export type WaveformType = typeof WAVEFORM_TYPES[number];

export interface WaveformData {
  time: number[];
  signal: number[];
}

export interface WaveformParams {
  waveformType: WaveformType;
  frequency: number;      // Hz (visualization freq)
  sampleRate: number;
  duration: number;
  bandwidth?: number;     // Hz
  pri?: number;           // seconds
  pulseWidth?: number;    // seconds
  numCodes?: number;
  numPulses?: number;
}

function generateCW(duration: number, sampleRate: number, frequency: number): WaveformData {
  const numSamples = Math.floor(duration * sampleRate);
  const time: number[] = new Array(numSamples);
  const signal: number[] = new Array(numSamples);
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    time[i] = t;
    signal[i] = Math.sin(2 * Math.PI * frequency * t);
  }
  return { time, signal };
}

function generatePulsedRF(
  duration: number, sampleRate: number, frequency: number,
  pri: number, pulseWidth: number
): WaveformData {
  const numSamples = Math.floor(duration * sampleRate);
  const time: number[] = new Array(numSamples);
  const signal: number[] = new Array(numSamples);
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    time[i] = t;
    const carrier = Math.sin(2 * Math.PI * frequency * t);
    const posInPri = t % pri;
    signal[i] = posInPri < pulseWidth ? carrier : 0;
  }
  return { time, signal };
}

function generateLFM(
  duration: number, sampleRate: number, fStart: number, bandwidth: number
): WaveformData {
  const numSamples = Math.floor(duration * sampleRate);
  const time: number[] = new Array(numSamples);
  const signal: number[] = new Array(numSamples);
  const chirpRate = bandwidth / duration;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    time[i] = t;
    const phase = 2 * Math.PI * (fStart * t + 0.5 * chirpRate * t * t);
    signal[i] = Math.sin(phase);
  }
  return { time, signal };
}

function generatePulsedLFM(
  duration: number, sampleRate: number, fStart: number,
  bandwidth: number, pri: number, pulseWidth: number
): WaveformData {
  const numSamples = Math.floor(duration * sampleRate);
  const time: number[] = new Array(numSamples);
  const signal: number[] = new Array(numSamples);
  // Chirp restarts inside each pulse window so every burst shows a fresh chirp.
  const chirpRate = bandwidth / pulseWidth;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    time[i] = t;
    const posInPri = t % pri;
    if (posInPri < pulseWidth) {
      const tau = posInPri; // local time within pulse
      const phase = 2 * Math.PI * (fStart * tau + 0.5 * chirpRate * tau * tau);
      signal[i] = Math.sin(phase);
    } else {
      signal[i] = 0;
    }
  }
  return { time, signal };
}

function generatePolyPhaseCoded(
  duration: number, sampleRate: number, frequency: number, numCodes: number = 16
): WaveformData {
  // P4 polyphase code — produces clearly visible phase discontinuities.
  if (numCodes < 4) numCodes = 4;
  const phases: number[] = new Array(numCodes);
  for (let k = 0; k < numCodes; k++) {
    phases[k] = (Math.PI * k * k) / numCodes - Math.PI * k;
  }

  const numSamples = Math.floor(duration * sampleRate);
  const samplesPerCode = Math.max(1, Math.floor(numSamples / numCodes));
  const time: number[] = new Array(numSamples);
  const signal: number[] = new Array(numSamples);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    time[i] = t;
    const codeIdx = Math.min(Math.floor(i / samplesPerCode), numCodes - 1);
    signal[i] = Math.sin(2 * Math.PI * frequency * t + phases[codeIdx]);
  }
  return { time, signal };
}

function generatePulseTrain(
  duration: number, sampleRate: number, frequency: number,
  pri: number, pulseWidth: number, numPulses: number = 8
): WaveformData {
  const numSamples = Math.floor(duration * sampleRate);
  const time: number[] = new Array(numSamples);
  const signal: number[] = new Array(numSamples);
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    time[i] = t;
    let envelope = 0;
    for (let p = 0; p < numPulses; p++) {
      const ps = p * pri;
      if (t >= ps && t < ps + pulseWidth) {
        envelope = 1;
        break;
      }
    }
    signal[i] = envelope * Math.sin(2 * Math.PI * frequency * t);
  }
  return { time, signal };
}

export function generateWaveform(params: WaveformParams): WaveformData {
  const {
    waveformType, frequency, sampleRate, duration,
    bandwidth = 100e6, pri = 100e-6, pulseWidth = 10e-6,
    numCodes = 16, numPulses = 8
  } = params;

  switch (waveformType) {
    case "CW (Continuous Wave)":
      return generateCW(duration, sampleRate, frequency);
    case "Pulsed RF":
      return generatePulsedRF(duration, sampleRate, frequency, pri, pulseWidth);
    case "Pulsed LFM":
      return generatePulsedLFM(duration, sampleRate, frequency, bandwidth, pri, pulseWidth);
    case "LFM (Linear FM)":
      return generateLFM(duration, sampleRate, frequency, bandwidth);
    case "Poly-Phase Coded RF":
      return generatePolyPhaseCoded(duration, sampleRate, frequency, numCodes);
    case "Pulse Train":
      return generatePulseTrain(duration, sampleRate, frequency, pri, pulseWidth, numPulses);
    default:
      return generateCW(duration, sampleRate, frequency);
  }
}

/**
 * Compute simple FFT magnitude spectrum (DFT-based, for display purposes).
 */
export function computeFFT(signal: number[], sampleRate: number): { freqs: number[]; magnitudeDb: number[] } {
  const N = signal.length;
  const halfN = Math.floor(N / 2);
  const freqs: number[] = [];
  const magnitudeDb: number[] = [];

  for (let k = 0; k < halfN; k++) {
    let re = 0, im = 0;
    for (let n = 0; n < N; n++) {
      const angle = (2 * Math.PI * k * n) / N;
      re += signal[n] * Math.cos(angle);
      im -= signal[n] * Math.sin(angle);
    }
    const mag = Math.sqrt(re * re + im * im) * 2 / N;
    const magDb = 20 * Math.log10(mag + 1e-12);
    freqs.push((k * sampleRate) / N);
    magnitudeDb.push(magDb);
  }

  return { freqs, magnitudeDb };
}
