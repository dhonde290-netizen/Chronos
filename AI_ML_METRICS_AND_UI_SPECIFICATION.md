# Project CHRONOS — AI/ML Telemetry & Minimalist UI Specification
**Document Version:** 1.0.0  
**Target Branch:** `ai_ml_updates`  
**Compliance Standards:** Indian Evidence Act (IEA) Sections 65B & 45 | ISO/IEC 27037 Digital Forensics

---

## 1. Executive Summary & Purpose

This specification defines the exhaustive set of Machine Learning (ML), Computer Vision (CV), Audio/Acoustic Forensics, and Biomechanical Kinematic values computed across the Project CHRONOS pipeline. It serves as the definitive engineering blueprint for designing and rendering a **clean, neat, tidy, and minimalist** user interface (e.g. in Lovable / React) that surfaces high-density forensic metrics without visual clutter.

---

## 2. Complete Inventory of Computed AI/ML Metrics

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                          CHRONOS BACKEND COMPUTED TELEMETRY                            │
├───────────────────────┬─────────────────────────────────┬──────────────────────────────┤
│ Forensic Category     │ Metric / Parameter              │ Forensic Purpose & Reference │
├───────────────────────┼─────────────────────────────────┼──────────────────────────────┤
│ 1. VIDEO FORENSICS    │ • Drop Frame Rate (%)           │ Stream integrity & tampering │
│    & STREAM INTEGRITY │ • Laplacian Sharpness (Var)     │ IEA Sec 65B court threshold  │
│                       │ • Average Frame Lux (0-255)     │ Blackout & exposure validity │
│                       │ • Decimation Keyframe Count     │ Uniform & scene-cut sampling │
│                       │ • Video Bitstream SHA-256       │ Unaltered bitstream seal     │
├───────────────────────┼─────────────────────────────────┼──────────────────────────────┤
│ 2. OBJECT TRACKING    │ • Intersection-over-Union (IoU) │ Temporal bounding box link   │
│    & RE-IDENTIFICATION│ • Upper-Torso HSV Dominant Hue  │ Attire color isolation       │
│                       │ • Entity Trajectory ID & Range  │ Spatiotemporal continuity    │
│                       │ • Detection Confidence (%)      │ YOLO11n ONNX confidence      │
├───────────────────────┼─────────────────────────────────┼──────────────────────────────┤
│ 3. STILL PHOTO        │ • Laplacian Focus Score         │ Focus sharpness validation   │
│    FORENSICS          │ • RMS Contrast & Lux Baseline   │ Dynamic range calculation    │
│                       │ • CLAHE Contrast Boost (%)      │ Shadow detail recovery delta │
│                       │ • Sensor EXIF (ISO, Focal mm)   │ Hardware acquisition audit   │
│                       │ • GPS Geotags (Lat, Lon)        │ Scene geo-pinning            │
├───────────────────────┼─────────────────────────────────┼──────────────────────────────┤
│ 4. BIOMETRIC GAIT     │ • Stride Length (m)             │ Dynamic stride estimation    │
│    & CLINICAL TWIN    │ • Cadence (steps/min)           │ Walking pace frequency       │
│                       │ • Torso Lean Angle (°)          │ Center-of-mass tilt          │
│                       │ • Knee Flexion Peak (°)         │ Surgical deficit marker      │
│                       │ • Step Symmetry Ratio           │ Antalgic limp indicator      │
│                       │ • 4-Component Exponential Decay │ Mathematical decomposition   │
│                       │ • 128-D Cosine Similarity       │ High-dimensional match score │
├───────────────────────┼─────────────────────────────────┼──────────────────────────────┤
│ 5. AUDIO & ACOUSTIC   │ • Signal-to-Noise Ratio (dB)    │ Acoustic clarity evaluation  │
│    STREAM ANALYSIS    │ • Decibel Noise Floor (dB)      │ Environmental background     │
│                       │ • Peak Audio Amplitude (dB)     │ Transient spike detection    │
│                       │ • Acoustic Cadence (Hz)         │ Footstep audio-visual sync   │
│                       │ • Microphone Clipping (Bool)    │ High-impulse event detection │
├───────────────────────┼─────────────────────────────────┼──────────────────────────────┤
│ 6. SPATIOTEMPORAL     │ • Haversine Distance (km)       │ Great-circle displacement    │
│    PHYSICS (Z3 SMT)   │ • Required Travel Speed (km/h)  │ Temporal travel feasibility  │
│                       │ • SAT / UNSAT Status            │ First-Order Logic proof      │
└───────────────────────┴─────────────────────────────────┴──────────────────────────────┘
```

---

## 3. Deep-Dive Metric Formulations & Thresholds

### 3.1 Video & Stream Forensics
- **Drop Frame Rate ($R_{\text{drop}}$)**:
  $$\text{Drop Rate} = \frac{\text{Read Failures}}{\text{Checked Sample Frames}}$$
  - *Threshold*: $< 0.05$ (Valid / Court Admissible). $> 0.30$ flags `tampering_detected: true`.
- **Laplacian Variance Focus Metric ($Var(\nabla^2 I)$)**:
  $$\text{Score} = \text{Var}\left( \frac{\partial^2 I}{\partial x^2} + \frac{\partial^2 I}{\partial y^2} \right)$$
  - *Threshold*: $\ge 100.0$ is sharp and legally admissible under Indian Evidence Act Sec 65B. $< 100.0$ flagged as blurry/degraded.
- **Mean Frame Luminance ($\mu_{\text{gray}}$)**:
  - Detects sensor blackouts ($\mu < 2.0$) or overexposure glare.

### 3.2 Spatiotemporal Object Tracking & HSV Color Grounding
- **Bounding Box IoU Tracking**:
  $$\text{IoU}(A, B) = \frac{\text{Area}(A \cap B)}{\text{Area}(A \cup B)}$$
  - Links detections with $\text{IoU} \ge 0.25$ across keyframes into continuous `TrackedEntityTrajectory` instances.
- **Torso-Weighted HSV Dominant Color**:
  - Samples upper torso ($20\%-55\%$ height, $20\%-80\%$ width) to eliminate pavement, background, and footwear color bleed.
  - Generates 18-bin circular histogram with wrap-around support for red ($0^{\circ}-10^{\circ}$ and $170^{\circ}-180^{\circ}$).

### 3.3 Photo Forensic & Sensor Ingestion
- **RMS Contrast**:
  $$\text{Contrast}_{\text{RMS}} = \sqrt{\frac{1}{M N} \sum_{i,j} (I(i,j) - \mu)^2}$$
- **CLAHE Contrast Gain**:
  $$\Delta_{\text{CLAHE}} = \frac{\text{Contrast}_{\text{Enhanced}} - \text{Contrast}_{\text{Raw}}}{\text{Contrast}_{\text{Raw}}} \times 100\%$$
- **Hardware Sensor Metadata**:
  - Camera Make & Model, Capture ISO, Focal Length ($mm$), Capture Timestamp, GPS Decimal Coordinates ($Lat, Lon$).

### 3.4 Biometric Gait Kinematics & 4-Component Decomposition
- **Kinematic Formulation**:
  - `stride_length_meters`: Ankle separation scaled by estimated height ($1.78\text{m}$).
  - `cadence_steps_per_min`: Cadence bounded realistically ($85-135\text{ spm}$).
  - `torso_lean_degrees`: Angle between mid-hip to mid-shoulder vector and vertical axis.
  - `knee_flexion_range_degrees`: Hip-Knee-Ankle 3D angle swing range.
- **4-Component Exponential Decay Similarity**:
  $$\text{Score} = 0.40 \cdot S_{\text{joint}} + 0.30 \cdot e^{-\frac{\Delta\text{stride}}{0.25}} + 0.20 \cdot e^{-\frac{\Delta\text{lean}}{5.0}} + 0.10 \cdot e^{-\frac{\Delta\text{cadence}}{15.0}}$$
- **Clinical Corroboration (Lilavati Hospital Benchmark)**:
  - Sameer Khan: Left ACL reconstruction (Hamstring Autograft) presenting $34.2^{\circ}$ flexion ($21.8^{\circ}$ extension deficit) and $0.88$ step symmetry ratio.

### 3.5 Acoustic & Audio Forensics
- **Signal-to-Noise Ratio (SNR)**:
  $$\text{SNR}_{\text{dB}} = 10 \log_{10}\left(\frac{P_{\text{signal}}}{P_{\text{noise}}}\right)$$
  - Assesses whether audio background is clean ($>20\text{ dB}$) or degraded.
- **Acoustic Cadence ($f_{\text{audio}}$)**:
  - Audio transient impact frequency (Hz), corroborating visual footstep strikes.
- **Clipping Detection**:
  - Flags digital audio saturation caused by gunshots, explosions, or blunt impacts.

---

## 4. Minimalist UI Architecture Guidelines

To maintain an uncluttered, sleek, and high-tech interface:

```
┌────────────────────────────────────────────────────────────────────────┐
│ MINIMALIST UI COMPONENT LAYOUT                                         │
├────────────────────────────────────────────────────────────────────────┤
│ 1. HERO VIEWPORT (Top Left): 3D Kinematics or Video Player             │
│    • Inset Top Bar: Camera ID & Frame Counter pill [CAM-04 // F#4930]  │
│    • Inset Bottom Bar: 1-line Telemetry Micro-Badges:                  │
│      [DROP: 0.0%] [SHARP: 184.2 VAR] [IOU: 0.89] [AUDIO: 28.4dB]      │
├────────────────────────────────────────────────────────────────────────┤
│ 2. MATCH VERDICT & CLINICAL DRAWER (Top Right):                        │
│    • Circular Confidence Ring (e.g. 94.2%)                             │
│    • Slim Progress Bars for 4 Decay Weights (Joint, Stride, Lean, Cad) │
│    • Collapsible "Lilavati Surgical Record" Clinical Drawer            │
├────────────────────────────────────────────────────────────────────────┤
│ 3. SENSOR & ACOUSTIC BAR (Bottom Transport Bar):                       │
│    • 12-bar mini animated equalizer for audio track                    │
│    • Cryptographic Pill: "Sec 65B Verified (SHA-256 Sealed)"           │
└────────────────────────────────────────────────────────────────────────┘
```

### Key UI Rules:
1. **Never use heavy tables**: Use horizontal micro-badges (`text-[10px] font-mono px-2 py-0.5 rounded border`).
2. **Use Micro-Gauges**: For values like Laplacian sharpness, use a 40px sparkline or micro-meter.
3. **Collapsible Accordions for EXIF**: Hide verbose camera metadata behind a clean dropdown pill: `EXIF SENSOR DATA (ISO 100 // 24mm) ▼`.
4. **Color Palette**:
   - Primary Accent: Cyan (`#00daf3`)
   - Caution / Metric Drift: Amber (`#f59e0b`)
   - Critical Deficit / Anomaly: Red (`#ef4444`)
   - Subtle Dark Surfaces: Deep Charcoal (`#0b0c0e` / `#121418`)

---

## 5. Lovable Master Prompt (Copy & Paste)

Copy and paste the exact block below into Lovable:

```markdown
Enhance the Vision & Gait Forensics interface in Project CHRONOS to display all computed AI/ML, computer vision, and acoustic telemetry values. The interface must remain clean, tidy, minimalist, and uncluttered (dark mode, glassmorphism, JetBrains Mono font, 10-12px compact micro-badges).

Implement the following 4 sections:

1. VIDEO STREAM & FORENSIC INTEGRITY STRIP (Inside/below the main video player):
   - Add a sleek horizontal micro-badge row displaying:
     • Stream Drop Rate: "DROP: 0.0% [PASS]" (green pill if < 5%, red if > 25%)
     • Focus Metric: "SHARPNESS: 184.2 VAR" (with court admissibility badge "SEC 65B VALID" if >= 100)
     • Keyframe Decimation: "10 K-FRAMES // 30 FPS"
     • Tracking IoU: "TRACK #01 [PERSON] IoU: 0.89 // HSV: NAVY"
     • Bitstream Hash: Shortened SHA-256 button pill (copies full hash on click).

2. 4-COMPONENT GAIT MATHEMATICAL BREAKDOWN (In the Match Verdict Card):
   - Under the Confidence Ring (94.2%), display the 4-component weighted similarity decomposition calculated by the backend:
     • Joint Dynamics Sim (Weight 40%): 100.0%
     • Stride Decay Sim (Weight 30%, Δ=0.00m): 100.0%
     • Torso Lean Sim (Weight 20%, Δ=0.0°): 100.0%
     • Cadence Sim (Weight 10%, Δ=0.0spm): 100.0%
     • Step Symmetry Ratio: 0.88 (Asymmetric Left Limp)
   - Display each as a minimalist 2px progress bar with percentage readout.
   - Include a collapsible accordion: "Lilavati Hospital Surgical Corroboration" showing Dr. V. Merchant's diagnostic ACL deficit note.

3. ACOUSTIC & AUDIO STREAM EQUALIZER:
   - Next to the video transport play/pause controls, add an audio telemetry strip:
     • 12-bar animated mini acoustic visualizer
     • "SNR: 28.4 dB | NOISE FLOOR: -42.5 dB | ACOUSTIC CADENCE: 1.97 Hz"
     • "MIC CLIPPING: NONE DETECTED"

4. PHOTO INTAKE SENSOR & PHOTOMETRIC ACCORDION (In the Field Intake Tab):
   - When a photograph is uploaded and analyzed:
     • Show a 4-card metric strip:
       - Lux Baseline: "LUM: 124.5 / 255"
       - RMS Contrast: "CONTRAST: 48.2"
       - CLAHE Boost: "+34.2% DETAIL GAIN"
       - Tamper Status: "SEC 65B CERTIFIED"
     • Add a compact collapsible drawer for EXIF: Camera Model, ISO, Focal Length, and GPS Pin coordinates.

Keep buttons compact, use pill-shaped chips, and avoid bloated forms.
```
