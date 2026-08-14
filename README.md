# 🌐 Seismic Wave Tomography (Seismic Ops)

> Real-Time Seismic Velocity Tomography, Mantle Convection Modeling & Structural Geophysics Lab.

Built with pure Vanilla HTML5, modern CSS3, and modular ES6 JavaScript.

---

## ⚡ Features Overview

1. **Home / Landing View**: Full-width landing experience with Depth of Investigation slider ($0\text{--}6,371\text{ km}$), P/S wave particle animations, 3D mantle convection sphere, and real-time raypath tracing.
2. **Workbench View**: Interactive Lau Basin tomography cross-section with heat/plume nodes, vertical depth slider, regional breakdown panel, and AK135 velocity profile comparison.
3. **Global Seismic Event Catalog**: Real-time event database with focal mechanism beachball diagrams (thrust, normal, strike-slip) and live magnitude/depth filters.
4. **Layers / Structural Analysis Lab**: Mineral phase decomposition (660km & 410km discontinuities), acoustic impedance table, and concentric Earth shell geometry visualizer.
5. **Analytics / Inversion Station**: Waveform ingestion (.sac, .mseed), PREM spherical harmonic inversion solver ($L_{max}$, $\eta$ damping), equatorial mantle slice, and anomaly histogram.
6. **Learn / Wave Propagation Lab**: Snell's Law Calculator (real-time $\theta_2$ & total internal reflection), raypath refraction simulator, and Richard Oldham 1906 Core Discovery tutorial.

---

## 🚀 How to Deploy on Vercel

### Option A: Via GitHub (Recommended)
1. Push this project to your GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Seismic Wave Tomography Frontend"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/seismic-wave-tomography.git
   git push -u origin main
   ```
2. Go to **[vercel.com](https://vercel.com)** and click **"Add New..." > "Project"**.
3. Import your GitHub repository.
4. Framework Preset: Choose **"Other"** (or leave as Default).
5. Root Directory: `./` (leave default).
6. Click **"Deploy"** — Your site will be live worldwide in seconds!

---

### Option B: Via Vercel CLI
If you have Vercel CLI installed:
```bash
# Login to Vercel
npx vercel login

# Deploy directly from terminal
npx vercel --prod
```

---

## 💻 Local Development

Run locally using Python:
```bash
python3 -m http.server 3000
```
Or open [http://localhost:3000](http://localhost:3000) in your browser.
