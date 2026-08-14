/**
 * Workbench View - Lau Basin Slicing, Tomography Grid & Velocity Profiles
 */

const WorkbenchView = {
  currentSlice: 'SLICE_4A_LAU',
  currentRegion: 'PACIFIC_PLATE',
  depth: 280, // km
  zoom: 1.0,
  panOffset: { x: 0, y: 0 },
  isDragging: false,
  dragStart: { x: 0, y: 0 },
  hoveredNode: null,
  activeAnomalyFocus: null,
  animId: null,

  // Hotspots for Lau Basin Slice
  tomographyNodes: [
    {
      id: 'slab_1',
      name: 'SUBDUCTING_SLAB_PAC',
      relX: 0.55,
      relY: 0.35,
      dVs: +4.1,
      type: 'fast',
      depth: '380 km',
      temp: '-260 K',
      density: '3.62 g/cm³',
      radius: 18,
      color: '#00f0ff'
    },
    {
      id: 'plume_1',
      name: 'LAU_BASIN_PLUME',
      relX: 0.40,
      relY: 0.42,
      dVs: -3.2,
      type: 'slow',
      depth: '310 km',
      temp: '+380 K',
      density: '3.38 g/cm³',
      radius: 22,
      color: '#ff4757'
    },
    {
      id: 'magma_pocket',
      name: 'BACK_ARC_SPREADING_MELT',
      relX: 0.48,
      relY: 0.65,
      dVs: -2.7,
      type: 'slow',
      depth: '180 km',
      temp: '+450 K',
      density: '3.25 g/cm³',
      radius: 14,
      color: '#ff5252'
    }
  ],

  init() {
    this.initVerticalSlider();
    this.initCanvas();
    this.initVelocityProfileChart();
    this.initBreakdownListeners();
  },

  initVerticalSlider() {
    const track = document.getElementById('workbenchVerticalTrack');
    const thumb = document.getElementById('workbenchVerticalThumb');
    if (!track || !thumb) return;

    let isSliding = false;

    const updateSliderFromY = (clientY) => {
      const rect = track.getBoundingClientRect();
      let pos = (clientY - rect.top) / rect.height;
      pos = Math.max(0, Math.min(1, pos));
      thumb.style.top = `${pos * 100}%`;
      this.depth = Math.round(pos * 6371);
      
      // Update coordinates display
      const coordsEl = document.getElementById('workbenchCoords');
      if (coordsEl) {
        coordsEl.textContent = `VS_MODEL_2024.V2 | LAT: -15.2 TO -22.4 | Z: ${this.depth}km`;
      }
    };

    thumb.addEventListener('mousedown', (e) => {
      isSliding = true;
      e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
      if (isSliding) updateSliderFromY(e.clientY);
    });

    window.addEventListener('mouseup', () => {
      isSliding = false;
    });

    track.addEventListener('click', (e) => {
      updateSliderFromY(e.clientY);
    });
  },

  initCanvas() {
    const canvas = document.getElementById('workbenchCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    window.addEventListener('resize', resize);
    resize();

    // Mouse interactions for canvas
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      let found = null;
      this.tomographyNodes.forEach(node => {
        const nx = canvas.width * node.relX + this.panOffset.x;
        const ny = canvas.height * node.relY + this.panOffset.y;
        const dist = Math.hypot(mouseX - nx, mouseY - ny);
        if (dist <= node.radius * this.zoom + 10) {
          found = node;
        }
      });
      this.hoveredNode = found;
      canvas.style.cursor = found ? 'pointer' : 'crosshair';
    });

    // Zoom controls
    const btnZoomIn = document.getElementById('btnWbZoomIn');
    const btnZoomOut = document.getElementById('btnWbZoomOut');
    const btnReset = document.getElementById('btnWbReset');

    if (btnZoomIn) btnZoomIn.addEventListener('click', () => { this.zoom = Math.min(2.5, this.zoom + 0.2); });
    if (btnZoomOut) btnZoomOut.addEventListener('click', () => { this.zoom = Math.max(0.6, this.zoom - 0.2); });
    if (btnReset) btnReset.addEventListener('click', () => { this.zoom = 1.0; this.panOffset = { x: 0, y: 0 }; });

    let t = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;

      ctx.save();
      ctx.translate(w / 2 + this.panOffset.x, h / 2 + this.panOffset.y);
      ctx.scale(this.zoom, this.zoom);
      ctx.translate(-w / 2, -h / 2);

      // 1. Draw High-Tech Grid & Latitude/Longitude lines
      ctx.strokeStyle = '#0e1d30';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < w; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // 2. Crosshair reticle in center
      ctx.strokeStyle = '#1a3556';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 15, h / 2);
      ctx.lineTo(w / 2 + 15, h / 2);
      ctx.moveTo(w / 2, h / 2 - 15);
      ctx.lineTo(w / 2, h / 2 + 15);
      ctx.stroke();

      // 3. Render Volumetric Anomaly Glow Fields
      this.tomographyNodes.forEach(node => {
        const nx = w * node.relX;
        const ny = h * node.relY;
        const pulse = 1 + Math.sin(t * 2 + (node.id === 'plume_1' ? 1 : 0)) * 0.08;
        const rad = node.radius * pulse;

        // Radial glow gradient
        const grad = ctx.createRadialGradient(nx, ny, 2, nx, ny, rad * 3);
        if (node.type === 'fast') {
          grad.addColorStop(0, 'rgba(0, 240, 255, 0.9)');
          grad.addColorStop(0.4, 'rgba(0, 240, 255, 0.35)');
          grad.addColorStop(1, 'rgba(0, 240, 255, 0)');
        } else {
          grad.addColorStop(0, 'rgba(255, 71, 87, 0.9)');
          grad.addColorStop(0.4, 'rgba(255, 71, 87, 0.35)');
          grad.addColorStop(1, 'rgba(255, 71, 87, 0)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(nx, ny, rad * 3, 0, Math.PI * 2);
        ctx.fill();

        // Node center core
        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(nx, ny, rad * 0.4, 0, Math.PI * 2);
        ctx.fill();

        // If active focus from right sidebar
        if (this.activeAnomalyFocus === node.name) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(nx, ny, rad * 3.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });

      // 4. Render Hover Tooltip
      if (this.hoveredNode) {
        const n = this.hoveredNode;
        const nx = w * n.relX;
        const ny = h * n.relY;

        ctx.fillStyle = 'rgba(5, 12, 22, 0.95)';
        ctx.strokeStyle = n.color;
        ctx.lineWidth = 1.5;
        
        const tw = 160;
        const th = 70;
        const tx = Math.min(w - tw - 10, nx + 15);
        const ty = Math.max(10, ny - th / 2);

        ctx.fillRect(tx, ty, tw, th);
        ctx.strokeRect(tx, ty, tw, th);

        ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(n.name, tx + 8, ty + 16);

        ctx.font = '9px JetBrains Mono, monospace';
        ctx.fillStyle = n.color;
        ctx.fillText(`dVs: ${n.dVs > 0 ? '+' : ''}${n.dVs}%  (ΔT: ${n.temp})`, tx + 8, ty + 32);

        ctx.fillStyle = '#8ea3bf';
        ctx.fillText(`Depth: ${n.depth}`, tx + 8, ty + 46);
        ctx.fillText(`Density: ${n.density}`, tx + 8, ty + 60);
      }

      ctx.restore();

      t += 0.03;
      this.animId = requestAnimationFrame(render);
    };

    render();
  },

  initVelocityProfileChart() {
    const canvas = document.getElementById('velocityProfileCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    window.addEventListener('resize', resize);
    resize();

    const renderChart = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;
      const padL = 40;
      const padR = 20;
      const padT = 15;
      const padB = 20;

      // Axis lines & labels
      ctx.strokeStyle = '#14253a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, h - padB);
      ctx.lineTo(w - padR, h - padB);
      ctx.stroke();

      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillStyle = '#526882';
      ctx.textAlign = 'right';
      ctx.fillText('4.0', padL - 8, padT + 8);
      ctx.fillText('4.5', padL - 8, (padT + h - padB) / 2 + 4);
      ctx.fillText('5.0', padL - 8, h - padB);

      ctx.textAlign = 'center';
      ctx.fillText('0km', padL + 10, h - 4);
      ctx.fillText('200km', padL + (w - padL - padR) * 0.33, h - 4);
      ctx.fillText('400km', padL + (w - padL - padR) * 0.66, h - 4);
      ctx.fillText('660km', w - padR - 10, h - 4);

      const depths = SEISMIC_DATA.velocityProfiles.depths;
      const refVals = SEISMIC_DATA.velocityProfiles.ak135_reference;
      const obsVals = SEISMIC_DATA.velocityProfiles.observed_lau;

      const getX = (d) => padL + (d / 660) * (w - padL - padR);
      const getY = (v) => padT + ((v - 4.0) / (5.2 - 4.0)) * (h - padT - padB);

      // Draw Reference AK135 (Cyan dashed line)
      ctx.strokeStyle = '#00f0ff';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < depths.length; i++) {
        const x = getX(depths[i]);
        const y = getY(refVals[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Observed Lau Basin Profile (Coral red spline curve)
      ctx.strokeStyle = '#ff4757';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#ff4757';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      for (let i = 0; i < depths.length; i++) {
        const x = getX(depths[i]);
        const y = getY(obsVals[i]);
        if (i === 0) ctx.moveTo(x, y);
        else {
          const prevX = getX(depths[i - 1]);
          const prevY = getY(obsVals[i - 1]);
          const cpX = (prevX + x) / 2;
          ctx.bezierCurveTo(cpX, prevY, cpX, y, x, y);
        }
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    renderChart();
    window.addEventListener('resize', renderChart);
  },

  initBreakdownListeners() {
    const item1 = document.getElementById('breakdownPlume');
    const item2 = document.getElementById('breakdownSlab');

    if (item1) {
      item1.addEventListener('click', () => {
        this.activeAnomalyFocus = this.activeAnomalyFocus === 'LAU_BASIN_PLUME' ? null : 'LAU_BASIN_PLUME';
      });
    }
    if (item2) {
      item2.addEventListener('click', () => {
        this.activeAnomalyFocus = this.activeAnomalyFocus === 'SUBDUCTING_SLAB_PAC' ? null : 'SUBDUCTING_SLAB_PAC';
      });
    }
  },

  loadSlice(sliceId, region) {
    this.currentSlice = sliceId;
    this.currentRegion = region;
    const breadcrumb = document.getElementById('workbenchBreadcrumbs');
    if (breadcrumb) {
      breadcrumb.innerHTML = `GLOBAL &gt; <span>${region}</span> &gt; <span class="crumb-active">${sliceId}</span>`;
    }
  }
};
