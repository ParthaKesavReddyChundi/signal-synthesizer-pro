import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { Download, Radio } from 'lucide-react';
import { WAVEFORM_TYPES, generateWaveform, type WaveformType } from '@/lib/waveform-generator';
import {
  computeTimeDelay, computeDopplerVelocity, computeRcsFactor,
  computePRF, computeDutyCycle, computeUnambiguousRange, applyEchoEffects
} from '@/lib/radar-utils';
import WaveformPlot from './WaveformPlot';

const MAX_SAMPLES = 8000;

export default function RadarEchoTool() {
  const [waveformType, setWaveformType] = useState<WaveformType>("CW (Continuous Wave)");
  const [freqGHz, setFreqGHz] = useState(10);
  const [rcsDbsm, setRcsDbsm] = useState(10);
  const [rangeM, setRangeM] = useState(5000);
  const [dopplerHz, setDopplerHz] = useState(1000);
  const [priUs, setPriUs] = useState(100);

  const computedData = useMemo(() => {
    const pri = priUs * 1e-6;
    const pulseWidth = pri * 0.3;
    const freqHz = freqGHz * 1e9;
    const visFreq = freqGHz * 1e3;
    const timeDelay = computeTimeDelay(rangeM);

    // Duration: enough PRIs to show pulse structure AND the delayed echo.
    const duration = Math.max(pri * 3, 2 * timeDelay + 1.5 * pri);
    let sampleRate = visFreq * 20;

    if (duration <= 0 || sampleRate <= 0) return null;
    if (duration * sampleRate > MAX_SAMPLES) {
      sampleRate = MAX_SAMPLES / duration;
    }

    // Big visualization bandwidth so chirps are visibly compressing/expanding.
    const visBw = visFreq * 4;
    const numPulses = Math.max(2, Math.floor(duration / pri));
    const wfData = generateWaveform({
      waveformType, frequency: visFreq, sampleRate, duration,
      bandwidth: visBw, pri, pulseWidth,
      numCodes: 12, numPulses,
    });

    const rcsFactor = computeRcsFactor(rcsDbsm, rangeM);
    const visDelay = Math.min(timeDelay, duration * 0.5);
    // Display: echo at same amplitude as TX (no RCS attenuation in waveform).
    // rcsFactor is retained above for metrics only.
    const echoSignal = applyEchoEffects(wfData.time, wfData.signal, visDelay, dopplerHz, 1.0, sampleRate);

    const prf = computePRF(pri);
    const dutyCycle = computeDutyCycle(pulseWidth, pri);
    const unambRange = computeUnambiguousRange(pri);
    const velocity = computeDopplerVelocity(dopplerHz, freqHz);

    // Downsample for chart performance
    const step = Math.max(1, Math.floor(wfData.time.length / 2000));
    const txPlotData = [];
    const echoPlotData = [];
    for (let i = 0; i < wfData.time.length; i += step) {
      const tUs = wfData.time[i] * 1e6;
      txPlotData.push({ time: tUs, amplitude: wfData.signal[i] });
      echoPlotData.push({ time: tUs, amplitude: echoSignal[i] });
    }

    return {
      txPlotData, echoPlotData, timeDelay, velocity, prf, dutyCycle, unambRange,
    };
  }, [waveformType, freqGHz, rcsDbsm, rangeM, dopplerHz, priUs]);

  if (!computedData) return null;
  const { txPlotData, echoPlotData, timeDelay, velocity, prf, dutyCycle, unambRange } = computedData;

  return (
    <div className="flex h-full gap-4">
      {/* LEFT: Controls */}
      <div className="w-[340px] shrink-0 overflow-y-auto space-y-4 pr-2">
        {/* Waveform Type */}
        <ControlGroup label="Waveform Type">
          <Select value={waveformType} onValueChange={(v) => setWaveformType(v as WaveformType)}>
            <SelectTrigger className="bg-input border-border text-foreground">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {WAVEFORM_TYPES.map(wt => (
                <SelectItem key={wt} value={wt}>{wt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </ControlGroup>

        {/* Frequency */}
        <ControlGroup label="Frequency">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">8 GHz</span>
            <span className="text-sm font-mono text-primary font-bold">{freqGHz.toFixed(1)} GHz</span>
            <span className="text-xs text-muted-foreground">18 GHz</span>
          </div>
          <Slider min={8} max={18} step={0.1} value={[freqGHz]} onValueChange={([v]) => setFreqGHz(v)} />
        </ControlGroup>

        {/* RCS */}
        <ControlGroup label="Radar Cross Section (RCS)">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">-30 dBsm</span>
            <span className="text-sm font-mono text-primary font-bold">{rcsDbsm.toFixed(1)} dBsm</span>
            <span className="text-xs text-muted-foreground">+30 dBsm</span>
          </div>
          <Slider min={-30} max={30} step={0.5} value={[rcsDbsm]} onValueChange={([v]) => setRcsDbsm(v)} />
        </ControlGroup>

        {/* Range */}
        <ControlGroup label="Target Range">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">200 m</span>
            <span className="text-sm font-mono text-primary font-bold">{rangeM.toLocaleString()} m</span>
            <span className="text-xs text-muted-foreground">150 km</span>
          </div>
          <Slider min={200} max={150000} step={3} value={[rangeM]} onValueChange={([v]) => setRangeM(v)} />
          <div className="mt-1 text-xs text-primary/80 font-mono">
            Time Delay: {(timeDelay * 1e6).toFixed(3)} µs
          </div>
        </ControlGroup>

        {/* Doppler */}
        <ControlGroup label="Doppler Shift">
          <div className="flex items-center gap-2">
            <Input
              type="number" value={dopplerHz}
              onChange={(e) => setDopplerHz(Number(e.target.value))}
              className="bg-input border-border text-primary font-mono font-bold w-32"
            />
            <span className="text-xs text-muted-foreground">Hz</span>
          </div>
          <div className="mt-1 text-xs text-primary/80 font-mono">
            Velocity: {velocity.toFixed(1)} m/s
          </div>
        </ControlGroup>

        {/* PRI */}
        <ControlGroup label="Pulse Repetition Interval (PRI)">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">0.5 µs</span>
            <span className="text-sm font-mono text-primary font-bold">{priUs.toFixed(1)} µs</span>
            <span className="text-xs text-muted-foreground">1 ms</span>
          </div>
          <Slider min={0.5} max={1000} step={0.5} value={[priUs]} onValueChange={([v]) => setPriUs(v)} />
        </ControlGroup>

        {/* Export */}
        <div className="flex gap-2 pt-2">
          <Button variant="destructive" size="sm" className="flex-1 gap-1" onClick={() => exportCSV(txPlotData, echoPlotData)}>
            <Download className="w-3 h-3" /> Export CSV
          </Button>
        </div>
      </div>

      {/* RIGHT: Plots */}
      <div className="flex-1 flex flex-col gap-3 min-w-0">
        <WaveformPlot
          data={txPlotData}
          title="Transmitted Waveform"
          color="hsl(190, 100%, 50%)"
          xLabel="Time (µs)"
        />
        <WaveformPlot
          data={echoPlotData}
          title="Echo Waveform (Target Return)"
          color="hsl(350, 80%, 55%)"
          xLabel="Time (µs)"
        />
        {/* Status metrics */}
        <div className="instrument-panel rounded-md px-4 py-2 flex flex-wrap gap-x-6 gap-y-1 text-xs font-mono">
          <MetricBadge label="PRF" value={`${(prf / 1e3).toFixed(1)} kHz`} />
          <MetricBadge label="Duty Cycle" value={`${dutyCycle.toFixed(1)}%`} />
          <MetricBadge label="Unamb. Range" value={`${(unambRange / 1e3).toFixed(1)} km`} />
          <MetricBadge label="Doppler Vel" value={`${velocity.toFixed(1)} m/s`} />
          <MetricBadge label="Delay" value={`${(timeDelay * 1e6).toFixed(3)} µs`} />
        </div>
      </div>
    </div>
  );
}

function ControlGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="instrument-panel rounded-lg p-3 space-y-2">
      <Label className="text-primary text-xs font-bold uppercase tracking-wider">{label}</Label>
      {children}
    </div>
  );
}

function MetricBadge({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-muted-foreground">{label}:</span>
      <span className="text-primary font-bold">{value}</span>
    </div>
  );
}

function exportCSV(txData: any[], echoData: any[]) {
  let csv = "time_us,tx_amplitude,echo_amplitude\n";
  for (let i = 0; i < txData.length; i++) {
    csv += `${txData[i].time},${txData[i].amplitude},${echoData[i]?.amplitude ?? 0}\n`;
  }
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'radar_waveform.csv';
  a.click();
  URL.revokeObjectURL(url);
}
