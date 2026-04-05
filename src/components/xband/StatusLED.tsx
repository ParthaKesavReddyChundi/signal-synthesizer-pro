import React from 'react';

interface StatusLEDProps {
  label: string;
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}

export default function StatusLED({ label, active, activeLabel = 'Active', inactiveLabel = 'Inactive' }: StatusLEDProps) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="flex items-center gap-1.5">
        <div className={`w-2 h-2 rounded-full ${active ? 'bg-green-400 shadow-[0_0_6px_hsl(140,70%,50%)]' : 'bg-red-400/60'}`} />
        <span className={`text-xs font-mono ${active ? 'text-green-400' : 'text-red-400/80'}`}>
          {active ? activeLabel : inactiveLabel}
        </span>
      </div>
    </div>
  );
}
