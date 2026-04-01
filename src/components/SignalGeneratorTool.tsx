import React, { useState, useMemo } from 'react';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Download, ToggleLeft } from 'lucide-react';
import { WAVEFORM_TYPES, generateWaveform, computeFFT, type WaveformType } from '@/lib/waveform-generator';
import WaveformPlot from './WaveformPlot';

const MAX_SAMPLES = 8000;

export default function SignalGeneratorTool() {
  const [waveformType, setWaveformType] = useState<WaveformType>("CW (Continuous Wave)");
  const [freqMode, setFreqMode] = useState<'primary' | 'secondary'>('primary');
  const [primaryFreqGHz, setPrimaryFreqGHz] = useState(6);
  const [secondaryFreqGHz, setSecondaryFreqGHz] = useState(2);
  const [bwMHz, setBwMHz] = useState(10);
  const [modSource, setModSource] = useState<'internal' | 'external'>('internal');
  const [priUs, setPriUs] = useState(100);
  const [showFFT, setShowFFT] = useState(false);

  const computedData = useMemo(() => {
    const freqGHz = freqMode === 'primary' ? primaryFreqGHz : secondaryFreqGHz;
    const pri = priUs * 1e-6;
    const pulseWidth = pri * 0.1;
    const bandwidth = bwMHz * 1e6;
    const visFreq = freqGHz * 1e3;
    let sampleRate = visFreq * 20;
    const duration = pri * 3;

    if (duration <= 0 || sampleRate <= 0) return null;
    if (duration * sampleRate > MAX_SAMPLES) {
      sampleRate = MAX_SAMPLES / duration;
    }

    const visBw = visFreq * 0.5;
    const wfData = generateWaveform({
      waveformType, frequency: visFreq, sampleRate, duration,
      bandwidth: visBw, pri, pulseWidth,
    });

    const dutyCycle = pri > 0 ? (pulseWidth / pri) * 100 : 0;
    const btProduct = bandwidth * pulseWidth;

    const step = Math.max(1, Math.floor(wfData.time.length / 2000));
    const timePlotData = [];
    for (let i = 0; i < wfData.time.length; i += step) {
      timePlotData.push({ time: wfData.time[i] * 1e6, amplitude: wfData.signal[i] });
    }

    let fftPlotData: { time: number; amplitude: number }[] = [];
    if (showFFT) {
      // Use smaller sample for FFT to avoid lag
      const fftSamples = wfData.signal.length > 2048
        ? wfData.signal.slice(0, 2048)
        : wfData.signal;
      const fftRate = sampleRate;
      const { freqs, magnitudeDb } = computeFFT(fftSamples, fftRate);
      const fftStep = Math.max(1, Math.floor(freqs.length / 500));
      for (let i = 0; i < freqs.length; i += fftStep) {
        fftPlotData.push({ time: freqs[i] / 1e3, amplitude: magnitudeDb[i] });
      }
    }

    return {
      timePlotData, fftPlotData, dutyCycle, btProduct, pulseWidth,
      freqGHz, bwMHz,
      warnings: pulseWidth >= pri ? ["⚠ Pulse width ≥ PRI!"] : [],
    };
  }, [waveformType, freqMode, primaryFreqGHz, secondaryFreqGHz, bwMHz, priUs, showFFT]);

  if (!computedData) return null;
  const { timePlotData, fftPlotData, dutyCycle, btProduct, pulseWidth, warnings } = computedData;

  return (
    <div className="flex h-full gap-4">
      {/* LEFT: Controls */}
      <div className="w-[340px] shrink-0 overflow-y-auto space-y-4 pr-2">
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

        <ControlGroup label="Frequency Mode">
          <RadioGroup value={freqMode} onValueChange={(v) => setFreqMode(v as 'primary' | 'secondary')} className="flex gap-4">
            <div className="flex items-center gap-1.5">
              <RadioGroupItem value="primary" id="sig-primary" />
              <Label htmlFor="sig-primary" className="text-xs text-foreground">Primary</Label>
            </div>
            <div className="flex items-center gap-1.5">
              <RadioGroupItem value="secondary" id="sig-secondary" />
              <Label htmlFor="sig-secondary" className="text-xs text-foreground">Secondary</Label>
            </div>
          </RadioGroup>
        </ControlGroup>

        {freqMode === 'primary' ? (
          <ControlGroup label="Primary Frequency (4–12 GHz)">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">4 GHz</span>
              <span className="text-sm font-mono text-primary font-bold">{primaryFreqGHz.toFixed(2)} GHz</span>
              <span className="text-xs text-muted-foreground">12 GHz</span>
            </div>
            <Slider min={4} max={12} step={0.05} value={[primaryFreqGHz]} onValueChange={([v]) => setPrimaryFreqGHz(v)} />
          </ControlGroup>
        ) : (
          <ControlGroup label="Secondary Frequency (50 MHz–12 GHz)">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">0.05 GHz</span>
              <span className="text-sm font-mono text-primary font-bold">{secondaryFreqGHz.toFixed(3)} GHz</span>
              <span className="text-xs text-muted-foreground">12 GHz</span>
            </div>
            <Slider min={0.05} max={12} step={0.05} value={[secondaryFreqGHz]} onValueChange={([v]) => setSecondaryFreqGHz(v)} />
          </ControlGroup>
        )}

        <ControlGroup label="Bandwidth">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">0.05 MHz</span>
            <span className="text-sm font-mono text-primary font-bold">{bwMHz.toFixed(2)} MHz</span>
            <span className="text-xs text-muted-foreground">500 MHz</span>
          </div>
          <Slider min={0.05} max={500} step={1} value={[bwMHz]} onValueChange={([v]) => setBwMHz(v)} />
        </ControlGroup>

        <ControlGroup label="Modulation Source">
          <RadioGroup value={modSource} onValueChange={(v) => setModSource(v as 'internal' | 'external')} className="flex gap-4">
            <div className="flex items-center gap-1.5">
              <RadioGroupItem value="internal" id="mod-int" />
              <Label htmlFor="mod-int" className="text-xs text-foreground">Internal</Label>
            </div>
            <div className="flex items-center gap-1.5">
              <RadioGroupItem value="external" id="mod-ext" />
              <Label htmlFor="mod-ext" className="text-xs text-foreground">External</Label>
            </div>
          </RadioGroup>
          {modSource === 'external' && (
            <p className="text-xs text-accent italic mt-1">⚠ External modulation source connected via hardware input</p>
          )}
        </ControlGroup>

        <ControlGroup label="Pulse Repetition Interval (PRI)">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">0.5 µs</span>
            <span className="text-sm font-mono text-primary font-bold">{priUs.toFixed(1)} µs</span>
            <span className="text-xs text-muted-foreground">1 ms</span>
          </div>
          <Slider min={0.5} max={1000} step={0.5} value={[priUs]} onValueChange={([v]) => setPriUs(v)} />
        </ControlGroup>

        <div className="instrument-panel rounded-lg p-3 flex items-center justify-between">
          <Label className="text-primary text-xs font-bold uppercase tracking-wider">Frequency Domain</Label>
          <Switch checked={showFFT} onCheckedChange={setShowFFT} />
        </div>

        <div className="flex gap-2 pt-2">
          <Button variant="destructive" size="sm" className="flex-1 gap-1" onClick={() => exportCSV(timePlotData)}>
            <Download className="w-3 h-3" /> Export CSV
          </Button>
        </div>
      </div>

      {/* RIGHT: Plots */}
      <div className="flex-1 flex flex-col gap-3 min-w-0">
        <WaveformPlot
          data={timePlotData}
          title="Signal Waveform (Time Domain)"
          color="hsl(190, 100%, 50%)"
          xLabel="Time (µs)"
        />
        {showFFT && fftPlotData.length > 0 && (
          <WaveformPlot
            data={fftPlotData}
            title="Frequency Domain"
            color="hsl(350, 80%, 55%)"
            xLabel="Frequency (kHz)"
          />
        )}
        <div className="instrument-panel rounded-md px-4 py-2 flex flex-wrap gap-x-6 gap-y-1 text-xs font-mono">
          <MetricBadge label="Pulse Width" value={`${(pulseWidth * 1e6).toFixed(2)} µs`} />
          <MetricBadge label="Duty Cycle" value={`${dutyCycle.toFixed(1)}%`} />
          <MetricBadge label="BT Product" value={btProduct.toFixed(1)} />
          {warnings.map((w, i) => (
            <span key={i} className="text-accent font-bold">{w}</span>
          ))}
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

function MetricBadge({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-muted-foreground">{label}:</span>
      <span className="text-primary font-bold">{value}</span>
    </div>
  );
}

function exportCSV(data: any[]) {
  let csv = "time_us,amplitude\n";
  for (const d of data) {
    csv += `${d.time},${d.amplitude}\n`;
  }
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'signal_waveform.csv';
  a.click();
  URL.revokeObjectURL(url);
}
