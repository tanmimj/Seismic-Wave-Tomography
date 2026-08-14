/**
 * Main Application Controller, Router & Modal Handlers
 */

const App = {
  currentView: 'home',

  init() {
    this.initNavigation();
    this.initModals();
    this.initGlobalTelemetry();

    // Initialize all sub-views
    HomeView.init();
    WorkbenchView.init();
    CatalogView.init();
    LayersView.init();
    AnalyticsView.init();
    LearnView.init();

    // Check URL hash or default to home
    const hash = window.location.hash.replace('#', '');
    if (['home', 'workbench', 'catalog', 'layers', 'analytics', 'learn'].includes(hash)) {
      this.navigateTo(hash);
    } else {
      this.navigateTo('home');
    }
  },

  initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sidebar = document.getElementById('appSidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const btnMobileMenu = document.getElementById('btnMobileMenu');

    // Toggle mobile drawer
    if (btnMobileMenu && sidebar && overlay) {
      btnMobileMenu.addEventListener('click', () => {
        sidebar.classList.toggle('sidebar-open');
        overlay.classList.toggle('active');
      });

      overlay.addEventListener('click', () => {
        sidebar.classList.remove('sidebar-open');
        overlay.classList.remove('active');
      });
    }

    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const viewId = item.getAttribute('data-view');
        if (viewId) {
          this.navigateTo(viewId);
          if (sidebar && overlay) {
            sidebar.classList.remove('sidebar-open');
            overlay.classList.remove('active');
          }
        }
      });
    });

    // Links inside views
    document.querySelectorAll('[data-nav-target]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const target = el.getAttribute('data-nav-target');
        if (target) {
          this.navigateTo(target);
          if (sidebar && overlay) {
            sidebar.classList.remove('sidebar-open');
            overlay.classList.remove('active');
          }
        }
      });
    });

    // New Analysis buttons
    document.querySelectorAll('.btn-new-analysis, .btn-trigger-new-analysis').forEach(btn => {
      btn.addEventListener('click', () => {
        this.openNewAnalysisModal();
        if (sidebar && overlay) {
          sidebar.classList.remove('sidebar-open');
          overlay.classList.remove('active');
        }
      });
    });
  },

  navigateTo(viewId) {
    this.currentView = viewId;
    window.location.hash = viewId;

    // Toggle sidebar visibility for home vs internal app screens
    const appContainer = document.querySelector('.app-container');
    if (appContainer) {
      if (viewId === 'home') {
        appContainer.classList.add('no-sidebar');
      } else {
        appContainer.classList.remove('no-sidebar');
      }
    }

    // Update active nav items
    document.querySelectorAll('.nav-item').forEach(item => {
      if (item.getAttribute('data-view') === viewId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Toggle view visibility
    document.querySelectorAll('.view-section').forEach(view => {
      if (view.id === `view-${viewId}`) {
        view.classList.add('active');
      } else {
        view.classList.remove('active');
      }
    });

    // Scroll to top
    const mainContent = document.querySelector('.main-content');
    if (mainContent) mainContent.scrollTop = 0;

    // Trigger canvas resizes for the newly active view
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 50);
  },

  initModals() {
    // Generic modal close handlers
    document.querySelectorAll('.modal-backdrop').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('open');
        }
      });
    });

    document.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        const modal = btn.closest('.modal-backdrop');
        if (modal) modal.classList.remove('open');
      });
    });

    // Parameter button in workbench
    const btnWbParams = document.getElementById('btnWbParams');
    if (btnWbParams) {
      btnWbParams.addEventListener('click', () => {
        this.openParametersModal();
      });
    }

    const btnWbExport = document.getElementById('btnWbExport');
    if (btnWbExport) {
      btnWbExport.addEventListener('click', () => {
        this.openReportModal();
      });
    }
  },

  openNewAnalysisModal() {
    const modal = document.getElementById('modalNewAnalysis');
    if (modal) modal.classList.add('open');
  },

  openParametersModal() {
    const modal = document.getElementById('modalParameters');
    if (modal) modal.classList.add('open');
  },

  openReportModal() {
    const modal = document.getElementById('modalReportPreview');
    if (modal) modal.classList.add('open');
  },

  openOldhamModal() {
    const modal = document.getElementById('modalOldhamTutorial');
    if (modal) modal.classList.add('open');
  },

  initGlobalTelemetry() {
    // Subtle live telemetry pulse in footer
    setInterval(() => {
      const activeEl = document.getElementById('telemetryStationCount');
      if (activeEl) {
        const base = 12402;
        const delta = Math.floor(Math.random() * 5) - 2;
        activeEl.textContent = (base + delta).toLocaleString();
      }
    }, 4000);
  }
};

// Initialize App on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
