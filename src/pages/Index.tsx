import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Radio, Waves } from 'lucide-react';
import RadarEchoTool from '@/components/RadarEchoTool';
import XBandSignalGenerator from '@/components/XBandSignalGenerator';

const Index = () => {
  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Header */}
      <header className="instrument-panel px-6 py-3 flex items-center gap-3 border-b border-border shrink-0">
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <h1 className="text-base font-bold text-foreground tracking-wide">
          Radar & Signal <span className="text-primary glow-text">Waveform Generator</span>
        </h1>
        <div className="ml-auto text-xs text-muted-foreground font-mono">v1.0</div>
      </header>

      {/* Main Content */}
      <Tabs defaultValue="radar" className="flex-1 flex flex-col min-h-0">
        <TabsList className="mx-4 mt-3 mb-0 bg-muted/50 self-start">
          <TabsTrigger value="radar" className="gap-2 data-[state=active]:bg-secondary data-[state=active]:text-primary font-bold">
            <Radio className="w-4 h-4" />
            Radar & Echo
          </TabsTrigger>
          <TabsTrigger value="signal" className="gap-2 data-[state=active]:bg-secondary data-[state=active]:text-primary font-bold">
            <Waves className="w-4 h-4" />
            X-Band Signal Generator
          </TabsTrigger>
        </TabsList>

        <TabsContent value="radar" className="flex-1 px-4 pb-4 pt-3 min-h-0">
          <RadarEchoTool />
        </TabsContent>
        <TabsContent value="signal" className="flex-1 px-4 pb-4 pt-3 min-h-0">
          <XBandSignalGenerator />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Index;
