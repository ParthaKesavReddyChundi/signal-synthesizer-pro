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
 * Echo = pure delayed, attenuated replica of TX signal.
 *
 *   r(t) = A · s(t − τ)
 *
 * No Doppler amplitude modulation, no envelope multiplication, no mixing.
 * Doppler would reshape the envelope of an already-generated real-valued
 * waveform, so it is intentionally NOT applied to the echo. Doppler is
 * surfaced to the UI only as a velocity metric.
 */
export function applyEchoEffects(
  _time: number[], signal: number[],
  timeDelay: number, _dopplerHz: number,
  rcsFactor: number, sampleRate: number
): number[] {
  const N = signal.length;
  const delaySamples = Math.max(0, Math.round(timeDelay * sampleRate));
  const echo = new Array(N).fill(0);

  for (let i = delaySamples; i < N; i++) {
    echo[i] = signal[i - delaySamples] * rcsFactor;
  }

  return echo;
}
