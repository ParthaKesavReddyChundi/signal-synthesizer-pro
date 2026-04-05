import React from 'react';

interface DisplayParamProps {
  label: string;
  value: string;
}

export default function DisplayParam({ label, value }: DisplayParamProps) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-xs font-mono text-foreground">{value}</span>
    </div>
  );
}
