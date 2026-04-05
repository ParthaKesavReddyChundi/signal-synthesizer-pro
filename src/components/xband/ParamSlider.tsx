import React from 'react';
import { Slider } from '@/components/ui/slider';

interface ParamSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
  formatValue?: (v: number) => string;
}

export default function ParamSlider({ label, value, min, max, step, unit, onChange, formatValue }: ParamSliderProps) {
  const display = formatValue ? formatValue(value) : `${value}`;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-xs font-mono text-primary font-bold">{display} {unit}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-muted-foreground/60 w-10 text-right shrink-0">{min}</span>
        <Slider min={min} max={max} step={step} value={[value]} onValueChange={([v]) => onChange(v)} className="flex-1" />
        <span className="text-[10px] text-muted-foreground/60 w-10 shrink-0">{max}</span>
      </div>
    </div>
  );
}
