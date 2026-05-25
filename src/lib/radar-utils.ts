/**
 * Radar physics utility functions.
 */

export const C = 299_792_458; // Speed of light (m/s)

export function computeTimeDelay(rangeM: number): number {
  return (2 * rangeM) / C;
}

export function computeDopplerVelocity(dopplerHz: number, frequencyHz: number): number {
  if (frequencyHz === 0) return 0;
  return (dopplerHz * C) / (2 * frequencyHz);
}

export function computeRcsFactor(rcsDbsm: number, rangeM: number): number {
  const rcsLinear = Math.pow(10, rcsDbsm / 10);
  if (rangeM <= 0) return 0;
  const factor = Math.sqrt(rcsLinear) / (rangeM * rangeM);
  return Math.min(Math.max(factor * 1e6, 0.05), 1.0);
}

export function computePRF(pri: number): number {
  if (pri <= 0) return 0;
  return 1 / pri;
}

export function computeDutyCycle(pulseWidth: number, pri: number): number {
  if (pri <= 0) return 0;
  return (pulseWidth / pri) * 100;
}

export function computeUnambiguousRange(pri: number): number {
  return (C * pri) / 2;
}

/**
 * Echo = delayed, attenuated replica of TX signal.
 * Doppler (if any) is applied as a small phase drift only — it must NOT
 * reshape the envelope, chirp, or phase-code structure.
 *
 *   r(t) = A · s(t − τ) · cos(2π f_D (t − τ))
 */
export function applyEchoEffects(
  time: number[], signal: number[],
  timeDelay: number, dopplerHz: number,
  rcsFactor: number, sampleRate: number
): number[] {
  const N = signal.length;
  const delaySamples = Math.round(timeDelay * sampleRate);
  const echo = new Array(N).fill(0);

  for (let i = delaySamples; i < N; i++) {
    const src = i - delaySamples;
    let v = signal[src] * rcsFactor;
    if (dopplerHz !== 0) {
      // Phase drift only — no envelope beating.
      v *= Math.cos(2 * Math.PI * dopplerHz * (time[i] - timeDelay));
    }
    echo[i] = v;
  }

  return echo;
}
