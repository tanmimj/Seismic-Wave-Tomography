/**
 * Analytics View - Inversion Station, Equatorial Mantle Slice & Export Center
 */

const AnalyticsView = {
  activeModel: 'PREM (Dziewonski & Anderson)',
  lmax: 24,
  damping: 0.05,
  isInverting: false,
  activeTool: 'Velocity Anomaly',

  init() {
    this.initParamControls();
    this.initDropzone();
    this.initEquatorialCanvas();
    this.initHistogramChart();
    this.initExportHandlers();
  },

  initParamControls() {
    const modelSelect = document.getElementById('analyticsModelSelect');
    const lmaxSlider = document.getElementById('analyticsLmaxSlider');
    const lmaxVal = document.getElementById('analyticsLmaxVal');
    const dampingSlider = document.getElementById('analyticsDampingSlider');
    const dampingVal = document.getElementById('analyticsDampingVal');
    const runBtn = document.getElementById('btnRunInversion');

    if (modelSelect) {
      modelSelect.addEventListener('change', (e) => {
        this.activeModel = e.target.value;
        const preset = SEISMIC_DATA.inversionPresets[this.activeModel];
        if (preset) {
          if (lmaxSlider) { lmaxSlider.value = preset.defaultLmax; }
          if (lmaxVal) { lmaxVal.textContent = preset.defaultLmax; }
          if (dampingSlider) { dampingSlider.value = preset.defaultDamping; }
          if (dampingVal) { dampingVal.textContent = preset.defaultDamping; }
          this.updateStatsDisplay(preset.rmsMisfit, preset.varianceRed);
        }
      });
    }

    if (lmaxSlider && lmaxVal) {
      lmaxSlider.addEventListener('input', (e) => {
        this.lmax = e.target.value;
        lmaxVal.textContent = e.target.value;
      });
    }

    if (dampingSlider && dampingVal) {
      dampingSlider.addEventListener('input', (e) => {
        this.damping = e.target.value;
        dampingVal.textContent = e.target.value;
      });
    }

    if (runBtn) {
      runBtn.addEventListener('click', () => {
        this.runInversionSimulation();
      });
    }
  },

  runInversionSimulation() {
    if (this.isInverting) return;
    this.isInverting = true;
    const runBtn = document.getElementById('btnRunInversion');
    if (runBtn) {
      runBtn.textContent = 'COMPUTING INVERSION...';
      runBtn.style.background = '#ffbe0b';
      runBtn.style.color = '#000';
    }

    setTimeout(() => {
      this.isInverting = false;
      if (runBtn) {
        runBtn.textContent = 'RUN INVERSION';
        runBtn.style.background = '';
        runBtn.style.color = '';
      }
      
      // Slightly fluctuate misfit for realism
      const misfit = (1.15 + Math.random() * 0.15).toFixed(2) + 's';
      const varRed = (82 + Math.floor(Math.random() * 6)) + '%';
      this.updateStatsDisplay(misfit, varRed);
      
      // Trigger canvas redraw
      this.initEquatorialCanvas();
      this.initHistogramChart();
    }, 1200);
  },

  updateStatsDisplay(misfit, varRed) {
    const misfitEl = document.getElementById('statRmsMisfit');
    const varEl = document.getElementById('statVarianceRed');
    if (misfitEl) misfitEl.textContent = misfit;
    if (varEl) varEl.textContent = varRed;
  },

  initDropzone() {
    const dropzone = document.getElementById('waveformDropzone');
    const fileInput = document.getElementById('waveformFileInput');
    if (!dropzone) return;

    dropzone.addEventListener('click', () => {
      if (fileInput) fileInput.click();
    });

    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
          const file = e.target.files[0];
          const text = dropzone.querySelector('.dropzone-text');
          if (text) {
            text.innerHTML = `<strong style="color: #00f0ff;">Loaded: ${file.name}</strong><br><span>(${Math.round(file.size / 1024)} KB) Ready for Inversion</span>`;
          }
        }
      });
    }
  },

  initEquatorialCanvas() {
    const canvas = document.getElementById('equatorialCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    window.addEventListener('resize', resize);
    resize();

    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.65;
    const cy = h * 0.85;

    ctx.clearRect(0, 0, w, h);

    // Draw planetary mantle equatorial slice
    const rOuter = h * 0.75;
    const rCore = h * 0.35;

    // Outer boundary arc
    ctx.strokeStyle = '#1e3857';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, Math.PI, Math.PI * 2);
    ctx.stroke();

    // Outer core boundary arc
    ctx.fillStyle = '#1a0d14';
    ctx.strokeStyle = '#632535';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, rCore, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hot Mantle Plumes (Red/Orange hot flow)
    const drawPlume = (angle, radiusStart, radiusEnd, color) => {
      const sx = cx + Math.cos(angle) * radiusStart;
      const sy = cy + Math.sin(angle) * radiusStart;
      const ex = cx + Math.cos(angle) * radiusEnd;
      const ey = cy + Math.sin(angle) * radiusEnd;

      const grad = ctx.createRadialGradient(ex, ey, 2, ex, ey, 35);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'transparent');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ex, ey, 35, 0, Math.PI * 2);
      ctx.fill();
    };

    drawPlume(Math.PI * 1.35, rCore, rOuter * 0.7, 'rgba(255, 82, 82, 0.85)');
    drawPlume(Math.PI * 1.70, rCore, rOuter * 0.8, 'rgba(255, 120, 50, 0.85)');

    // Cold Subducting Slabs (Cyan deep downwelling)
    const drawSlab = (angle, r1, r2) => {
      const x1 = cx + Math.cos(angle) * r1;
      const y1 = cy + Math.sin(angle) * r1;
      const x2 = cx + Math.cos(angle + 0.15) * r2;
      const y2 = cy + Math.sin(angle + 0.15) * r2;

      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2 + 15, (y1 + y2) / 2, x2, y2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    drawSlab(Math.PI * 1.15, rOuter, rCore + 15);
    drawSlab(Math.PI * 1.85, rOuter, rCore + 25);

    // Annotations on canvas
    ctx.font = '9px JetBrains Mono, monospace';
    ctx.fillStyle = '#8ea3bf';
    ctx.fillText("Tonga Slab", cx - rOuter * 0.65, cy - rOuter * 0.45);
    ctx.fillText("D'' Layer", cx + 10, cy - rCore - 8);
    ctx.fillText("Outer Core", cx - 25, cy - 15);
  },

  initHistogramChart() {
    const canvas = document.getElementById('histogramCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    window.addEventListener('resize', resize);
    resize();

    const w = canvas.width;
    const h = canvas.height;
    const padL = 30;
    const padR = 20;
    const padB = 30;
    const padT = 20;

    ctx.clearRect(0, 0, w, h);

    // Histogram Bars data: bins from -3% to +3%
    const bins = [
      { label: '-3%', count: 12, color: '#ff4757' },
      { label: '-2%', count: 32, color: '#ff6b6b' },
      { label: '-1%', count: 58, color: '#f39c12' },
      { label: '0%', count: 94, color: '#526882' },
      { label: '+1%', count: 68, color: '#00bcd4' },
      { label: '+2%', count: 42, color: '#00f0ff' },
      { label: '+3%', count: 18, color: '#38f8ff' }
    ];

    const chartW = w - padL - padR;
    const chartH = h - padT - padB;
    const barW = chartW / bins.length - 8;
    const maxVal = 100;

    // Grid baseline
    ctx.strokeStyle = '#17283c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, h - padB);
    ctx.lineTo(w - padR, h - padB);
    ctx.stroke();

    bins.forEach((b, idx) => {
      const bx = padL + idx * (barW + 8) + 4;
      const barH = (b.count / maxVal) * chartH;
      const by = h - padB - barH;

      // Bar fill
      ctx.fillStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 4;
      ctx.fillRect(bx, by, barW, barH);
      ctx.shadowBlur = 0;

      // Label below
      ctx.font = '9px JetBrains Mono, monospace';
      ctx.fillStyle = '#8ea3bf';
      ctx.textAlign = 'center';
      ctx.fillText(b.label, bx + barW / 2, h - padB + 14);
    });
  },

  initExportHandlers() {
    const btnPreview = document.getElementById('btnPreviewReport');
    const btnExportAll = document.getElementById('btnExportAll');

    if (btnPreview) {
      btnPreview.addEventListener('click', () => {
        App.openReportModal();
      });
    }

    if (btnExportAll) {
      btnExportAll.addEventListener('click', () => {
        alert('Downloading publication bundle: Fig1_Global_Mantle.pdf, Model_Grid_Data.tiff, Residuals_Out.csv');
      });
    }
  }
};
