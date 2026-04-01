# Radar & Signal Waveform Generator

A professional-grade, browser-based radar and signal waveform simulation workbench built with React, TypeScript, and Recharts. Features real-time waveform visualization, radar echo simulation, and signal analysis tools in a dark, instrument-panel UI.

![Version](https://img.shields.io/badge/version-1.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 🚀 Features

### Tool 1 — Radar & Echo Waveform Generator

Simulate transmitted radar waveforms and their echoes with real-time physics-based computations.

**Controls:**
- **Waveform Type** — Select from 6 waveform types: CW, Pulsed RF, LFM, Pulsed LFM, Poly-Phase Coded RF, Pulse Train
- **Frequency** — Adjustable radar frequency (8–18 GHz)
- **RCS (Radar Cross Section)** — Target RCS slider (-30 to +30 dBsm)
- **Range** — Target range slider (200–150,000 m)
- **PRI (Pulse Repetition Interval)** — Adjustable PRI (0.5 µs – 1 ms)
- **Doppler Shift** — Manual Doppler frequency input (Hz)

**Visualizations:**
- **Transmitted Waveform** — Real-time time-domain plot of the generated radar waveform
- **Echo Waveform** — Time-delayed, Doppler-shifted, RCS-attenuated echo signal

**Status Bar Metrics:**
- PRF (Pulse Repetition Frequency)
- Duty Cycle (%)
- Unambiguous Range (km)
- Doppler Velocity (m/s)

**Export:** Download waveform data as CSV files.

---

### Tool 2 — Signal Waveform Generator

Generate and visualize arbitrary signal waveforms with configurable parameters.

**Controls:**
- **Waveform Type** — Same 6 waveform types as Tool 1
- **Frequency Mode** — Toggle between Primary (4–12 GHz) and Secondary (50 MHz–12 GHz) frequency ranges
- **Bandwidth** — Adjustable bandwidth (0.05–500 MHz)
- **Modulation Source** — Internal / External toggle
- **PRI** — Pulse Repetition Interval (0.5 µs – 1 ms)

**Visualizations:**
- **Time-Domain Waveform** — Real-time signal waveform plot

**Status Bar Metrics:**
- Pulse Width (µs)
- Duty Cycle (%)
- Time-Bandwidth (BT) Product

**Export:** Download waveform data as CSV files.

---

## 🔬 Supported Waveform Types

| Waveform | Description |
|---|---|
| **CW (Continuous Wave)** | Constant-frequency sinusoidal signal |
| **Pulsed RF** | Gated sinusoidal pulses with configurable PRI and pulse width |
| **LFM (Linear FM)** | Linear frequency modulated chirp signal |
| **Pulsed LFM** | Chirp signal gated into pulses |
| **Poly-Phase Coded RF** | Frank-coded phase-modulated waveform |
| **Pulse Train** | Multiple discrete RF pulses at fixed intervals |

---

## 🛠️ Tech Stack

- **React 18** + **TypeScript 5** — UI framework
- **Vite 5** — Build tool and dev server
- **Tailwind CSS 3** — Styling with custom dark theme
- **Recharts** — Waveform plotting and visualization
- **Radix UI** — Accessible UI primitives (sliders, selects, tabs, etc.)
- **Lucide React** — Icons

---

## 📦 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm**, **bun**, or **pnpm**

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd <project-directory>

# Install dependencies
npm install
```

### Run Development Server

```bash
npm run dev
```

The app will start at **http://localhost:8080**. Open it in your browser.

### Build for Production

```bash
npm run build
```

The optimized output will be in the `dist/` folder. Serve it with any static file server:

```bash
npm run preview
```

### Run Tests

```bash
npm run test
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── RadarEchoTool.tsx       # Tool 1: Radar & Echo UI + logic
│   ├── SignalGeneratorTool.tsx  # Tool 2: Signal Generator UI + logic
│   ├── WaveformPlot.tsx        # Reusable Recharts waveform plot
│   ├── NavLink.tsx             # Navigation link component
│   └── ui/                    # Shadcn/Radix UI components
├── lib/
│   ├── waveform-generator.ts   # Pure signal math (all 6 waveform types)
│   └── radar-utils.ts          # Radar physics (delay, Doppler, RCS, echo)
├── pages/
│   ├── Index.tsx               # Main page with tabbed tool layout
│   └── NotFound.tsx            # 404 page
├── hooks/                     # Custom React hooks
├── index.css                  # Global styles + dark theme tokens
├── App.tsx                    # Root app with routing
└── main.tsx                   # Entry point
```

---

## 🎨 Design

The application uses a **dark instrument-panel theme** with:
- Custom CSS design tokens for consistent theming
- Cyan/teal accent colors for data visualization
- Monospace fonts for numeric readouts
- Glowing text effects for key metrics
- Responsive layout with scrollable control panels

---

## 📄 License

MIT
