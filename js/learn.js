/**
 * Learn View - Wave Propagation Lab, Snell's Law & Raypath Refraction Simulator
 */

const LearnView = {
  v1: 5.5,
  v2: 8.1,
  theta1Deg: 30,
  theta2Deg: 47.2,
  isTotalReflection: false,
  waveType: 'p', // 'p' or 's'
  isPlaying: true,
  animId: null,

  init() {
    this.initSnellCalculator();
    this.initRaypathCanvas();
    this.initTutorialModal();
  },

  initSnellCalculator() {
    const v1Slider = document.getElementById('snellV1Slider');
    const v1Val = document.getElementById('snellV1Val');
    const v2Slider = document.getElementById('snellV2Slider');
    const v2Val = document.getElementById('snellV2Val');
    const theta1Input = document.getElementById('snellTheta1Input');

    const updateCalc = () => {
      this.v1 = parseFloat(v1Slider.value);
      this.v2 = parseFloat(v2Slider.value);
      this.theta1Deg = parseFloat(theta1Input.value) || 0;

      v1Val.textContent = `${this.v1.toFixed(1)} km/s`;
      v2Val.textContent = `${this.v2.toFixed(1)} km/s`;

      // Snell's Law: sin(theta2) = (v2 / v1) * sin(theta1)
      const theta1Rad = (this.theta1Deg * Math.PI) / 180;
      const sinTheta2 = (this.v2 / this.v1) * Math.sin(theta1Rad);

      const resultValEl = document.getElementById('snellResultVal');
      if (sinTheta2 > 1.0) {
        this.isTotalReflection = true;
        this.theta2Deg = null;
        if (resultValEl) resultValEl.textContent = 'TOTAL REFLECTION';
      } else {
        this.isTotalReflection = false;
        const theta2Rad = Math.asin(sinTheta2);
        this.theta2Deg = (theta2Rad * 180) / Math.PI;
        if (resultValEl) resultValEl.textContent = `${this.theta2Deg.toFixed(1)}°`;
      }
    };

    if (v1Slider) v1Slider.addEventListener('input', updateCalc);
    if (v2Slider) v2Slider.addEventListener('input', updateCalc);
    if (theta1Input) theta1Input.addEventListener('input', updateCalc);

    updateCalc();
  },

  initRaypathCanvas() {
    const canvas = document.getElementById('raypathCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    window.addEventListener('resize', resize);
    resize();

    // Toggle wave types
    const toggleP = document.getElementById('togglePWave');
    const toggleS = document.getElementById('toggleSWave');
    if (toggleP) toggleP.addEventListener('click', () => { this.waveType = 'p'; });
    if (toggleS) toggleS.addEventListener('click', () => { this.waveType = 's'; });

    // Controls
    const btnPlay = document.getElementById('btnRaypathPlay');
    const btnReset = document.getElementById('btnRaypathReset');
    if (btnPlay) {
      btnPlay.addEventListener('click', () => {
        this.isPlaying = !this.isPlaying;
        btnPlay.innerHTML = this.isPlaying ? '&#9646;&#9646;' : '&#9654;';
      });
    }
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.initSnellCalculator();
      });
    }

    let pulseProg = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;
      const midY = h * 0.5;

      // 1. Draw Layer 1 and Layer 2 backgrounds
      ctx.fillStyle = 'rgba(7, 16, 28, 0.4)';
      ctx.fillRect(0, 0, w, midY);
      ctx.fillStyle = 'rgba(10, 24, 40, 0.6)';
      ctx.fillRect(0, midY, w, h - midY);

      // Layer Boundary Interface Line
      ctx.strokeStyle = '#1e3c63';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();

      // Normal reference line (dashed vertical at interface point)
      const hitX = w * 0.45;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#2d4b70';
      ctx.beginPath();
      ctx.moveTo(hitX, 20);
      ctx.lineTo(hitX, h - 20);
      ctx.stroke();
      ctx.setLineDash([]);

      // Layer text labels
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillStyle = '#6784a6';
      ctx.fillText(`LAYER 1 (V1 = ${this.v1.toFixed(1)} km/s)`, 20, 30);
      ctx.fillText(`LAYER 2 (V2 = ${this.v2.toFixed(1)} km/s)`, 20, midY + 30);

      // 2. Incident Ray
      const theta1Rad = (this.theta1Deg * Math.PI) / 180;
      const rayLen = 140;
      const srcX = hitX - Math.sin(theta1Rad) * rayLen;
      const srcY = midY - Math.cos(theta1Rad) * rayLen;

      const waveColor = this.waveType === 'p' ? '#ff5252' : '#ffbe0b';

      ctx.strokeStyle = waveColor;
      ctx.lineWidth = 2;
      ctx.shadowColor = waveColor;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(srcX, srcY);
      ctx.lineTo(hitX, midY);
      ctx.stroke();

      // Reflected Ray (Angle of Reflection = Angle of Incident)
      const reflX = hitX + Math.sin(theta1Rad) * rayLen;
      const reflY = midY - Math.cos(theta1Rad) * rayLen;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(hitX, midY);
      ctx.lineTo(reflX, reflY);
      ctx.stroke();

      // 3. Refracted Ray (if not total reflection)
      if (!this.isTotalReflection && this.theta2Deg !== null) {
        const theta2Rad = (this.theta2Deg * Math.PI) / 180;
        const refrX = hitX + Math.sin(theta2Rad) * rayLen * 1.2;
        const refrY = midY + Math.cos(theta2Rad) * rayLen * 1.2;

        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(hitX, midY);
        ctx.lineTo(refrX, refrY);
        ctx.stroke();

        // Traveling pulse through refracted medium
        if (this.isPlaying) {
          const px = hitX + (refrX - hitX) * pulseProg;
          const py = midY + (refrY - midY) * pulseProg;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(px, py, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Pulse along incident ray
      if (this.isPlaying) {
        const px = srcX + (hitX - srcX) * pulseProg;
        const py = srcY + (midY - srcY) * pulseProg;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
        pulseProg = (pulseProg + 0.02) % 1;
      }

      ctx.shadowBlur = 0;
      this.animId = requestAnimationFrame(render);
    };

    render();
  },

  initTutorialModal() {
    const btnBegin = document.getElementById('btnBeginOldhamModule');
    if (btnBegin) {
      btnBegin.addEventListener('click', () => {
        App.openOldhamModal();
      });
    }
  }
};
