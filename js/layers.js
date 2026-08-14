/**
 * Layers View - Structural Analysis Lab & Layer Decomposition
 */

const LayersView = {
  activeDiscontinuityId: 'd660',
  hoveredLayer: 'TRANSITION ZONE',

  layersData: {
    'CRUST': { depth: '0-35 km', vp: '6.5 km/s', vs: '3.7 km/s', density: '2.7 g/cm³', impedance: '12.8e6 Rayl' },
    'UPPER MANTLE': { depth: '35-410 km', vp: '8.9 km/s', vs: '4.8 km/s', density: '3.5 g/cm³', impedance: '34.2e6 Rayl' },
    'TRANSITION ZONE': { depth: '410-660 km', vp: '10.7 km/s', vs: '6.0 km/s', density: '3.9 g/cm³', impedance: '39.8e6 Rayl' },
    'LOWER MANTLE': { depth: '660-2890 km', vp: '13.7 km/s', vs: '7.3 km/s', density: '5.5 g/cm³', impedance: '45.2e6 Rayl' },
    "D'' LAYER": { depth: '2700-2890 km', vp: '13.2 km/s', vs: '6.9 km/s', density: '5.6 g/cm³', impedance: '48.1e6 Rayl' },
    'OUTER CORE': { depth: '2890-5150 km', vp: '8.1 km/s', vs: '0.0 km/s', density: '10.2 g/cm³', impedance: '0.00 Rayl' },
    'INNER CORE': { depth: '5150-6371 km', vp: '11.2 km/s', vs: '3.7 km/s', density: '12.8 g/cm³', impedance: '52.4e6 Rayl' }
  },

  init() {
    this.renderDiscontinuities();
    this.renderAcousticTable();
    this.initConcentricCanvas();
  },

  renderDiscontinuities() {
    const container = document.getElementById('mineralDecompositionList');
    if (!container) return;

    container.innerHTML = SEISMIC_DATA.discontinuities.map(disc => {
      const isActive = disc.id === this.activeDiscontinuityId;
      return `
        <div class="discontinuity-card ${isActive ? 'active' : ''}" onclick="LayersView.selectDiscontinuity('${disc.id}')">
          <div class="discontinuity-header">
            <span class="discontinuity-title">${disc.title}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M10 2v7.31M14 9.3V2M8.5 2h7M14 9.3a6.5 6.5 0 1 1-4 0"/>
            </svg>
          </div>
          <div class="discontinuity-trans">${disc.transition}</div>
          <div class="discontinuity-metrics">P: ${disc.pressure} &nbsp; T: ${disc.temperature}</div>
        </div>
      `;
    }).join('');
  },

  selectDiscontinuity(id) {
    this.activeDiscontinuityId = id;
    this.renderDiscontinuities();

    // Sync tooltip and layer focus
    if (id === 'd660' || id === 'd410') {
      this.updateTooltip('TRANSITION ZONE');
    } else if (id === 'd2890') {
      this.updateTooltip('OUTER CORE');
    } else if (id === 'd5150') {
      this.updateTooltip('INNER CORE');
    }
  },

  renderAcousticTable() {
    const tbody = document.getElementById('acousticTableBody');
    if (!tbody) return;

    tbody.innerHTML = SEISMIC_DATA.acousticMetrics.map(item => `
      <tr onclick="LayersView.highlightLayer('${item.layer}')">
        <td style="font-weight: 600; color: #e4edf8;">${item.layer}</td>
        <td>${item.depth}</td>
        <td class="${item.isNull ? 'null-metric' : ''}">${item.impedance}</td>
      </tr>
    `).join('');
  },

  initConcentricCanvas() {
    const canvas = document.getElementById('earthLayersCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    window.addEventListener('resize', resize);
    resize();

    let t = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;

      // Outer Layer: Lower Mantle
      const padOut = 20;
      const rOuter = Math.min(w, h) * 0.44;
      const rTrans = Math.min(w, h) * 0.36;
      const rLowerMantle = Math.min(w, h) * 0.26;
      const rOuterCore = Math.min(w, h) * 0.16;
      const rInnerCore = Math.min(w, h) * 0.08;

      // Draw concentric rounded rectangles / shells
      const drawRoundedBox = (size, strokeColor, fillColor, glow = false) => {
        const half = size / 2;
        const rad = 24;
        ctx.beginPath();
        ctx.roundRect(cx - half, cy - half, size, size, rad);
        if (fillColor) {
          ctx.fillStyle = fillColor;
          ctx.fill();
        }
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = glow ? 2 : 1;
        if (glow) {
          ctx.shadowColor = strokeColor;
          ctx.shadowBlur = 14;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      };

      // 1. Crust / Lithosphere boundary
      drawRoundedBox(rOuter * 2, '#18304d', 'rgba(10, 22, 38, 0.4)');

      // 2. Transition Zone / 660km Discontinuity
      const isTransActive = this.activeDiscontinuityId === 'd660' || this.activeDiscontinuityId === 'd410';
      drawRoundedBox(rTrans * 2, isTransActive ? '#00f0ff' : '#1e3c63', isTransActive ? 'rgba(0, 240, 255, 0.04)' : null, isTransActive);

      // 3. Lower Mantle Boundary
      drawRoundedBox(rLowerMantle * 2, '#1c3454', null);

      // 4. Outer Core (Liquid Fe-Ni)
      const isCoreActive = this.activeDiscontinuityId === 'd2890';
      drawRoundedBox(rOuterCore * 2, isCoreActive ? '#ff5252' : '#3a2530', 'rgba(38, 16, 24, 0.5)', isCoreActive);

      // 5. Inner Core
      const isInnerActive = this.activeDiscontinuityId === 'd5150';
      drawRoundedBox(rInnerCore * 2, isInnerActive ? '#ffbe0b' : '#362b18', 'rgba(40, 32, 16, 0.6)', isInnerActive);

      // Text labels on canvas
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillStyle = '#5a789c';
      ctx.textAlign = 'center';
      ctx.fillText('TRANS LOWER MANTLE 660km', cx, cy - rTrans - 8);

      ctx.fillStyle = '#c56b7e';
      ctx.fillText('OUTER CORE', cx, cy - 4);

      ctx.fillStyle = '#ffbe0b';
      ctx.fillText('INNER CORE', cx, cy + 16);

      t += 0.02;
      requestAnimationFrame(render);
    };

    render();
  },

  updateTooltip(layerName) {
    const data = this.layersData[layerName] || this.layersData['TRANSITION ZONE'];
    const titleEl = document.getElementById('tooltipLayerName');
    const depthEl = document.getElementById('tooltipLayerDepth');
    const vpEl = document.getElementById('tooltipLayerVp');
    const vsEl = document.getElementById('tooltipLayerVs');

    if (titleEl) titleEl.textContent = layerName;
    if (depthEl) depthEl.textContent = data.depth;
    if (vpEl) vpEl.textContent = data.vp;
    if (vsEl) vsEl.textContent = data.vs;
  },

  highlightLayer(layerName) {
    const cleanName = layerName.toUpperCase();
    if (cleanName.includes('CORE')) {
      this.selectDiscontinuity('d2890');
    } else if (cleanName.includes('MANTLE') || cleanName.includes('TRANS')) {
      this.selectDiscontinuity('d660');
    }
  }
};
