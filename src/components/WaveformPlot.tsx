import React, { useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

interface PlotData {
  time: number;
  amplitude: number;
}

interface WaveformPlotProps {
  data: PlotData[];
  title: string;
  color: string;
  xLabel?: string;
}

export default function WaveformPlot({ data, title, color, xLabel = "Time (µs)" }: WaveformPlotProps) {
  const yDomain = useMemo(() => {
    if (!data.length) return [-1, 1];
    let min = Infinity, max = -Infinity;
    for (const d of data) {
      if (d.amplitude < min) min = d.amplitude;
      if (d.amplitude > max) max = d.amplitude;
    }
    const pad = Math.max(Math.abs(max - min) * 0.1, 0.05);
    return [min - pad, max + pad];
  }, [data]);

  return (
    <div className="plot-area rounded-lg p-3 flex-1 min-h-0">
      <h3 className="text-xs font-bold text-foreground mb-1 tracking-wide">{title}</h3>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={data} margin={{ top: 4, right: 12, bottom: 20, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(230, 25%, 18%)" strokeOpacity={0.5} />
          <XAxis
            dataKey="time"
            type="number"
            domain={['dataMin', 'dataMax']}
            tick={{ fontSize: 10, fill: 'hsl(230, 15%, 45%)' }}
            tickFormatter={(v: number) => v.toFixed(1)}
            label={{ value: xLabel, position: 'insideBottom', offset: -12, fontSize: 10, fill: 'hsl(230, 15%, 55%)' }}
            stroke="hsl(230, 25%, 20%)"
          />
          <YAxis
            domain={yDomain}
            tick={{ fontSize: 10, fill: 'hsl(230, 15%, 45%)' }}
            tickFormatter={(v: number) => v.toFixed(1)}
            label={{ value: 'Amplitude', angle: -90, position: 'insideLeft', offset: 10, fontSize: 10, fill: 'hsl(230, 15%, 55%)' }}
            stroke="hsl(230, 25%, 20%)"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(230, 30%, 12%)',
              border: '1px solid hsl(230, 25%, 20%)',
              borderRadius: '6px',
              fontSize: 11,
              color: 'hsl(190, 100%, 50%)',
              fontFamily: 'JetBrains Mono, monospace',
            }}
            formatter={(value: number) => [value.toFixed(4), 'Amplitude']}
            labelFormatter={(label: number) => `t = ${label.toFixed(3)} µs`}
          />
          <Line
            type="linear"
            dataKey="amplitude"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
