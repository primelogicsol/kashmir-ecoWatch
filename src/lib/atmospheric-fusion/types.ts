// ─── KEW Atmospheric Data Fusion & Confidence Engine (ADFCE) ─────────────────
// Types and Specifications for Multi-Source Atmospheric Intelligence
// Operating across all 44 Geographic Units in the Western Himalayan / Kashmir Registry

export type ConfidenceLevel =
  | 'Level A' // Very High — Validated reference-grade ground monitoring
  | 'Level B' // High — Calibrated community sensors supported by independent atmospheric models
  | 'Level C' // Moderate to High — Locally validated multi-model estimates, satellite observations and meteorological correction
  | 'Level D' // Moderate — Multiple atmospheric models with limited local calibration
  | 'Level E' // Low — Single coarse-resolution atmospheric model or indirect satellite evidence
  | 'Level U'; // Unavailable — Insufficient, stale or contradictory evidence

export type OperationalFailoverState =
  | 'GROUND_OBSERVATION_ACTIVE'        // Verified in-situ ground sensors active (Level A or B)
  | 'LOCAL_CALIBRATED_ESTIMATION'      // District sensors offline; locally calibrated multi-model estimation active (Level C)
  | 'REGIONAL_MULTI_MODEL_ESTIMATION'  // Regional ground offline; independent CAMS + GEOS-CF fusion active (Level D)
  | 'SINGLE_MODEL_PROVISIONAL'         // Only one atmospheric model reachable (Level E)
  | 'MODELS_DIVERGENT_HIGH_UNCERTAINTY'// CAMS and GEOS-CF differ by >40%; confidence reduced, prediction interval widened (Level E)
  | 'DATA_UNAVAILABLE';                // Insufficient/stale/contradictory evidence; no synthetic substitution (Level U)

export type ObservationStatus =
  | 'MEASURED'    // Direct ground sensor measurement
  | 'FUSED'       // Multi-source data fusion (CAMS + GEOS-CF + Inversion correction)
  | 'MODELLED'    // Single atmospheric model estimate
  | 'FORECAST'    // Forward prognostic composition estimate (24h - 120h)
  | 'UNAVAILABLE';// Source deficient or offline

export type GeographicMacroRegion =
  | 'Kashmir Valley'
  | 'Jammu Plains'
  | 'Pir Panjal Foothills'
  | 'Ladakh High-Altitude'
  | 'Gilgit-Baltistan & Transboundary';

export interface TerrainMeteorologyContext {
  elevationM: number;
  boundaryLayerHeightM: number;
  temperature2mC: number;
  relativeHumidityPct: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  precipitationMm: number;
  surfacePressureHpa: number;
  inversionTrappingStatus: 'Severe Trapping' | 'Moderate Stagnation' | 'Normal Dispersion';
  ventilationCoefficientM2s: number; // boundaryLayerHeightM * (windSpeedKmh / 3.6)
  thermalInversionDeltaC: number; // estimated lapse-rate inversion aloft (positive indicates warm lid)
}

export interface ModelSourceReading {
  sourceId: string;
  sourceName: string;
  upstreamModel: 'ECMWF CAMS' | 'NASA GEOS-CF' | 'Copernicus ADS' | 'MODIS MAIAC' | 'Sentinel-5P' | 'BreatheOSS/AirGradient' | 'CPCB Reference';
  nativeResolution: string;
  isIndependentScientificSource: boolean; // false if duplicate upstream (e.g. Open-Meteo CAMS vs ADS CAMS)
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  so2: number | null;
  co: number | null;
  o3: number | null;
  aod: number | null; // Aerosol Optical Depth
  validTime: string;
  retrievalTime: string;
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
}

export interface PollutantFusionMetric {
  pollutant: 'PM2.5' | 'PM10' | 'NO₂' | 'SO₂' | 'CO' | 'O₃';
  unit: 'µg/m³';
  groundMeasured: number | null;
  camsModel: number | null;
  geosCfModel: number | null;
  fusedValue: number | null;
  predictionInterval: { low: number; high: number } | null;
  confidence: ConfidenceLevel;
  methodologyNote: string;
}

