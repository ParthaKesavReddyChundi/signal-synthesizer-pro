import React, { useState, useMemo, useCallback } from 'react';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Download, FileText, Image } from 'lucide-react';
import { WAVEFORM_TYPES, generateWaveform, computeFFT, type WaveformType } from '@/lib/waveform-generator';
import WaveformPlot from '@/components/WaveformPlot';
import CollapsibleSection from './xband/CollapsibleSection';
import ParamSlider from './xband/ParamSlider';
import StatusLED from './xband/StatusLED';
import DisplayParam from './xband/DisplayParam';
import MetricsPanel from './xband/MetricsPanel';

const MAX_SAMPLES = 8000;

export default function XBandSignalGenerator() {
  // SECTION 1 — RF Configuration
  const [freqMode, setFreqMode] = useState<'primary' | 'secondary'>('primary');
  const [centreFreqGHz, setCentreFreqGHz] = useState(6.0);
  const [secondaryFreqGHz, setSecondaryFreqGHz] = useState(2.0);
  const [rfBandwidthMHz, setRfBandwidthMHz] = useState(10);
  const [waveformType, setWaveformType] = useState<WaveformType>("CW (Continuous Wave)");
  const [modSource, setModSource] = useState<'internal' | 'external'>('internal');

  // SECTION 2 — Pulse Timing
  const [pulseWidthUs, setPulseWidthUs] = useState(10);
  const [priUs, setPriUs] = useState(100);

  // SECTION 3 — Power & Attenuation
  const [outputPowerDbm, setOutputPowerDbm] = useState(0);
  const [attenuatorDb, setAttenuatorDb] = useState(0);

  // SECTION 5 — Synchronization
  const [syncRef, setSyncRef] = useState<'internal' | 'external'>('internal');
  const [triggerSource, setTriggerSource] = useState<'internal' | 'external_pulse' | 'gps'>('internal');
  const [frameRate, setFrameRate] = useState('10');
  const [gpsConnected, setGpsConnected] = useState(true);
  const [gpsOscActive, setGpsOscActive] = useState(true);
  const [ppsLocked, setPpsLocked] = useState(true);

  // SECTION 6 — Interface
  const [mil1553Mode, setMil1553Mode] = useState<'bc_mt' | 'multi_rt_mt'>('bc_mt');
  const [commChannel, setCommChannel] = useState('gui');

  // View options
  const [showFFT, setShowFFT] = useState(false);
  const [showSpectrogram, setShowSpectrogram] = useState(false);

  // Validation
  const pulseWidthWarning = pulseWidthUs >= priUs;

  const computedData = useMemo(() => {
    const freqGHz = freqMode === 'primary' ? centreFreqGHz : secondaryFreqGHz;
    const pri = priUs * 1e-6;
    const pw = pulseWidthUs * 1e-6;
    const bandwidth = rfBandwidthMHz * 1e6;
    const visFreq = freqGHz * 1e3; // scale for display
    let sampleRate = visFreq * 20;
    const duration = pri * 3;

    if (duration <= 0 || sampleRate <= 0) return null;
    if (duration * sampleRate > MAX_SAMPLES) {
      sampleRate = MAX_SAMPLES / duration;
    }

    const visBw = visFreq * 0.5;
    const wfData = generateWaveform({
      waveformType, frequency: visFreq, sampleRate, duration,
      bandwidth: visBw, pri, pulseWidth: pw,
    });

    const dutyCycle = pri > 0 ? (pw / pri) * 100 : 0;
    const prf = pri > 0 ? 1 / pri : 0;
    const btProduct = bandwidth * pw;
    const effectivePower = outputPowerDbm - attenuatorDb;

    const step = Math.max(1, Math.floor(wfData.time.length / 2000));
    const timePlotData = [];
    for (let i = 0; i < wfData.time.length; i += step) {
      timePlotData.push({ time: wfData.time[i] * 1e6, amplitude: wfData.signal[i] });
    }

    let fftPlotData: { time: number; amplitude: number }[] = [];
    if (showFFT) {
      const fftSamples = wfData.signal.length > 2048 ? wfData.signal.slice(0, 2048) : wfData.signal;
      const { freqs, magnitudeDb } = computeFFT(fftSamples, sampleRate);
      const fftStep = Math.max(1, Math.floor(freqs.length / 500));
      for (let i = 0; i < freqs.length; i += fftStep) {
        fftPlotData.push({ time: freqs[i] / 1e3, amplitude: magnitudeDb[i] });
      }
    }

    return {
      timePlotData, fftPlotData,
      dutyCycle, prf, btProduct, pw, effectivePower,
      freqGHz, warnings: pulseWidthWarning ? ["⚠ Pulse width ≥ PRI — invalid configuration!"] : [],
    };
  }, [waveformType, freqMode, centreFreqGHz, secondaryFreqGHz, rfBandwidthMHz, priUs, pulseWidthUs, outputPowerDbm, attenuatorDb, showFFT, pulseWidthWarning]);

  const exportCSV = useCallback(() => {
    if (!computedData) return;
    let csv = "time_us,amplitude\n";
    for (const d of computedData.timePlotData) {
      csv += `${d.time},${d.amplitude}\n`;
    }
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'xband_waveform.csv'; a.click();
    URL.revokeObjectURL(url);
  }, [computedData]);

  if (!computedData) return null;
  const { timePlotData, fftPlotData, dutyCycle, prf, btProduct, pw, effectivePower, warnings } = computedData;

  const metrics = [
    { label: 'Pulse Width', value: `${(pw * 1e6).toFixed(2)} µs` },
    { label: 'Duty Cycle', value: `${dutyCycle.toFixed(2)}%` },
    { label: 'PRF', value: `${(prf / 1e3).toFixed(2)} kHz` },
    { label: 'BT Product', value: btProduct.toFixed(1) },
    { label: 'Eff. Power', value: `${effectivePower.toFixed(1)} dBm` },
    { label: 'Bandwidth', value: `${rfBandwidthMHz} MHz` },
  ];

  return (
    <div className="flex h-full gap-3">
      {/* LEFT: Parameter Controls */}
      <div className="w-[340px] shrink-0 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
        {/* SECTION 1 — RF Configuration */}
        <CollapsibleSection title="RF Configuration">
          <div className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Output Frequency Mode</Label>
              <RadioGroup value={freqMode} onValueChange={(v) => setFreqMode(v as 'primary' | 'secondary')} className="flex gap-4">
                <div className="flex items-center gap-1.5">
                  <RadioGroupItem value="primary" id="xb-primary" />
                  <Label htmlFor="xb-primary" className="text-xs text-foreground">Primary (4–12 GHz)</Label>
                </div>
                <div className="flex items-center gap-1.5">
                  <RadioGroupItem value="secondary" id="xb-secondary" />
                  <Label htmlFor="xb-secondary" className="text-xs text-foreground">Secondary (50 MHz–12 GHz)</Label>
                </div>
              </RadioGroup>
            </div>

            {freqMode === 'primary' ? (
              <ParamSlider label="Centre Frequency" value={centreFreqGHz} min={4} max={12} step={0.001} unit="GHz" onChange={setCentreFreqGHz} formatValue={(v) => v.toFixed(3)} />
            ) : (
              <ParamSlider label="Centre Frequency" value={secondaryFreqGHz} min={0.05} max={12} step={0.001} unit="GHz" onChange={setSecondaryFreqGHz} formatValue={(v) => v.toFixed(3)} />
            )}

            <DisplayParam label="Frequency Step" value="1 kHz" />

            <ParamSlider label="RF Instantaneous Bandwidth" value={rfBandwidthMHz} min={0.05} max={500} step={0.05} unit="MHz" onChange={setRfBandwidthMHz} formatValue={(v) => v.toFixed(2)} />

            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Output Waveform Modulation</Label>
              <Select value={waveformType} onValueChange={(v) => setWaveformType(v as WaveformType)}>
                <SelectTrigger className="bg-input border-border text-foreground text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WAVEFORM_TYPES.map(wt => (
                    <SelectItem key={wt} value={wt} className="text-xs">{wt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Modulation Source</Label>
              <RadioGroup value={modSource} onValueChange={(v) => setModSource(v as 'internal' | 'external')} className="flex gap-4">
                <div className="flex items-center gap-1.5">
                  <RadioGroupItem value="internal" id="xb-mod-int" />
                  <Label htmlFor="xb-mod-int" className="text-xs text-foreground">Internal</Label>
                </div>
                <div className="flex items-center gap-1.5">
                  <RadioGroupItem value="external" id="xb-mod-ext" />
                  <Label htmlFor="xb-mod-ext" className="text-xs text-foreground">External</Label>
                </div>
              </RadioGroup>
              {modSource === 'external' && (
                <p className="text-[10px] text-accent italic mt-1">⚠ External modulation source connected via hardware input</p>
              )}
            </div>
          </div>
        </CollapsibleSection>

        {/* SECTION 2 — Pulse Timing */}
        <CollapsibleSection title="Pulse Timing">
          <div className="space-y-3">
            <ParamSlider label="Pulse Width" value={pulseWidthUs} min={0.05} max={500} step={0.05} unit="µs" onChange={setPulseWidthUs} formatValue={(v) => v.toFixed(2)} />
            <ParamSlider label="PRI" value={priUs} min={0.2} max={1000} step={0.1} unit="µs" onChange={setPriUs} formatValue={(v) => v.toFixed(1)} />
            <DisplayParam label="Pulse-In to RF-Out Latency" value="200 ns" />
            <DisplayParam label="Rise/Fall Time" value="5 ns" />
            {pulseWidthWarning && (
              <p className="text-[10px] text-accent font-bold">⚠ Pulse width must be less than PRI!</p>
            )}
          </div>
        </CollapsibleSection>

        {/* SECTION 3 — Power & Attenuation */}
        <CollapsibleSection title="Power & Attenuation">
          <div className="space-y-3">
            <ParamSlider label="Output RF Power" value={outputPowerDbm} min={-60} max={10} step={0.5} unit="dBm" onChange={setOutputPowerDbm} formatValue={(v) => v.toFixed(1)} />
            <ParamSlider label="Programmable Attenuator" value={attenuatorDb} min={0} max={60} step={0.5} unit="dB" onChange={setAttenuatorDb} formatValue={(v) => v.toFixed(1)} />
            <DisplayParam label="Power Control Range" value="70 dB" />
            <DisplayParam label="Power Control Resolution" value="0.5 dB" />
            <DisplayParam label="Amplitude Accuracy" value="±1 dB" />
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-muted-foreground">Effective Output</span>
              <span className="text-xs font-mono text-primary font-bold">{effectivePower.toFixed(1)} dBm</span>
            </div>
          </div>
        </CollapsibleSection>

        {/* SECTION 4 — RF Quality Metrics */}
        <CollapsibleSection title="RF Quality Metrics" defaultOpen={false}>
          <div className="space-y-2">
            <DisplayParam label="Phase Noise @ 5 GHz" value="-120 dBc/Hz" />
            <DisplayParam label="Phase Noise @ 10 GHz" value="-115 dBc/Hz" />
            <DisplayParam label="RF Harmonics/Spurs @ 6 GHz" value="-50 dBc" />
            <DisplayParam label="Pulse On/Off Ratio" value="≥ 90 dB" />
          </div>
        </CollapsibleSection>

        {/* SECTION 5 — Synchronization & Timing */}
        <CollapsibleSection title="Synchronization & Timing" defaultOpen={false}>
          <div className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Synchronization Reference</Label>
              <RadioGroup value={syncRef} onValueChange={(v) => setSyncRef(v as 'internal' | 'external')} className="flex gap-4">
                <div className="flex items-center gap-1.5">
                  <RadioGroupItem value="internal" id="xb-sync-int" />
                  <Label htmlFor="xb-sync-int" className="text-xs text-foreground">Internal</Label>
                </div>
                <div className="flex items-center gap-1.5">
                  <RadioGroupItem value="external" id="xb-sync-ext" />
                  <Label htmlFor="xb-sync-ext" className="text-xs text-foreground">External (10 MHz)</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Trigger Source</Label>
              <Select value={triggerSource} onValueChange={(v) => setTriggerSource(v as any)}>
                <SelectTrigger className="bg-input border-border text-foreground text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="internal" className="text-xs">Internal</SelectItem>
                  <SelectItem value="external_pulse" className="text-xs">External Pulse</SelectItem>
                  <SelectItem value="gps" className="text-xs">GPS</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">MIL-STD-1553B Frame Rate</Label>
              <Select value={frameRate} onValueChange={setFrameRate}>
                <SelectTrigger className="bg-input border-border text-foreground text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5" className="text-xs">5 ms</SelectItem>
                  <SelectItem value="10" className="text-xs">10 ms</SelectItem>
                  <SelectItem value="20" className="text-xs">20 ms</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 pt-1">
              <StatusLED label="GPS Input" active={gpsConnected} activeLabel="Connected" inactiveLabel="Disconnected" />
              <StatusLED label="GPS Oscillator (TCXO)" active={gpsOscActive} activeLabel="Active" inactiveLabel="Standby" />
              <StatusLED label="1PPS Sync" active={ppsLocked} activeLabel="Locked" inactiveLabel="Unlocked" />
            </div>

            <div className="flex gap-2 pt-1">
              <Button variant="outline" size="sm" className="text-[10px] h-6 px-2" onClick={() => { setGpsConnected(!gpsConnected); }}>Toggle GPS</Button>
              <Button variant="outline" size="sm" className="text-[10px] h-6 px-2" onClick={() => { setGpsOscActive(!gpsOscActive); }}>Toggle TCXO</Button>
              <Button variant="outline" size="sm" className="text-[10px] h-6 px-2" onClick={() => { setPpsLocked(!ppsLocked); }}>Toggle 1PPS</Button>
            </div>
          </div>
        </CollapsibleSection>

        {/* SECTION 6 — System Interface */}
        <CollapsibleSection title="System Interface & Connectivity" defaultOpen={false}>
          <div className="space-y-3">
            <DisplayParam label="Output Connectivity" value="Injection Mode" />
            <DisplayParam label="RF Ports" value="1 Rx + 2 Tx" />
            <DisplayParam label="Monitoring Ports" value="Ku / X / Ref Pulse" />
            <DisplayParam label="Reconfigurable IO" value="FPGA TTL" />

            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Communication Channel</Label>
              <Select value={commChannel} onValueChange={setCommChannel}>
                <SelectTrigger className="bg-input border-border text-foreground text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gui" className="text-xs">GUI</SelectItem>
                  <SelectItem value="ethernet" className="text-xs">Gigabit Ethernet</SelectItem>
                  <SelectItem value="mil1553" className="text-xs">MIL-STD-1553B</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">MIL-STD-1553B Mode</Label>
              <RadioGroup value={mil1553Mode} onValueChange={(v) => setMil1553Mode(v as any)} className="flex gap-4">
                <div className="flex items-center gap-1.5">
                  <RadioGroupItem value="bc_mt" id="xb-mil-bc" />
                  <Label htmlFor="xb-mil-bc" className="text-xs text-foreground">BC+MT</Label>
                </div>
                <div className="flex items-center gap-1.5">
                  <RadioGroupItem value="multi_rt_mt" id="xb-mil-rt" />
                  <Label htmlFor="xb-mil-rt" className="text-xs text-foreground">Multi-RT+MT</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        </CollapsibleSection>

        {/* SECTION 7 — System Info */}
        <CollapsibleSection title="System Information" defaultOpen={false}>
          <div className="space-y-2">
            <DisplayParam label="GUI Features" value="Tabular + Graphical" />
            <DisplayParam label="Power Supply" value="230V AC ±10%, 50 Hz" />
            <DisplayParam label="Dimensions" value="6U Rack Mount" />
            <DisplayParam label="Weight" value="≤ 30 kg" />
            <DisplayParam label="Backplane Bandwidth" value="24 GB/s" />
            <DisplayParam label="FPGA Model" value="Xilinx KU060" />
            <DisplayParam label="Streaming Rate" value="2.5 GB/s" />
            <DisplayParam label="Signal Coherence" value="Phase-aligned ADC/DAC, common LO" />
          </div>
        </CollapsibleSection>
      </div>

      {/* CENTER: Plots */}
      <div className="flex-1 flex flex-col gap-2 min-w-0">
        <WaveformPlot
          data={timePlotData}
          title="X-Band Signal — Time Domain"
          color="hsl(190, 100%, 50%)"
          xLabel="Time (µs)"
        />
        {showFFT && fftPlotData.length > 0 && (
          <WaveformPlot
            data={fftPlotData}
            title="Frequency Spectrum (FFT)"
            color="hsl(350, 80%, 55%)"
            xLabel="Frequency (kHz)"
          />
        )}

        {/* Bottom metrics bar */}
        <MetricsPanel metrics={metrics} warnings={warnings} />
      </div>

      {/* RIGHT: Controls & Export */}
      <div className="w-[180px] shrink-0 space-y-2">
        <div className="instrument-panel rounded-lg p-3 space-y-3">
          <span className="text-primary text-xs font-bold uppercase tracking-wider">View Options</span>
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">FFT Spectrum</Label>
            <Switch checked={showFFT} onCheckedChange={setShowFFT} />
          </div>
        </div>

        <div className="instrument-panel rounded-lg p-3 space-y-2">
          <span className="text-primary text-xs font-bold uppercase tracking-wider">Export</span>
          <Button variant="destructive" size="sm" className="w-full gap-1 text-xs" onClick={exportCSV}>
            <FileText className="w-3 h-3" /> Export CSV
          </Button>
        </div>

        {/* Quick status */}
        <div className="instrument-panel rounded-lg p-3 space-y-1.5">
          <span className="text-primary text-xs font-bold uppercase tracking-wider">Status</span>
          <StatusLED label="RF Output" active={!pulseWidthWarning} activeLabel="Ready" inactiveLabel="Error" />
          <StatusLED label="Sync" active={syncRef === 'internal' || ppsLocked} activeLabel="Locked" inactiveLabel="Unlocked" />
          <StatusLED label="GPS" active={gpsConnected} activeLabel="OK" inactiveLabel="N/A" />
        </div>
      </div>
    </div>
  );
}
