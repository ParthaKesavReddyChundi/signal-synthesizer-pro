import React from 'react';

interface Metric {
  label: string;
  value: string;
  warn?: boolean;
}

interface MetricsPanelProps {
  metrics: Metric[];
  warnings?: string[];
}

export default function MetricsPanel({ metrics, warnings = [] }: MetricsPanelProps) {
  return (
    <div className="instrument-panel rounded-lg p-3 space-y-2">
      <span className="text-primary text-xs font-bold uppercase tracking-wider">Computed Metrics</span>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
        {metrics.map((m, i) => (
          <div key={i} className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{m.label}</span>
            <span className={`text-xs font-mono font-bold ${m.warn ? 'text-accent' : 'text-primary'}`}>{m.value}</span>
          </div>
        ))}
      </div>
      {warnings.map((w, i) => (
        <p key={i} className="text-xs text-accent font-bold">{w}</p>
      ))}
    </div>
  );
}
