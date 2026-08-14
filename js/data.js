/**
 * Seismic Wave Tomography - Core Datasets & Geophysics Models
 */

const SEISMIC_DATA = {
  // Global telemetry stats
  telemetry: {
    stationActive: 4821,
    stationCount: 12402,
    globalActivity: '4.2 Mw',
    systemStatus: 'Optimal',
    version: '2024.V2',
    timestamp: '2024-10-24T14:22:10Z'
  },

  // Global Seismic Event Catalog
  catalog: [
    {
      id: 'evt-2024-10-24-tonga',
      title: 'Tonga Trench Subduction',
      location: 'Tonga Trench, SW Pacific',
      region: 'PACIFIC_PLATE',
      sliceId: 'SLICE_4A_LAU',
      magnitude: 7.8,
      magType: 'Mw',
      depth: 640, // km
      timestamp: '2024-10-24 14:22:10 UTC',
      status: 'Analyzed',
      phases: ['P', 'S', 'PKP'],
      focalMechanism: {
        type: 'thrust',
        beachballClass: 'beachball-thrust',
        strike: 198,
        dip: 45,
        rake: 88,
        colors: { comp: '#ff5e57', ext: '#ffffff' }
      },
      coordinates: { lat: -21.45, lon: -175.82 },
      anomalies: {
        plume: { name: 'LAU_BASIN_PLUME', dVs: -3.2, depthRange: '250-410km', confidence: 94 },
        slab: { name: 'SUBDUCTING_SLAB_PAC', dVs: 4.1, depthRange: '100-660km', confidence: 98 }
      },
      image: 'assets/tonga_trench.jpg'
    },
    {
      id: 'evt-2024-10-23-mid-atlantic',
      title: 'Mid-Atlantic Ridge',
      location: 'Central Mid-Atlantic Ridge',
      region: 'ATLANTIC_PLATE',
      sliceId: 'SLICE_2B_MAR',
      magnitude: 5.4,
      magType: 'Mw',
      depth: 10, // km
      timestamp: '2024-10-23 08:15:44 UTC',
      status: 'Pending',
      phases: ['P', 'S'],
      focalMechanism: {
        type: 'normal',
        beachballClass: 'beachball-normal',
        strike: 350,
        dip: 60,
        rake: -90,
        colors: { comp: '#ffbe0b', ext: '#16273b' }
      },
      coordinates: { lat: 14.82, lon: -44.91 },
      anomalies: {
        plume: { name: 'MAR_UPWELLING_ZONE', dVs: -2.8, depthRange: '10-150km', confidence: 89 },
        slab: { name: 'LITHOSPHERE_SPREADING', dVs: 1.2, depthRange: '0-50km', confidence: 91 }
      },
      image: 'assets/mid_atlantic.jpg'
    },
    {
      id: 'evt-2024-10-22-honshu',
      title: 'Honshu Deep Focus',
      location: 'Off East Coast of Honshu, Japan',
      region: 'JAPAN_TRENCH',
      sliceId: 'SLICE_7C_HONSHU',
      magnitude: 6.1,
      magType: 'Mw',
      depth: 420, // km
      timestamp: '2024-10-22 19:40:02 UTC',
      status: 'Analyzed',
      phases: ['P', 'S', 'pP'],
      focalMechanism: {
        type: 'strike-slip',
        beachballClass: 'beachball-strike-slip',
        strike: 42,
        dip: 78,
        rake: 12,
        colors: { comp: '#00f0ff', ext: '#09111c' }
      },
      coordinates: { lat: 36.17, lon: 142.50 },
      anomalies: {
        plume: { name: 'BACK_ARC_MAGMA', dVs: -1.9, depthRange: '50-200km', confidence: 92 },
        slab: { name: 'PACIFIC_PAC_SLAB', dVs: 5.2, depthRange: '200-580km', confidence: 99 }
      },
      image: 'assets/honshu_deep.jpg'
    },
    {
      id: 'evt-2024-10-18-chile',
      title: 'Chilean Megathrust Slip',
      location: 'Valparaíso, Chile Trench',
      region: 'NAZCA_PLATE',
      sliceId: 'SLICE_5E_CHILE',
      magnitude: 7.2,
      magType: 'Mw',
      depth: 35,
      timestamp: '2024-10-18 11:04:18 UTC',
      status: 'Analyzed',
      phases: ['P', 'S', 'ScS', 'PKiKP'],
      focalMechanism: {
        type: 'thrust',
        beachballClass: 'beachball-thrust',
        strike: 12,
        dip: 22,
        rake: 95,
        colors: { comp: '#ff5e57', ext: '#ffffff' }
      },
      coordinates: { lat: -32.89, lon: -71.65 },
      anomalies: {
        plume: { name: 'ANDEAN_ROOT_ASTHENO', dVs: -2.1, depthRange: '120-280km', confidence: 91 },
        slab: { name: 'NAZCA_SUBDUCTING_SLAB', dVs: 4.8, depthRange: '30-450km', confidence: 97 }
      },
      image: 'assets/tonga_trench.jpg'
    }
  ],

  // Velocity vs Depth Profiles (km vs km/s)
  velocityProfiles: {
    depths: [0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 660],
    ak135_reference: [4.48, 4.49, 4.50, 4.51, 4.52, 4.54, 4.58, 4.63, 4.69, 4.78, 4.89, 4.98, 5.06, 5.15],
    observed_lau:   [4.25, 4.21, 4.18, 4.22, 4.35, 4.58, 4.82, 4.95, 4.98, 4.88, 4.70, 4.52, 4.40, 4.35]
  },

  // Mineral Phase Decomposition (Structural Analysis Lab)
  discontinuities: [
    {
      id: 'd660',
      depth: 660,
      title: '660KM DISCONTINUITY',
      transition: 'Ringwoodite → Bridgmanite + Ferropericlase',
      formula: 'γ-Mg₂SiO₄ → (Mg,Fe)SiO₃ + (Mg,Fe)O',
      pressure: '23.5 GPa',
      temperature: '1900 K',
      clapeyronSlope: '-2.5 MPa/K (Negative - inhibits convection)',
      acousticJump: '+8.9% Vp, +10.2% Vs',
      description: 'Major boundary between Earth\'s transition zone and the lower mantle. Strongly influences slab stagnation and plume penetration.'
    },
    {
      id: 'd410',
      depth: 410,
      title: '410KM DISCONTINUITY',
      transition: 'Olivine → Wadsleyite',
      formula: 'α-(Mg,Fe)₂SiO₄ → β-(Mg,Fe)₂SiO₄',
      pressure: '13.5 GPa',
      temperature: '1700 K',
      clapeyronSlope: '+2.9 MPa/K (Positive - enhances subduction)',
      acousticJump: '+4.5% Vp, +4.8% Vs',
      description: 'Marks the top of the Mantle Transition Zone where olivine undergoes an exothermic phase transition into modified spinel structure.'
    },
    {
      id: 'd2890',
      depth: 2890,
      title: 'CORE-MANTLE BOUNDARY (D\'\' LAYER)',
      transition: 'Bridgmanite → Post-Perovskite & Liquid Fe-Ni Outer Core',
      formula: 'MgSiO₃ (pv) → MgSiO₃ (p-pv) | Liquid Fe-Ni Alloy',
      pressure: '136 GPa',
      temperature: '3800 - 4100 K',
      clapeyronSlope: '+8.0 MPa/K',
      acousticJump: '-42% Vp, Vs drops to 0 km/s (liquid core shear null)',
      description: 'The most violent thermal and density gradient boundary inside Earth. Ultra-low velocity zones (ULVZs) and large low-shear-velocity provinces (LLSVPs) anchor here.'
    },
    {
      id: 'd5150',
      depth: 5150,
      title: 'LEHMANN INNER CORE BOUNDARY',
      transition: 'Liquid Fe-Ni Outer Core → Solid HCP Fe Inner Core',
      formula: 'Liquid (Fe, Ni, Si/O/S) → Solid ε-Fe',
      pressure: '330 GPa',
      temperature: '5400 - 6000 K',
      clapeyronSlope: '+12.5 MPa/K',
      acousticJump: '+10.5% Vp, Vs emerges at 3.65 km/s',
      description: 'Discovered by Danish seismologist Inge Lehmann in 1936 through faint P-wave reflections (PKiKP) showing a solid crystalline inner core.'
    }
  ],

  // Acoustic Metrics Table Data
  acousticMetrics: [
    { layer: 'CRUST (Continental)', depth: 35, impedance: '12.8e6', vp: 6.5, vs: 3.7, density: 2.7, isNull: false },
    { layer: 'UPPER MANTLE', depth: 410, impedance: '34.2e6', vp: 8.9, vs: 4.8, density: 3.5, isNull: false },
    { layer: 'TRANSITION ZONE', depth: 660, impedance: '39.8e6', vp: 10.7, vs: 6.0, density: 3.9, isNull: false },
    { layer: 'L. MANTLE', depth: 2891, impedance: '45.2e6', vp: 13.7, vs: 7.3, density: 5.5, isNull: false },
    { layer: "D'' LAYER", depth: 2700, impedance: '48.1e6', vp: 13.2, vs: 6.9, density: 5.6, isNull: false },
    { layer: 'O. CORE', depth: 5150, impedance: '0.00', vp: 8.1, vs: 0.0, density: 10.2, isNull: true },
    { layer: 'I. CORE', depth: 6371, impedance: '52.4e6', vp: 11.2, vs: 3.7, density: 12.8, isNull: false }
  ],

  // Inversion Models & Harmonic expansion parameters
  inversionPresets: {
    'PREM (Dziewonski & Anderson)': {
      defaultLmax: 24,
      defaultDamping: 0.05,
      rmsMisfit: '1.24s',
      varianceRed: '82%',
      raysCount: 148920,
      iterations: 8,
      resolution: '0.5° x 0.5°'
    },
    'AK135 (Kennett, Engdahl & Buland)': {
      defaultLmax: 28,
      defaultDamping: 0.04,
      rmsMisfit: '1.08s',
      varianceRed: '87%',
      raysCount: 192400,
      iterations: 10,
      resolution: '0.35° x 0.35°'
    },
    'IASP91 (Kennett & Engdahl)': {
      defaultLmax: 20,
      defaultDamping: 0.06,
      rmsMisfit: '1.45s',
      varianceRed: '76%',
      raysCount: 115000,
      iterations: 6,
      resolution: '0.75° x 0.75°'
    }
  },

  // Snell's Law Presets for Wave Propagation Lab
  snellPresets: [
    { name: 'Crust → Mantle (Moho)', v1: 6.0, v2: 8.1, defaultTheta1: 30 },
    { name: 'Lower Mantle → Outer Core (CMB)', v1: 13.7, v2: 8.1, defaultTheta1: 25 },
    { name: 'Sedimentary Basin → Bedrock', v1: 2.5, v2: 5.5, defaultTheta1: 20 },
    { name: 'Custom Velocity Interface', v1: 5.5, v2: 8.1, defaultTheta1: 30 }
  ],

  // Richard Oldham 1906 Core Discovery Tutorial Content
  oldhamModule: {
    title: "How Richard Oldham Discovered Earth's Core",
    year: 1906,
    author: "Richard Dixon Oldham, FRS (Geological Survey of India)",
    summary: "Explore the pivotal 1906 study of seismic wave arrival times that first identified the distinct shadow zone, proving the existence of a dense central core.",
    steps: [
      {
        heading: "1. The 1897 Great Assam Earthquake",
        text: "In 1897, a massive earthquake in Assam gave Oldham pristine global seismograph records. For the first time, he clearly separated P (Primary compressional), S (Secondary shear), and Surface waves in seismograms."
      },
      {
        heading: "2. The Mystery of Distant Arrival Delays",
        text: "When plotting travel times for raypaths traversing deep inside Earth beyond ~104° angular distance from the epicenter, P-waves arrived minutes later than expected, and direct S-waves vanished entirely."
      },
      {
        heading: "3. The Shadow Zone (104° - 140°)",
        text: "Oldham deduced that seismic rays entering deep into Earth encounter a sharp boundary with a drastically lower velocity medium (the liquid outer core), refracting rays inward and casting a shadow on Earth's surface between 104° and 140°."
      },
      {
        heading: "4. Legacy and Modern Tomography",
        text: "Oldham's discovery proved Earth is differentiated with a central core. Today, tomographic inversion uses millions of P and S wave raypaths to map 3D velocity anomalies across this exact core-mantle boundary."
      }
    ]
  }
};
