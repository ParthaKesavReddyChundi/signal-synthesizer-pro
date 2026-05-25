## Plan: Correct Radar Echo Physics in Tool 1 Only

### Scope
Modify only Tool 1 radar/echo logic:
- `src/lib/radar-utils.ts`
- `src/lib/waveform-generator.ts` only if needed for Doppler-aware regenerated echoes
- `src/components/RadarEchoTool.tsx` only for passing the correct parameters

Do not modify Tool 2, theme, layout, or export behavior.

### 1. Remove Doppler amplitude modulation completely
Update `applyEchoEffects` so the default echo model is exactly:

```ts
r(t) = A * s(t - tau)
```

Implementation behavior:
- Compute `delaySamples = Math.round(timeDelay * sampleRate)`
- Fill RX with zeros before the delay
- Copy `txSignal[i - delaySamples]` after the delay
- Apply attenuation/RCS as a simple scalar only
- Do not multiply by `cos(2π doppler t)` or any other Doppler envelope term

This ensures CW, LFM, Pulsed RF, Pulsed LFM, Polyphase RF, and Pulse Train all preserve their TX shape exactly in RX.

### 2. Validate replica behavior with Doppler effectively disabled
For correctness, first make `applyEchoEffects` ignore Doppler entirely and produce a pure delayed replica.

Expected visual result:

```text
TX:  ~~~~~~~ ~~~~~~~ ~~~~~~~
RX:          ~~~~~~~ ~~~~~~~
```

No amplitude beating, no envelope modulation, no waveform reshaping.

### 3. Reintroduce Doppler only without amplitude modulation
Because Doppler cannot be correctly applied to an already-generated arbitrary real-valued waveform by multiplying amplitude, avoid the current modulation approach.

For the final implementation:
- For arbitrary waveform echoes, preserve delayed replica exactly.
- If Doppler is included, implement it only in a waveform-aware way where possible, by regenerating a Doppler-shifted echo using `carrierFrequency + dopplerHz` and local delayed time, not by multiplying the delayed signal amplitude.
- If preserving waveform identity is more important than Doppler visualization, keep Doppler out of echo shaping and continue displaying Doppler velocity as a metric.

### 4. Ensure waveform-specific validation
After implementation, verify the logic satisfies:
- CW: RX is the same sinusoid shifted right and attenuated
- LFM: RX is the same chirp profile shifted right
- Polyphase RF: RX has the same phase-code transitions shifted right
- Pulsed waveforms: RX preserves pulse gaps and pulse shapes

### Technical note
The previous code still caused distortion because it used:

```ts
echo *= Math.cos(2 * Math.PI * dopplerHz * (t - delay))
```

That is amplitude modulation/mixing, not a radar echo delay model. The fix is to remove that multiplication entirely from the copied echo path.