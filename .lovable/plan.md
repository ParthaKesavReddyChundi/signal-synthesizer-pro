

## Python Radar & Signal Waveform Generator

### Overview
Generate a complete, modular PyQt5 desktop application with two tabbed tools: a Radar & Echo Waveform Generator and a Signal Waveform Generator, using Matplotlib for embedded plots and NumPy/SciPy for signal math.

### File Structure
- `main.py` — Entry point
- `ui/main_window.py` — Main window with tab bar, dark theme
- `ui/tool1_widget.py` — Radar & Echo panel (controls + dual plots)
- `ui/tool2_widget.py` — Signal Generator panel (controls + plot)
- `core/waveform_generator.py` — Pure signal math (CW, Pulsed RF, LFM, Pulsed LFM, Poly-Phase, Pulse Train)
- `core/radar_utils.py` — Delay, Doppler, RCS computations
- `utils/export.py` — PNG/CSV export utilities
- `requirements.txt` — Pinned dependencies

### Tool 1 — Radar & Echo Waveform Generator
- Left panel: Waveform type dropdown, frequency mode toggle, frequency slider (8–18 GHz), RCS slider (-30 to +30 dBsm), range slider (200–150,000 m), PRI slider, Doppler input
- Right panel: Two Matplotlib plots (transmitted + echo waveform)
- Status bar: PRF, duty cycle, unambiguous range, Doppler velocity
- Export button for PNG + CSV

### Tool 2 — Signal Waveform Generator
- Left panel: Waveform type dropdown, frequency mode toggle, primary/secondary frequency sliders, bandwidth slider, modulation source toggle, PRI slider
- Right panel: Time-domain plot + optional frequency domain
- Status bar: Pulse width, duty cycle, time-bandwidth product
- Export button for PNG + CSV/NumPy

### Key Implementation Details
- Dark professional theme via custom QSS stylesheet
- All 6 waveform types with proper signal math (scipy.signal.chirp for LFM, Frank/P4 codes for poly-phase)
- Echo = transmitted × RCS_factor, time-shifted, Doppler-shifted
- 200ms debounced real-time updates on parameter changes
- Input validation with warnings for impossible combinations
- Matplotlib NavigationToolbar2QT embedded for zoom/pan/save

