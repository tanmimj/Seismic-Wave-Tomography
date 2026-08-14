/**
 * Catalog View - Global Seismic Event Catalog & Focal Mechanisms
 */

const CatalogView = {
  events: [],
  activeMagnitudeFilter: 'all',
  activeDepthFilter: 'all',

  init() {
    this.events = SEISMIC_DATA.catalog;
    this.renderCatalogGrid();
    this.initFilterHandlers();
  },

  initFilterHandlers() {
    const magSelect = document.getElementById('catalogMagFilter');
    const depthSelect = document.getElementById('catalogDepthFilter');
    const applyBtn = document.getElementById('btnApplyCatalogFilters');

    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        if (magSelect) this.activeMagnitudeFilter = magSelect.value;
        if (depthSelect) this.activeDepthFilter = depthSelect.value;
        this.renderCatalogGrid();
      });
    }
  },

  renderCatalogGrid() {
    const container = document.getElementById('catalogCardsGrid');
    if (!container) return;

    let filtered = this.events.filter(evt => {
      if (this.activeMagnitudeFilter === 'm7' && evt.magnitude < 7.0) return false;
      if (this.activeMagnitudeFilter === 'm6' && (evt.magnitude < 6.0 || evt.magnitude >= 7.0)) return false;
      if (this.activeMagnitudeFilter === 'm5' && (evt.magnitude < 5.0 || evt.magnitude >= 6.0)) return false;

      if (this.activeDepthFilter === 'shallow' && evt.depth > 70) return false;
      if (this.activeDepthFilter === 'intermediate' && (evt.depth <= 70 || evt.depth > 300)) return false;
      if (this.activeDepthFilter === 'deep' && evt.depth <= 300) return false;

      return true;
    });

    container.innerHTML = filtered.map(evt => {
      let magColor = '#00f0ff';
      if (evt.magnitude >= 7.0) magColor = '#ff5252';
      else if (evt.magnitude >= 5.5) magColor = '#ffbe0b';

      let statusColor = evt.status === 'Analyzed' ? '#00f0ff' : '#ffbe0b';

      return `
        <div class="catalog-event-card" data-event-id="${evt.id}">
          <div class="event-card-media">
            <img src="${evt.image}" alt="${evt.title}" loading="lazy" />
            <div class="event-magnitude-badge" style="color: ${magColor};">
              <span class="legend-dot" style="background: ${magColor}; box-shadow: 0 0 6px ${magColor};"></span>
              ${evt.magType} ${evt.magnitude}
            </div>
          </div>
          
          <div class="event-card-body">
            <div class="event-card-header-row">
              <div>
                <h3 class="event-card-title">${evt.title}</h3>
                <div class="event-timestamp">${evt.timestamp}</div>
              </div>
              <div class="beachball-icon ${evt.focalMechanism.beachballClass}" title="${evt.focalMechanism.type} faulting"></div>
            </div>

            <div class="event-metrics-panel">
              <div class="event-metric-col">
                <span class="metric-lbl">DEPTH</span>
                <span class="metric-val">${evt.depth} km</span>
              </div>
              <div class="event-metric-col">
                <span class="metric-lbl">PHASES</span>
                <span class="metric-val">${evt.phases.join(', ')}</span>
              </div>
            </div>

            <div class="event-card-footer">
              <div class="event-status-pill">
                <span class="legend-dot" style="background: ${statusColor}; box-shadow: 0 0 6px ${statusColor};"></span>
                ${evt.status}
              </div>
              <button class="btn-view-slice" onclick="CatalogView.viewEventSlice('${evt.id}')">
                View Slice &gt;
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  viewEventSlice(eventId) {
    const evt = this.events.find(e => e.id === eventId);
    if (!evt) return;

    if (WorkbenchView) {
      WorkbenchView.loadSlice(evt.sliceId, evt.region);
    }
    App.navigateTo('workbench');
  }
};
