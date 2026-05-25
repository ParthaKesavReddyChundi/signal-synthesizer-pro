## Tool 1 Fix Plan — Radar TX/Echo Physics & Waveform Distinctness

Scope: `src/lib/radar-utils.ts`, `src/lib/waveform-generator.ts`, `src/components/RadarEchoTool.tsx`. Tool 2 untouched.

---

### 1. Echo as a true delayed replica (`radar-utils.ts`)

Rewrite `applyEchoEffects` so the echo is a pure sample-shifted, amplitude-scaled copy of the TX signal — no multiplication that reshapes the envelope.

```text
delaySamples = round(timeDelay * sampleRate)
echo[i] = (i >= delaySamples) ? txSignal[i - delaySamples] * attenuation : 0
```

Doppler becomes a small additive phase drift only, applied to the already-delayed copy (kept tiny so the envelope/chirp/phase-code structure is preserved):

```text
if (dopplerHz != 0)
  echo[i] *= cos(2π * fD * (t[i] - τ))   // phase drift, no beating
```

This removes the current `* cos(2π fD t)` beating that was deforming the waveform.

### 2. Make each waveform visually distinct (`waveform-generator.ts` + caller params)

Root cause: in `RadarEchoTool` the visualization carrier is `freqGHz * 1e3` Hz (~10 kHz) with sampleRate = 20× that, and `duration = 3·PRI`. For most waveforms this produces only a few carrier cycles, so LFM/Polyphase/Pulsed all look like plain sinusoids.

Fixes:

- **Pulsed RF / Pulsed LFM / Pulse Train**: keep gating logic but make `pulseWidth` clearly < PRI in the caller (e.g. `pulseWidth = pri * 0.3`) so bursts and gaps are obviously visible.
- **LFM**: use a much larger visualization bandwidth (e.g. `visBw = visFreq * 4`) and start from a lower `fStart` so cycle compression across the sweep is visible. Confirm chirp formula `sin(2π(f0·t + ½·k·t²))` with `k = BW/duration`.
- **Pulsed LFM**: chirp is restarted inside each pulse window (phase reset at pulse start) so each burst shows a fresh chirp instead of one global chirp gated on/off.
- **Polyphase coded RF**: switch to a proper P4 (or keep Frank) sequence with **8–16 chips** spread across the visualization duration so abrupt phase jumps are obvious. Increase samples-per-chip to make discontinuities clean.
- **Pulse Train**: ensure `numPulses` and PRI produce visibly separated pulses across the plotted duration; keep narrow pulse width.
- **CW**: unchanged — pure sine.

No new waveform types added; only formulas/parameters tightened.

### 3. RadarEchoTool wiring (`RadarEchoTool.tsx`)

- Pass tuned `pulseWidth`, `bandwidth`, `numCodes`, `numPulses` into `generateWaveform` so the visual differences above actually reach the plot.
- Ensure `duration` is long enough to show the delayed echo: `duration = max(3·PRI, 2·timeDelay + 1.5·PRI)` (still capped by `MAX_SAMPLES` via `sampleRate` rescaling).
- Compute echo via the new `applyEchoEffects` (delay + attenuation + optional phase drift). Verify the visible shift in the bottom plot matches `τ = 2R/c` (e.g. R=5500 m → ~36.7 µs).
- Keep all UI, controls, metrics, CSV export, theme, and layout exactly as they are.

### 4. Verification (after build)

- CW: bottom plot = same sine, shifted right by τ.
- Pulsed RF: visible RF bursts with gaps in TX; echo = same bursts delayed.
- LFM: visible chirp compression in TX; echo = same chirp delayed (not a re-chirped sine).
- Pulsed LFM: chirp-inside-burst pattern, gaps preserved in echo.
- Polyphase: visible phase discontinuities at chip boundaries in both TX and echo.
- Pulse Train: distinct narrow pulses, identical pattern delayed in echo.
- Doppler slider changes phase only; envelope/chirp/code structure unchanged.

### Out of scope
SignalGeneratorTool, XBandSignalGenerator, theme, layout, export format.