export interface ForecastStep {
  horizonHours: number; // 24, 48, 72, 120
  targetTimestamp: string;
  aqi_us: number;
  naqi: number;
  pm25: number;
  pm10: number;
  dominantPollutant: string;
  confidence: ConfidenceLevel;
  primaryDriver: string;
}

export interface RegionalStatisticalValidation {
  macroRegion: GeographicMacroRegion;
  sampleSizeGroundHours: number;
  mae: number;              // Mean Absolute Error (µg/m³)
  rmse: number;             // Root Mean Square Error (µg/m³)
  meanBias: number;         // Systematic bias (µg/m³, positive = model overpredicts)
  r2: number;               // Explained variance (0.0 to 1.0)
  aqiCategoryAgreement: number; // % agreement on US AQI health category
  predictionIntervalCoverage: number; // % of ground observations within 95% interval (target >= 95%)
  extremeEventDetectionRate: number; // % of episodic peaks correctly identified (target > 80%)
  falseAlarmRate: number;   // % of false pollution emergency triggers (target < 10%)
  winterInversionPerformance: 'Verified Underpredicting without Inversion Correction' | 'Calibrated with Boundary Layer Scaling' | 'Data Deficient';
  lastEvaluatedDate: string;
}

export interface ADFCERegionRecord {
  id: string;
  name: string;
  district: string;
  scope: string;
  country_or_region: string;
  lat: number;
  lng: number;
  elevationM: number;
  macroRegion: GeographicMacroRegion;

  // Operational failover state
  failoverState: OperationalFailoverState;
  observationStatus: ObservationStatus;
  confidenceLevel: ConfidenceLevel;
  confidenceDescription: string;

  // AQI calculations
  aqi_us: number | null;
  aqi_usCategory: string;
  aqi_usVariant: 'success' | 'warning' | 'danger' | 'critical' | 'secondary';
  naqi: number | null;
  naqiCategory: string;
  naqiVariant: 'success' | 'warning' | 'danger' | 'critical' | 'secondary';
  dominantPollutant: string;

  // Prediction interval (uncertainty)
  predictionInterval: {
    low: number;
    high: number;
  } | null;

  // Active Pollutant Concentrations (null in Level U / Total Source Failure)
  pollutants: {
    pm25: number | null;
    pm10: number | null;
    no2: number | null;
    so2: number | null;
    co: number | null; // µg/m³
    o3: number | null;
  };

  // Pollutant-specific fusion breakdown
  pollutantBreakdown: PollutantFusionMetric[];

  // Supporting source adapters
  sources: {
    groundSensorActive: boolean;
    groundSensorCount: number;
    groundSensorName: string | null;
    camsModelActive: boolean;
    geosCfActive: boolean;
    meteorologyActive: boolean;
    satelliteAodActive: boolean;
    activeSourcesList: string[];
    nativeResolution: string;
  };

  // Atmospheric physics & Inversion metrics
  meteorology: TerrainMeteorologyContext;

  // 120-hour forecast trajectory
  forecast: ForecastStep[];

  // Validation metrics associated with this region
  validation: RegionalStatisticalValidation;

  // Timestamps and provenance
  observationTimestamp: string | null;
  modelValidTime: string;
  apiRetrievalTimestamp: string;
  provenanceDisclosure: string;
  isStale: boolean;
}

export interface ADFCEOverviewPayload {
  success: boolean;
  timestamp: string;
  activeScenario?: string;
  meta: {
    totalUnits: number;
    groundSensorsOnline: number;
    locallyCalibratedUnits: number;
    regionalMultiModelUnits: number;
    singleModelUnits: number;
    unavailableUnits: number;
    avgAqiUs: number;
    avgNaqi: number;
    unhealthyUnitsCount: number;
    inversionTrappingSevereCount: number;
    sourcesMonitored: string[];
  };
  validationSummary: RegionalStatisticalValidation[];
  records: ADFCERegionRecord[];
}
