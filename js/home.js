/**
 * Home View Logic & Interactive Visualizers
 */

const HomeView = {
  depthSlider: null,
  depthValueEl: null,
  pWaveCanvas: null,
  raypathCanvas: null,
  animationFrames: {},

  init() {
    this.depthSlider = document.getElementById('homeDepthSlider');
    this.depthValueEl = document.getElementById('homeDepthValue');

    if (this.depthSlider && this.depthValueEl) {
      this.depthSlider.addEventListener('input', (e) => {
        this.depthValueEl.textContent = `${e.target.value} km`;
      });
    }

    this.initPWaveVisualizer();
    this.initRaypathMiniVisualizer();

    // CTA button navigation
    const ctaBtn = document.getElementById('btnEnterCommandCenter');
    if (ctaBtn) {
      ctaBtn.addEventListener('click', () => {
        App.navigateTo('workbench');
      });
    }
  },

  initPWaveVisualizer() {
    const container = document.getElementById('homeWaveVisualizer');
    if (!container) return;

    let canvas = container.querySelector('canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = container.clientWidth || 240;
      canvas.height = container.clientHeight || 120;
      container.appendChild(canvas);
    }
    const ctx = canvas.getContext('2d');
    let t = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;

      // Draw 3 horizontal particle lines for P & S waves
      const lanes = [
        { y: h * 0.25, label: 'P-Wave (Compressional)', color: '#00f0ff' },
        { y: h * 0.55, label: 'S-Wave (Shear)', color: '#ffbe0b' },
        { y: h * 0.85, label: 'Surface Rayleigh', color: '#ff5252' }
      ];

      lanes.forEach((lane, idx) => {
        ctx.strokeStyle = '#15263d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(10, lane.y);
        ctx.lineTo(w - 10, lane.y);
        ctx.stroke();

        const numDots = 24;
        for (let i = 0; i < numDots; i++) {
          const baseX = 15 + (i / (numDots - 1)) * (w - 30);
          let dotX = baseX;
          let dotY = lane.y;

          if (idx === 0) {
            // Compressional wave (longitudinal)
            dotX += Math.sin(t * 3 - i * 0.5) * 6;
          } else if (idx === 1) {
            // Shear wave (transverse)
            dotY += Math.sin(t * 3 - i * 0.5) * 8;
          } else {
            // Rayleigh elliptical
            dotX += Math.cos(t * 2.5 - i * 0.4) * 4;
            dotY += Math.sin(t * 2.5 - i * 0.4) * 6;
          }

          ctx.fillStyle = lane.color;
          ctx.beginPath();
          ctx.arc(dotX, dotY, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      t += 0.04;
      this.animationFrames['pwave'] = requestAnimationFrame(render);
    };

    render();
  },

  initRaypathMiniVisualizer() {
    const container = document.getElementById('homeRaypathMini');
    if (!container) return;

    let canvas = container.querySelector('canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = container.clientWidth || 240;
      canvas.height = container.clientHeight || 120;
      container.appendChild(canvas);
    }
    const ctx = canvas.getContext('2d');
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;

      // Draw planetary boundary arcs
      const cx = w / 2;
      const cy = h + 20;
      const rCrust = h * 0.95;
      const rCMB = h * 0.55;

      // Crust arc
      ctx.strokeStyle = '#203957';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, rCrust, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();

      // CMB arc (dashed)
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#ffbe0b44';
      ctx.beginPath();
      ctx.arc(cx, cy, rCMB, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
      ctx.setLineDash([]);

      // Epicenter
      const eqAngle = Math.PI * 1.25;
      const eqX = cx + Math.cos(eqAngle) * rCrust;
      const eqY = cy + Math.sin(eqAngle) * rCrust;

      ctx.fillStyle = '#ff5252';
      ctx.beginPath();
      ctx.arc(eqX, eqY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = '#ff5252';
      ctx.shadowBlur = 8;

      // Raypath arcs from epicenter across the mantle
      for (let j = 0; j < 5; j++) {
        const destAngle = Math.PI * (1.35 + j * 0.1);
        const destX = cx + Math.cos(destAngle) * rCrust;
        const destY = cy + Math.sin(destAngle) * rCrust;

        const midR = rCrust * (0.85 - j * 0.08);
        const midAngle = (eqAngle + destAngle) / 2;
        const cpX = cx + Math.cos(midAngle) * midR;
        const cpY = cy + Math.sin(midAngle) * midR;

        ctx.strokeStyle = j % 2 === 0 ? '#00f0ff' : '#00bcd4';
        ctx.lineWidth = 1.5;
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.moveTo(eqX, eqY);
        ctx.quadraticCurveTo(cpX, cpY, destX, destY);
        ctx.stroke();

        // Traveling wavefront pulse
        const prog = (phase + j * 0.2) % 1;
        const t2 = prog;
        const pulseX = (1 - t2) * (1 - t2) * eqX + 2 * (1 - t2) * t2 * cpX + t2 * t2 * destX;
        const pulseY = (1 - t2) * (1 - t2) * eqY + 2 * (1 - t2) * t2 * cpY + t2 * t2 * destY;

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pulseX, pulseY, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      phase += 0.015;
      this.animationFrames['raypath'] = requestAnimationFrame(render);
    };

    render();
  },

  destroy() {
    Object.values(this.animationFrames).forEach(id => cancelAnimationFrame(id));
    this.animationFrames = {};
  }
};
