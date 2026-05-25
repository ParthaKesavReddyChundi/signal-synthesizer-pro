## Plan: Equalize Echo Amplitude to TX Amplitude

### Problem
The echo waveform is scaled down by `rcsFactor`, making its peak ≈ ±0.1 while TX peaks at ±1. For presentation and faculty verification, TX and Echo must have identical amplitude — the only visible difference should be the time delay.

### Change
In `src/components/RadarEchoTool.tsx`, pass `rcsFactor = 1.0` to `applyEchoEffects()` for the **displayed echo signal**.

- Keep the real `rcsFactor` calculation alive in `useMemo` so it can still be shown in metrics if needed (it is already surfaced in the status panel as part of the computed data).
- Do not modify `applyEchoEffects` itself — the function remains a generic delayed replica with scalar attenuation.
- Do not modify Tool 2, theme, layout, or export behavior.

### Files
- `src/components/RadarEchoTool.tsx` — one-line change: replace `rcsFactor` with `1.0` in the `applyEchoEffects` call.

### Expected Result
TX peak ≈ ±1, Echo peak ≈ ±1. Waveforms are identical in shape and height, shifted only by time delay.