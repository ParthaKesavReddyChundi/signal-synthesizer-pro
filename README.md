# Signal Synthesizer Pro

A professional-grade, browser-based **Radar and Signal Waveform Generator** with real-time visualization, physics-based simulation, and signal analysis tools. Built with React, TypeScript, and modern web technologies.

![Version](https://img.shields.io/badge/version-1.0-blue) ![License](https://img.shields.io/badge/license-MIT-green) ![React](https://img.shields.io/badge/React-18-61DAFB?logo=react) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)

---

## 📌 Overview

**Signal Synthesizer Pro** is a specialized workbench designed for radar engineers, signal processing professionals, and researchers. It provides an intuitive dark-themed interface with real-time waveform visualization, echo simulation, and comprehensive signal generation capabilities.

### Key Highlights:
- ✅ **Real-time Waveform Rendering** — Instant visualization with Recharts
- ✅ **Physics-Based Radar Simulation** — Doppler effects, RCS attenuation, time delays
- ✅ **6 Waveform Types** — CW, Pulsed RF, LFM, Pulsed LFM, Coded RF, Pulse Train
- ✅ **Dual Tools** — Radar Echo Generator and X-Band Signal Generator
- ✅ **CSV Export** — Download waveform data for external analysis
- ✅ **Professional UI** — Dark instrument-panel theme with glowing metrics
- ✅ **Fully Responsive** — Works on desktop and tablets

---

## 🚀 Features

### Tool 1: Radar & Echo Waveform Generator

Simulate transmitted radar waveforms and their realistic echoes with physics-based computation.

#### Controls:
| Control | Range | Description |
|---------|-------|-------------|
| **Waveform Type** | 6 types | CW, Pulsed RF, LFM, Pulsed LFM, Poly-Phase Coded RF, Pulse Train |
| **Frequency** | 8–18 GHz | Radar carrier frequency |
| **RCS (Radar Cross Section)** | -30 to +30 dBsm | Target reflectivity |
| **Range** | 200–150,000 m | Target distance |
| **PRI (Pulse Repetition Interval)** | 0.5 µs – 1 ms | Pulse timing |
| **Doppler Shift** | Any value (Hz) | Manual Doppler frequency input |

#### Visualizations:
- **Transmitted Waveform** — Real-time time-domain plot of the generated radar signal
- **Echo Waveform** — Time-delayed, Doppler-shifted, RCS-attenuated echo response

#### Status Metrics (Real-Time):
- **PRF** (Pulse Repetition Frequency) — in Hz
- **Duty Cycle** — Percentage
- **Unambiguous Range** — in km
- **Doppler Velocity** — in m/s

#### Data Export:
- Download waveform data as **CSV** for analysis in MATLAB, Python, or other tools

---

### Tool 2: X-Band Signal Generator

Generate and visualize arbitrary signal waveforms with full configurability.

#### Controls:
| Control | Range | Description |
|---------|-------|-------------|
| **Waveform Type** | 6 types | Same waveform types as Tool 1 |
| **Frequency Mode** | 2 modes | Primary (4–12 GHz) or Secondary (50 MHz–12 GHz) |
| **Bandwidth** | 0.05–500 MHz | Signal bandwidth |
| **Modulation Source** | Toggle | Internal or External mode |
| **PRI (Pulse Repetition Interval)** | 0.5 µs – 1 ms | Pulse timing |

#### Visualizations:
- **Time-Domain Waveform** — Real-time signal waveform plot with adjustable scaling

#### Status Metrics (Real-Time):
- **Pulse Width** — in microseconds (µs)
- **Duty Cycle** — Percentage
- **Time-Bandwidth (BT) Product** — Signal-to-noise performance indicator

#### Data Export:
- Download waveform data as **CSV** for further analysis

---

## 🔬 Supported Waveform Types

| Waveform | Description | Use Case |
|----------|-------------|----------|
| **CW (Continuous Wave)** | Constant-frequency sinusoidal signal | Doppler radar systems |
| **Pulsed RF** | Gated sinusoidal pulses with configurable repetition | Pulse radar, MTI systems |
| **LFM (Linear FM Chirp)** | Linear frequency modulation sweep | Radar, ultrasound imaging |
| **Pulsed LFM** | Chirp signal gated into discrete pulses | Pulse compression radar |
| **Poly-Phase Coded RF** | Frank-coded phase-modulated waveform | Coded pulse radar |
| **Pulse Train** | Multiple discrete RF pulses at fixed intervals | Surveillance radar |

---

## 🛠️ Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Framework** | React + TypeScript | 18 + 5 |
| **Build Tool** | Vite | 5 |
| **Styling** | Tailwind CSS + Custom Theme | 3 |
| **Visualization** | Recharts | 2 |
| **UI Components** | Radix UI (shadcn) | Latest |
| **Routing** | React Router | 6 |
| **Forms** | React Hook Form + Zod | Latest |
| **Icons** | Lucide React | Latest |
| **Testing** | Vitest + Playwright | Latest |

---

## 📦 Getting Started

### Prerequisites

Before you begin, ensure you have installed:
- **Node.js** ≥ 18.x (or **bun** ≥ 1.0)
- **npm**, **yarn**, **pnpm**, or **bun** package manager
- **Git** (optional, for cloning)
- A modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. **Clone the repository** (if you have it as a repo):
```bash
git clone <your-repo-url>
cd signal-synthesizer-pro
```

2. **Or extract the project folder**:
```bash
cd signal-synthesizer-pro-main
```

3. **Install dependencies**:

Using **npm**:
```bash
npm install
```

Using **bun** (recommended for speed):
```bash
bun install
```

Using **yarn**:
```bash
yarn install
```

### Run Development Server

Start the development server with hot-reload:

```bash
npm run dev
```

Output:
```
  ➜  Local:   http://localhost:8080/
  ➜  press h to show help
```

Open **http://localhost:8080** in your web browser. The app will auto-reload when you make changes.

### Build for Production

Create an optimized production build:

```bash
npm run build
```

This generates a `dist/` folder with minified, tree-shaken code optimized for performance.

### Preview Production Build

Test your production build locally:

```bash
npm run preview
```

The preview will be available at **http://localhost:4173**

### Run Tests

Execute the test suite:

```bash
npm run test
```

Run tests in watch mode (auto-rerun on file changes):

```bash
npm run test:watch
```

### Lint Code

Check for code style issues:

```bash
npm lint
```

---

## 📁 Project Structure

```
signal-synthesizer-pro/
├── src/
│   ├── components/
│   │   ├── RadarEchoTool.tsx           ← Tool 1: Radar & Echo UI + logic
│   │   ├── XBandSignalGenerator.tsx    ← Tool 2: Signal Generator UI + logic
│   │   ├── SignalGeneratorTool.tsx     ← Legacy signal generator
│   │   ├── WaveformPlot.tsx            ← Recharts visualization component
│   │   ├── NavLink.tsx                 ← Navigation link component
│   │   ├── xband/                      ← X-Band specific components
│   │   │   ├── ParamSlider.tsx
│   │   │   ├── DisplayParam.tsx
│   │   │   ├── StatusLED.tsx
│   │   │   ├── MetricsPanel.tsx
│   │   │   └── CollapsibleSection.tsx
│   │   └── ui/                         ← Shadcn/Radix UI primitives
│   │       ├── button.tsx
│   │       ├── slider.tsx
│   │       ├── select.tsx
│   │       ├── tabs.tsx
│   │       └── ... (40+ reusable components)
│   │
│   ├── lib/
│   │   ├── waveform-generator.ts       ← Pure math for all 6 waveform types
│   │   ├── radar-utils.ts              ← Radar physics (Doppler, RCS, delay)
│   │   └── utils.ts                    ← Utility functions
│   │
│   ├── hooks/
│   │   ├── use-mobile.tsx              ← Mobile responsiveness hook
│   │   └── use-toast.ts                ← Toast notification hook
│   │
│   ├── pages/
│   │   ├── Index.tsx                   ← Main app with tabbed tools
│   │   └── NotFound.tsx                ← 404 error page
│   │
│   ├── test/
│   │   ├── example.test.ts             ← Vitest examples
│   │   └── setup.ts                    ← Test configuration
│   │
│   ├── App.tsx                         ← Root router + providers
│   ├── main.tsx                        ← React entry point
│   ├── index.css                       ← Global styles + design tokens
│   └── vite-env.d.ts                   ← Vite type definitions
│
├── public/                             ← Static assets
│   ├── favicon.ico
│   ├── robots.txt
│   └── placeholder.svg
│
├── index.html                          ← Main HTML file
├── package.json                        ← Dependencies & scripts
├── vite.config.ts                      ← Vite build configuration
├── tailwind.config.ts                  ← Tailwind theme & utilities
├── tsconfig.json                       ← TypeScript configuration
├── eslint.config.js                    ← Code quality rules
├── postcss.config.js                   ← CSS processing
├── playwright.config.ts                ← E2E testing config
├── vitest.config.ts                    ← Unit testing config
└── README.md                           ← This file
```

---

## 🎨 Design & Theme

The application features a **professional dark instrument-panel theme** optimized for signal analysis:

### Visual Characteristics:
- **Color Scheme**: Dark background with cyan/teal accents
- **Typography**: Monospace fonts for numeric readouts, clean sans-serif for labels
- **Effects**: Glowing text on key metrics, smooth animations
- **Layout**: Responsive grid with scrollable control panels and waveform viewport
- **Accessibility**: High contrast, keyboard navigation support

### Customization:
Edit `src/index.css` to modify:
- Primary color (cyan/teal)
- Background and text colors
- Spacing and typography
- Glowing animation effects

---

## 💡 How to Use

### For Radar Engineers:

1. **Open the Radar & Echo Tool** — Select the `Radar & Echo` tab
2. **Configure Radar Parameters**:
   - Set frequency (8–18 GHz)
   - Choose waveform type (Pulsed RF, LFM, etc.)
   - Adjust PRI and target parameters (RCS, range, Doppler)
3. **Analyze Waveforms**:
   - View transmitted signal in top plot
   - View echo response in bottom plot
   - Check real-time metrics (PRF, duty cycle, unambiguous range)
4. **Export for Analysis**:
   - Click "Download CSV" to save waveform data
   - Import into MATLAB, Python, or signal processing software

### For Signal Processing:

1. **Open the X-Band Signal Generator** — Select the `X-Band Signal Generator` tab
2. **Configure Signal Parameters**:
   - Choose waveform type
   - Select frequency mode (Primary or Secondary)
   - Set bandwidth and modulation source
3. **Visualize and Export**:
   - Real-time plot updates as you adjust parameters
   - Monitor pulse width, duty cycle, and BT product
   - Download CSV for offline analysis

---

## 🔧 Development

### Adding a New Waveform Type

Edit `src/lib/waveform-generator.ts`:

1. Add to `WAVEFORM_TYPES` array
2. Create a `generateMyWaveform()` function
3. Add case in `generateWaveform()` switch statement

Example:
```typescript
function generateMyWaveform(
  duration: number,
  sampleRate: number,
  ...params
): WaveformData {
  // Your signal math here
  return { time, signal };
}
```

### Modifying Radar Physics

Edit `src/lib/radar-utils.ts` to adjust:
- Doppler shift calculations
- RCS attenuation models
- Time delay computation
- Echo signal processing

### Styling Components

- **Global styles**: `src/index.css`
- **Tailwind config**: `tailwind.config.ts`
- **Component styles**: Inline with Tailwind classes or CSS modules

---

## 🧪 Testing

### Run Unit Tests:
```bash
npm run test
```

### Run E2E Tests with Playwright:
```bash
npx playwright test
```

### View Test Coverage:
```bash
npm run test -- --coverage
```

---

## 📊 Performance Considerations

- **Max Samples**: Limited to 8,000 samples per waveform to maintain 60 FPS
- **Responsive**: Adapts to screen size with collapsible panels
- **Optimization**: Uses useMemo and useCallback for computation caching
- **SVG Rendering**: Recharts uses optimized SVG rendering

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| **Port 8080 already in use** | Change port: `npm run dev -- --port 3000` |
| **Module not found errors** | Clear cache: `npm cache clean --force && npm install` |
| **Slow waveform rendering** | Reduce PRI or increase sample interval |
| **Build fails** | Check Node.js version (must be ≥ 18) |
| **Styles not loading** | Run `npm install && npm run dev` from scratch |

---

## 📄 License

This project is licensed under the **MIT License** — see the LICENSE file for details.

You are free to use, modify, and distribute this software for personal and commercial projects.

---

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📚 Useful Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Recharts Documentation](https://recharts.org)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Radar Signal Processing](https://en.wikipedia.org/wiki/Radar)
- [LFM Chirp Signals](https://en.wikipedia.org/wiki/Chirp)

---

## 📧 Support

For issues, questions, or suggestions:
- Open an **Issue** in the repository
- Check existing issues for similar problems
- Provide clear description and steps to reproduce

---

**Happy signal synthesizing! 📡**
