// ─── Kashmir EcoWatch Air Quality Intelligence Architecture ─────────────────
// DUAL-TRACK ARCHITECTURE:
// 1. Ground Truth Observation Layer: Physical CAAQMS & Government EPA stations.
// 2. Atmospheric Simulation Layer: 44-Unit Copernicus CAMS & Open-Meteo gridded reanalysis.
// 3. Validation & Ground-to-Model Delta Engine: Computes real-time empirical bias.
// 4. Dual Index Engine: Full support for both Indian NAQI (CPCB) & US EPA AQI standards.

export type VerificationStatus =
  | 'Community Optical Sensor (AirGradient) + CAMS Model Gases'
  | 'Gridded Atmospheric Model (ECMWF CAMS 0.25° ~25 km)'
  | 'Gridded Atmospheric Model (ECMWF CAMS 0.25° (~25 km))'
  | 'External Feed Temporarily Unavailable — Historical Reference Only'
  | 'Official CAAQMS Station'
  | 'Government EPA Station'
  | 'Calibrated Ground Sensor'
  | 'Satellite-Modelled (CAMS)'
  | 'Regional Model Grid'
  | 'Data Deficient';

export type AqiStandard = 'NAQI' | 'US_AQI';

// ─── Reference Air Monitoring Node / Grid Interface (0 KEW Hardware Sensors) ─

export interface GroundStation {
  id: string;
  name: string;
  scope: string;
  country_or_region: string;
  district: string;
  lat: number;
  lng: number;
  station_type:
    | 'Community Optical Sensor (AirGradient) + CAMS Model Gases'
    | 'Gridded Atmospheric Model (ECMWF CAMS 0.25° ~25 km)'
    | 'Gridded Atmospheric Model (ECMWF CAMS 0.25° (~25 km))'
    | 'Official CAAQMS'
    | 'Government EPA'
    | 'Research Sensor';
  operating_authority: string;
  instrument: string;
  reporting_standard: string;
  is_ground_truth: boolean;
}

// ─── Regional Modeled Unit Interface ─────────────────────────────────────────

export interface AirQualityStation {
  id: string;
  name: string;
  scope: string;
  country_or_region: string;
  district: string;
  lat: number;
  lng: number;
  verification_status: VerificationStatus;
  data_source: string;
  model_resolution: string;
}

export interface SensorNodeReading {
  name: string;
  pm25: number;
  pm10: number | null;
  naqi: number | null;
  aqi_us: number | null;
  status: 'active' | 'stale' | 'offline';
  qcFlag?: 'OK' | 'PM25_GT_PM10_INVALID' | 'OPTICAL_SATURATION';
  isNaqiCapped?: boolean;
  isUsExtrapolated?: boolean;
}

// ─── Live Ground Station Record ──────────────────────────────────────────────

export interface GroundStationLiveRecord extends GroundStation {
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  so2: number | null;
  co: number | null;
  o3: number | null;
  naqi: number | null;
  naqiCategory: string;
  naqiVariant: 'success' | 'warning' | 'danger' | 'critical' | 'secondary';
  aqi_us: number | null;
  aqi_usCategory: string;
  aqi_usVariant: 'success' | 'warning' | 'danger' | 'critical' | 'secondary';
  displayAqi: number | null;
  displayCategory: string;
  displayVariant: 'success' | 'warning' | 'danger' | 'critical' | 'secondary';
  dominantPollutant: string | null;
  trend: 'Stable' | 'Rising' | 'Falling' | null;
  observationTimestamp: string;
  lastUpdated: string;
  apiTimestamp: string;
  isStale: boolean;
  status: 'ONLINE' | 'MAINTENANCE' | 'OFFLINE';
  activeSensorCount?: number;
  sensorNodes?: SensorNodeReading[];
  // Scientific Safeguards & Separation of Index Outputs
  groundParticulateAqi?: number | null;
  modelMultiPollutantAqi?: number | null;
  hybridScreeningAqi?: number | null;
  regulatoryAqi?: number | null;
  nowcastPm25?: number | null;
  pm25_24h?: number | null;
  naqi_24h?: number | null;
  aqi_us_24h?: number | null;
  humidity?: number | null;
  humidityWarning?: boolean;
  humidityAdvisory?: string | null;
  sensorSaturationWarning?: boolean;
  sensorQcAdvisory?: string | null;
  cpcbStationStatus?: string;
  methodologyLabel?: string;
  isDataDeficient?: boolean;
  isExtrapolated?: boolean;
  isNaqiCapped?: boolean;
}

// ─── Live Regional Modeled Record ────────────────────────────────────────────

export interface AirQualityLiveRecord extends AirQualityStation {
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  so2: number | null;
  co: number | null;
  o3: number | null;
  naqi: number | null;
  naqiCategory: string;
  naqiVariant: 'success' | 'warning' | 'danger' | 'critical' | 'secondary';
  aqi_us: number | null;
  aqi_usCategory: string;
  aqi_usVariant: 'success' | 'warning' | 'danger' | 'critical' | 'secondary';
  displayAqi: number | null;
  displayCategory: string;
  displayVariant: 'success' | 'warning' | 'danger' | 'critical' | 'secondary';
  dominantPollutant: string | null;
  trend: 'Stable' | 'Rising' | 'Falling' | null;
  lastUpdated: string;
  apiTimestamp: string;
  isStale: boolean;
  modelRunTime: string;
  activeSensorCount?: number;
  sensorNodes?: SensorNodeReading[];
  // Scientific Safeguards & Separation of Index Outputs
  groundParticulateAqi?: number | null;
  modelMultiPollutantAqi?: number | null;
  hybridScreeningAqi?: number | null;
  regulatoryAqi?: number | null;
  nowcastPm25?: number | null;
  pm25_24h?: number | null;
  naqi_24h?: number | null;
  aqi_us_24h?: number | null;
  humidity?: number | null;
  humidityWarning?: boolean;
  humidityAdvisory?: string | null;
  sensorSaturationWarning?: boolean;
  sensorQcAdvisory?: string | null;
  cpcbStationStatus?: string;
  methodologyLabel?: string;
  isDataDeficient?: boolean;
  isExtrapolated?: boolean;
  isNaqiCapped?: boolean;
}

// ─── Model vs Ground Reality Delta (Scientific Validation) ───────────────────

export interface ValidationDelta {
  stationId: string;
  stationName: string;
  district: string;
  groundPm25: number;
  modelPm25: number;
  deltaPm25: number; // Ground - Model
  biasPercent: number; // ((Model - Ground) / Ground) * 100
  groundAqi: number;
  modelAqi: number;
  inversionFactor: 'Severe Trapping' | 'Moderate Stagnation' | 'Normal Dispersion';
  scientificNote: string;
}

// ─── 1. Reference Air Monitoring Nodes (3 Community Optical + 2 CAMS Model Grids; 0 Direct CPCB CAAQMS APIs) ─

export const groundStationsRegistry: GroundStation[] = [
  {
    id: 'GND-SGR-01',
    name: 'Srinagar Community AirGradient Monitor + CAMS Grid',
    scope: 'Kashmir Core',
    country_or_region: 'India — J&K',
    district: 'Srinagar',
    lat: 34.0837,
    lng: 74.7973,
    station_type: 'Community Optical Sensor (AirGradient) + CAMS Model Gases',
    operating_authority: 'AirGradient / BreatheOSS Community Network & ECMWF CAMS (Non-Regulatory; 0 Direct CPCB CAAQMS APIs)',
    instrument: 'Community Optical PM2.5 Nephelometer + ~25 km CAMS Model Gases',
    reporting_standard: 'Non-Regulatory Community Screening (Not Official NAAQS CAAQMS)',
    is_ground_truth: false,
  },
  {
    id: 'GND-JMU-01',
    name: 'Jammu Community AirGradient Monitor + CAMS Grid',
    scope: 'Trans-Divisional',
    country_or_region: 'India — Jammu',
    district: 'Jammu',
    lat: 32.7266,
    lng: 74.8570,
    station_type: 'Community Optical Sensor (AirGradient) + CAMS Model Gases',
    operating_authority: 'AirGradient / BreatheOSS Community Network & ECMWF CAMS (Non-Regulatory; 0 Direct CPCB CAAQMS APIs)',
    instrument: 'Community Optical PM2.5 Nephelometer + ~25 km CAMS Model Gases',
    reporting_standard: 'Non-Regulatory Community Screening (Not Official NAAQS CAAQMS)',
    is_ground_truth: false,
  },
  {
    id: 'GND-LEH-01',
    name: 'Leh Community AirGradient Monitor + CAMS Grid',
    scope: 'Trans-Divisional',
    country_or_region: 'India — Ladakh',
    district: 'Leh',
    lat: 34.1526,
    lng: 77.5771,
    station_type: 'Community Optical Sensor (AirGradient) + CAMS Model Gases',
    operating_authority: 'AirGradient / BreatheOSS Community Network & ECMWF CAMS (Non-Regulatory; 0 Direct CPCB CAAQMS APIs)',
    instrument: 'High-Altitude Community Optical PM2.5 Sensor + ~25 km CAMS Model Gases',
    reporting_standard: 'Non-Regulatory Community Screening (Not Official NAAQS CAAQMS)',
    is_ground_truth: false,
  },
  {
    id: 'GND-MZF-01',
    name: 'Muzaffarabad Regional CAMS Atmospheric Grid Cell',
    scope: 'Transboundary / Extended',
    country_or_region: 'AJK',
    district: 'Muzaffarabad',
    lat: 34.3700,
    lng: 73.4711,
    station_type: 'Gridded Atmospheric Model (ECMWF CAMS 0.25° (~25 km))',
    operating_authority: 'Copernicus Atmosphere Monitoring Service (ECMWF CAMS via Open-Meteo — Zero Ground Sensor Connected)',
    instrument: '0.25° (~25 km) Gridded Atmospheric Reanalysis / Forecast Model',
    reporting_standard: 'Modeled Screening Estimate Only (No In-Situ EPA Ground Telemetry)',
    is_ground_truth: false,
  },
  {
    id: 'GND-GLT-01',
    name: 'Gilgit Regional CAMS Atmospheric Grid Cell',
    scope: 'Transboundary / Extended',
    country_or_region: 'Gilgit-Baltistan',
    district: 'Gilgit',
    lat: 35.9208,
    lng: 74.3144,
    station_type: 'Gridded Atmospheric Model (ECMWF CAMS 0.25° (~25 km))',
    operating_authority: 'Copernicus Atmosphere Monitoring Service (ECMWF CAMS via Open-Meteo — Zero Ground Sensor Connected)',
    instrument: '0.25° (~25 km) Gridded Atmospheric Reanalysis / Forecast Model',
    reporting_standard: 'Modeled Screening Estimate Only (No In-Situ EPA Ground Telemetry)',
    is_ground_truth: false,
  },
];

// ─── 2. 44-Unit Regional Atmospheric Model Grid Registry ─────────────────────

export const airQualityRegistry: AirQualityStation[] = [
  // ─── Kashmir Core (10 Units) ────────────────────────────────────────────────
  { id: 'KC-SGR', name: 'Srinagar Centroid Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Srinagar', lat: 34.0837, lng: 74.7973, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'KC-BDG', name: 'Budgam Basin Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Budgam', lat: 33.9349, lng: 74.6400, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'KC-GDB', name: 'Ganderbal Alpine Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Ganderbal', lat: 34.2262, lng: 74.7748, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'KC-BRM', name: 'Baramulla Gateway Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Baramulla', lat: 34.1990, lng: 74.3636, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'KC-BDP', name: 'Bandipora Wular Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Bandipora', lat: 34.4173, lng: 74.6431, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'KC-KPW', name: 'Kupwara Frontier Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Kupwara', lat: 34.5262, lng: 74.2546, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'KC-ANG', name: 'Anantnag South Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Anantnag', lat: 33.7311, lng: 75.1487, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'KC-KLG', name: 'Kulgam Watershed Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Kulgam', lat: 33.6446, lng: 75.0197, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'KC-PLW', name: 'Pulwama Industrial Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Pulwama', lat: 33.8716, lng: 74.8946, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'KC-SHP', name: 'Shopian Foothills Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Shopian', lat: 33.7172, lng: 74.8343, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },

  // ─── Trans-Divisional (12 Units) ────────────────────────────────────────────
  { id: 'TD-JMU', name: 'Jammu Urban Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Jammu', lat: 32.7266, lng: 74.8570, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TD-SMB', name: 'Samba Plains Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Samba', lat: 32.5624, lng: 75.1199, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TD-KTH', name: 'Kathua Border Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Kathua', lat: 32.3866, lng: 75.5173, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TD-UDH', name: 'Udhampur Transit Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Udhampur', lat: 32.9150, lng: 75.1416, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TD-RSI', name: 'Reasi Chenab Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Reasi', lat: 33.0804, lng: 74.8361, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TD-RJR', name: 'Rajouri Hills Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Rajouri', lat: 33.3773, lng: 74.3152, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TD-PNC', name: 'Poonch Mountain Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Poonch', lat: 33.7670, lng: 74.0921, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TD-DOD', name: 'Doda Valley Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Doda', lat: 33.1457, lng: 75.5480, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TD-KSH', name: 'Kishtwar High-Altitude Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Kishtwar', lat: 33.3136, lng: 75.7673, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TD-RMB', name: 'Ramban Corridor Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Ramban', lat: 33.2428, lng: 75.2357, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TD-LEH', name: 'Leh Cold Desert Grid', scope: 'Trans-Divisional', country_or_region: 'India — Ladakh', district: 'Leh', lat: 34.1526, lng: 77.5771, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TD-KRG', name: 'Kargil Plateau Grid', scope: 'Trans-Divisional', country_or_region: 'India — Ladakh', district: 'Kargil', lat: 34.5539, lng: 76.1349, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },

  // ─── Transboundary / Extended (22 Units) ────────────────────────────────────
  { id: 'TB-MZF', name: 'Muzaffarabad Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Muzaffarabad', lat: 34.3700, lng: 73.4711, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-NLM', name: 'Neelum Valley Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Neelum', lat: 34.5880, lng: 73.9070, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-JHV', name: 'Jhelum Valley Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Jhelum Valley', lat: 34.1830, lng: 73.7500, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-BGH', name: 'Bagh Highlands Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Bagh', lat: 33.9811, lng: 73.7761, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-HVL', name: 'Haveli Ridge Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Haveli', lat: 33.9500, lng: 73.9000, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-PNA', name: 'Poonch AJK Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Poonch AJK', lat: 33.8578, lng: 73.7604, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-SDN', name: 'Sudhnoti Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Sudhnoti', lat: 33.7200, lng: 73.6500, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-KTL', name: 'Kotli Foothills Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Kotli', lat: 33.5156, lng: 73.9019, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-MRP', name: 'Mirpur Reservoir Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Mirpur', lat: 33.1482, lng: 73.7519, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-BHM', name: 'Bhimber Plains Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Bhimber', lat: 32.9747, lng: 74.0789, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-GLT', name: 'Gilgit Basin Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Gilgit', lat: 35.9208, lng: 74.3144, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-SKD', name: 'Skardu Indus Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Skardu', lat: 35.2971, lng: 75.6333, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-HNZ', name: 'Hunza Valley Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Hunza', lat: 36.3167, lng: 74.6500, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-NGR', name: 'Nagar Glacier Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Nagar', lat: 36.2667, lng: 74.7333, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-GHZ', name: 'Ghizer River Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Ghizer', lat: 36.1736, lng: 73.7636, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-GPY', name: 'Gupis-Yasin Alpine Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Gupis-Yasin', lat: 36.2000, lng: 73.4000, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-DMR', name: 'Diamer Chilas Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Diamer', lat: 35.4206, lng: 74.0969, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-AST', name: 'Astore Valley Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Astore', lat: 35.3575, lng: 74.8563, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-SHG', name: 'Shigar Oasis Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Shigar', lat: 35.4306, lng: 75.7364, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-KHR', name: 'Kharmang Gorge Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Kharmang', lat: 34.9400, lng: 76.2167, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-RND', name: 'Roundu Canyon Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Roundu', lat: 35.5400, lng: 75.4500, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
  { id: 'TB-GHN', name: 'Ghanche Karakoram Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Ghanche', lat: 35.1667, lng: 76.3333, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.25° (~25 km)' },
];

// ─── 3. Mathematical AQI Engines ─────────────────────────────────────────────

/**
 * Linear interpolation helper for sub-index calculation
 */
function interpolate(conc: number, cLow: number, cHigh: number, iLow: number, iHigh: number): number {
  if (conc <= cLow) return iLow;
  if (conc >= cHigh) return iHigh;
  return Math.round(((iHigh - iLow) / (cHigh - cLow)) * (conc - cLow) + iLow);
}

/**
 * Official Indian National Air Quality Index (NAQI) calculation
 * Standards set by Central Pollution Control Board (CPCB), Ministry of Environment, Forest & Climate Change.
 * Breakpoints (µg/m³ except CO in mg/m³):
 * Good (0-50), Satisfactory (51-100), Moderate (101-200), Poor (201-300), Very Poor (301-400), Severe (401-500)
 * Note: CPCB requires minimum 3 criteria pollutants with at least one PM (PM2.5 or PM10) for overall NAQI.
 */
export function calculateIndianNAQI(pollutants: {
  pm25?: number | null;
  pm10?: number | null;
  no2?: number | null;
  so2?: number | null;
  co?: number | null; // µg/m³ from API, converted to mg/m³
  o3?: number | null;
}): {
  aqi: number | null;
  dominantPollutant: string | null;
  category: string;
  variant: 'success' | 'warning' | 'danger' | 'critical' | 'secondary';
  isComplete: boolean;
  isCappedAt500: boolean;
  subIndices: { name: string; val: number }[];
} {
  const subIndices: { name: string; val: number }[] = [];
  let isCappedAt500 = false;

  // PM2.5 (24h CPCB IND-AQI standard, µg/m³; Severe 401–500 across 250–380 µg/m³, strictly capped at 500)
  if (pollutants.pm25 != null && !isNaN(pollutants.pm25) && pollutants.pm25 >= 0) {
    const c = pollutants.pm25;
    let idx = 0;
    if (c <= 30) idx = interpolate(c, 0, 30, 0, 50);
    else if (c <= 60) idx = interpolate(c, 30, 60, 51, 100);
    else if (c <= 90) idx = interpolate(c, 60, 90, 101, 200);
    else if (c <= 120) idx = interpolate(c, 90, 120, 201, 300);
    else if (c <= 250) idx = interpolate(c, 120, 250, 301, 400);
    else if (c <= 380) idx = interpolate(c, 250, 380, 401, 500);
    else {
      idx = 500;
      isCappedAt500 = true;
    }
    subIndices.push({ name: 'PM2.5', val: Math.min(500, idx) });
  }

  // PM10 (24h CPCB IND-AQI standard, µg/m³; Severe 401–500 across 430–510 µg/m³, strictly capped at 500)
  if (pollutants.pm10 != null && !isNaN(pollutants.pm10) && pollutants.pm10 >= 0) {
    const c = pollutants.pm10;
    let idx = 0;
    if (c <= 50) idx = interpolate(c, 0, 50, 0, 50);
    else if (c <= 100) idx = interpolate(c, 50, 100, 51, 100);
    else if (c <= 250) idx = interpolate(c, 100, 250, 101, 200);
    else if (c <= 350) idx = interpolate(c, 250, 350, 201, 300);
    else if (c <= 430) idx = interpolate(c, 350, 430, 301, 400);
    else if (c <= 510) idx = interpolate(c, 430, 510, 401, 500);
    else {
      idx = 500;
      isCappedAt500 = true;
    }
    subIndices.push({ name: 'PM10', val: Math.min(500, idx) });
  }

  // NO2 (24h standard, µg/m³, strictly capped at 500)
  if (pollutants.no2 != null && !isNaN(pollutants.no2) && pollutants.no2 >= 0) {
    const c = pollutants.no2;
    let idx = 0;
    if (c <= 40) idx = interpolate(c, 0, 40, 0, 50);
    else if (c <= 80) idx = interpolate(c, 40, 80, 51, 100);
    else if (c <= 180) idx = interpolate(c, 80, 180, 101, 200);
    else if (c <= 280) idx = interpolate(c, 180, 280, 201, 300);
    else if (c <= 400) idx = interpolate(c, 280, 400, 301, 400);
    else if (c <= 500) idx = interpolate(c, 400, 500, 401, 500);
    else {
      idx = 500;
      isCappedAt500 = true;
    }
    subIndices.push({ name: 'NO₂', val: Math.min(500, idx) });
  }

  // SO2 (24h standard, µg/m³, strictly capped at 500)
  if (pollutants.so2 != null && !isNaN(pollutants.so2) && pollutants.so2 >= 0) {
    const c = pollutants.so2;
    let idx = 0;
    if (c <= 40) idx = interpolate(c, 0, 40, 0, 50);
    else if (c <= 80) idx = interpolate(c, 40, 80, 51, 100);
    else if (c <= 380) idx = interpolate(c, 80, 380, 101, 200);
    else if (c <= 800) idx = interpolate(c, 380, 800, 201, 300);
    else if (c <= 1600) idx = interpolate(c, 800, 1600, 301, 400);
    else if (c <= 2000) idx = interpolate(c, 1600, 2000, 401, 500);
    else {
      idx = 500;
      isCappedAt500 = true;
    }
    subIndices.push({ name: 'SO₂', val: Math.min(500, idx) });
  }

  // CO (8h standard, convert µg/m³ to mg/m³, strictly capped at 500)
  if (pollutants.co != null && !isNaN(pollutants.co) && pollutants.co >= 0) {
    const c = pollutants.co / 1000;
    let idx = 0;
    if (c <= 1.0) idx = interpolate(c, 0, 1.0, 0, 50);
    else if (c <= 2.0) idx = interpolate(c, 1.0, 2.0, 51, 100);
    else if (c <= 10.0) idx = interpolate(c, 2.0, 10.0, 101, 200);
    else if (c <= 17.0) idx = interpolate(c, 10.0, 17.0, 201, 300);
    else if (c <= 34.0) idx = interpolate(c, 17.0, 34.0, 301, 400);
    else if (c <= 50.0) idx = interpolate(c, 34.0, 50.0, 401, 500);
    else {
      idx = 500;
      isCappedAt500 = true;
    }
    subIndices.push({ name: 'CO', val: Math.min(500, idx) });
  }

  // O3 (8h standard, µg/m³, strictly capped at 500)
  if (pollutants.o3 != null && !isNaN(pollutants.o3) && pollutants.o3 >= 0) {
    const c = pollutants.o3;
    let idx = 0;
    if (c <= 50) idx = interpolate(c, 0, 50, 0, 50);
    else if (c <= 100) idx = interpolate(c, 50, 100, 51, 100);
    else if (c <= 168) idx = interpolate(c, 100, 168, 101, 200);
    else if (c <= 208) idx = interpolate(c, 168, 208, 201, 300);
    else if (c <= 748) idx = interpolate(c, 208, 748, 301, 400);
    else if (c <= 1000) idx = interpolate(c, 748, 1000, 401, 500);
    else {
      idx = 500;
      isCappedAt500 = true;
    }
    subIndices.push({ name: 'O₃', val: Math.min(500, idx) });
  }

  if (subIndices.length === 0) {
    return {
      aqi: null,
      dominantPollutant: null,
      category: 'Data Deficient',
      variant: 'secondary' as const,
      isComplete: false,
      isCappedAt500: false,
      subIndices: [],
    };
  }

  const hasPm = subIndices.some((s) => s.name === 'PM2.5' || s.name === 'PM10');
  const isComplete = subIndices.length >= 3 && hasPm;

  const maxSub = subIndices.reduce((prev, curr) => (curr.val > prev.val ? curr : prev), subIndices[0]);
  const aqi = Math.min(500, maxSub.val);

  let category = 'Good';
  let variant: 'success' | 'warning' | 'danger' | 'critical' = 'success';

  if (aqi <= 50) {
    category = 'Good';
    variant = 'success';
  } else if (aqi <= 100) {
    category = 'Satisfactory';
    variant = 'success';
  } else if (aqi <= 200) {
    category = 'Moderate';
    variant = 'warning';
  } else if (aqi <= 300) {
    category = 'Poor';
    variant = 'danger';
  } else if (aqi <= 400) {
    category = 'Very Poor';
    variant = 'critical';
  } else {
    category = 'Severe';
    variant = 'critical';
  }

  return { aqi, dominantPollutant: maxSub.name, category, variant, isComplete, isCappedAt500, subIndices };
}

/**
 * Formats an AQI value for public-facing badges:
 * - Null / NaN -> 'N/A'
 * - Exceeds statutory 500 scale (or CPCB capped at 500+) -> '500+'
 * - Within 0–500 -> rounded integer string
 */
export function formatHeadlineAqi(
  aqi: number | null | undefined,
  options?: { isCapped?: boolean }
): string {
  if (aqi == null || isNaN(aqi)) return 'N/A';
  if (aqi > 500 || options?.isCapped) return '500+';
  return String(Math.round(aqi));
}

/**
 * Official CPCB / JKPCC Regulatory Station Infrastructure Status by District
 */
export function getCpcbDistrictStatus(district: string, countryOrRegion?: string): string {
  if (countryOrRegion && !countryOrRegion.toLowerCase().includes('india') && !['Jammu & Kashmir', 'Ladakh'].some(r => countryOrRegion.includes(r))) {
    if (['Muzaffarabad', 'Neelum', 'Jhelum Valley', 'Bagh', 'Haveli', 'Poonch AJK', 'Sudhnoti', 'Kotli', 'Mirpur', 'Bhimber', 'Gilgit', 'Skardu', 'Hunza', 'Nagar', 'Ghizer', 'Gupis-Yasin', 'Diamer', 'Astore', 'Shigar', 'Kharmang', 'Roundu', 'Ghanche'].includes(district)) {
      return 'Outside CPCB Jurisdiction (Transboundary)';
    }
  }
  if (district === 'Srinagar') {
    return 'CPCB CAAQMS Active at Rajbagh (24h Heated BAM — Separate Govt Portal)';
  }
  if (district === 'Jammu' || district === 'Samba') {
    return 'JKPCC Manual NAMP Sampling Only (No Live Automated CPCB CAAQMS)';
  }
  if (district === 'Pulwama') {
    return 'JKPCC Manual NAMP Station at Khunmoh/Khrew (No Live CPCB CAAQMS)';
  }
  return 'No Official CPCB CAAQMS Installed in District';
}

/**
 * US EPA NowCast Algorithm (Conroy 2003 / EPA AirNow Technical Standard)
 * Computes a weighted hourly concentration from up to 12 recent hours of PM data.
 * Places greater weight on recent hours when air quality is changing rapidly.
 *
 * Requirements:
 * 1. Must have valid data for at least 2 of the most recent 3 hours (h1, h2, h3).
 * 2. Missing hours are preserved in their lag positions (w^(hourLag)).
 * 3. Hourly concentrations are truncated to 1 decimal place (0.1 µg/m³).
 * 4. Weight factor w* = max(cMin / cMax, 0.5).
 * 5. Final NowCast concentration truncated to 1 decimal place.
 *
 * @param hourlyHistory Array of consecutive hourly PM concentrations, index 0 being the most recent hour (h1).
 */
export function calculateEpaNowcast(hourlyHistory: (number | null | undefined)[]): {
  nowcastConc: number | null;
  valid: boolean;
  hoursUsed: number;
  weightFactor: number | null;
} {
  if (!hourlyHistory || hourlyHistory.length === 0) {
    return { nowcastConc: null, valid: false, hoursUsed: 0, weightFactor: null };
  }

  // 1. Requirement: At least 2 of the most recent 3 hours (index 0, 1, 2) must be valid
  let recent3ValidCount = 0;
  for (let lag = 0; lag < 3 && lag < hourlyHistory.length; lag++) {
    const val = hourlyHistory[lag];
    if (typeof val === 'number' && !isNaN(val) && val >= 0) {
      recent3ValidCount++;
    }
  }

  if (recent3ValidCount < 2) {
    return {
      nowcastConc: null,
      valid: false,
      hoursUsed: 0,
      weightFactor: null,
    };
  }

  // 2. Scan up to 12 hours, preserving actual hour lag positions
  const maxHours = Math.min(hourlyHistory.length, 12);
  const validEntries: Array<{ lag: number; conc: number }> = [];

  for (let lag = 0; lag < maxHours; lag++) {
    const val = hourlyHistory[lag];
    if (typeof val === 'number' && !isNaN(val) && val >= 0) {
      // EPA Truncation to 1 decimal place
      const truncated = Math.trunc(val * 10) / 10;
      validEntries.push({ lag, conc: truncated });
    }
  }

  if (validEntries.length < 2) {
    return {
      nowcastConc: null,
      valid: false,
      hoursUsed: validEntries.length,
      weightFactor: null,
    };
  }

  // 3. Weighting factor: w* = max(cMin / cMax, 0.5)
  const concs = validEntries.map((e) => e.conc);
  const cMin = Math.min(...concs);
  const cMax = Math.max(...concs);
  const wStar = cMax === 0 ? 1.0 : cMin / cMax;
  const w = Math.max(wStar, 0.5);

  // 4. Weighted Sum preserving actual hourly lag power
  let weightedSum = 0;
  let weightSum = 0;
  for (const entry of validEntries) {
    const weight = Math.pow(w, entry.lag);
    weightedSum += weight * entry.conc;
    weightSum += weight;
  }

  if (weightSum === 0) {
    return { nowcastConc: null, valid: false, hoursUsed: validEntries.length, weightFactor: null };
  }

  // Truncate to 1 decimal place per EPA AirNow standard
  const rawNowcast = weightedSum / weightSum;
  const nowcastConc = Math.trunc(rawNowcast * 10) / 10;

  return {
    nowcastConc,
    valid: true,
    hoursUsed: validEntries.length,
    weightFactor: Number(w.toFixed(3)),
  };
}

/**
 * US EPA 2024 Revised AQI Standard calculation (PM2.5 + PM10)
 * Uses official revised EPA 2024 breakpoints (effective May 6, 2024; 89 FR 16202):
 *   Good:                           0.0 – 9.0 µg/m³   (AQI 0–50)
 *   Moderate:                       9.1 – 35.4 µg/m³  (AQI 51–100)
 *   Unhealthy for Sensitive Groups: 35.5 – 55.4 µg/m³ (AQI 101–150)
 *   Unhealthy:                      55.5 – 125.4 µg/m³ (AQI 151–200)
 *   Very Unhealthy:                 125.5 – 225.4 µg/m³ (AQI 201–300)
 *   Hazardous:                      225.5 – 325.4 µg/m³ (AQI 301–500)
 *   Beyond Standard AQI Scale:      > 325.4 µg/m³ (Linear extrapolation beyond 500)
 *
 * Extrapolation formula:
 *   AQI = round(500 + ((500 - 301) / (325.4 - 225.5)) * (C - 325.4))
 *       = round(500 + (199 / 99.9) * (C - 325.4))
 */
export function calculateUsAqi(
  pm25: number | null | undefined,
  pm10: number | null | undefined
): {
  aqi: number | null;
  category: string;
  variant: 'success' | 'warning' | 'danger' | 'critical' | 'secondary';
  isExtrapolated: boolean;
  pm25SubIndex: number | null;
  pm10SubIndex: number | null;
} {
  let pm25Idx: number | null = null;
  let isExtrapolated = false;

  if (pm25 != null && !isNaN(pm25) && pm25 >= 0) {
    // Truncate PM2.5 to 1 decimal place per EPA guideline
    const c25 = Math.trunc(pm25 * 10) / 10;
    if (c25 <= 9.0) {
      pm25Idx = interpolate(c25, 0.0, 9.0, 0, 50);
    } else if (c25 <= 35.4) {
      pm25Idx = interpolate(c25, 9.1, 35.4, 51, 100);
    } else if (c25 <= 55.4) {
      pm25Idx = interpolate(c25, 35.5, 55.4, 101, 150);
    } else if (c25 <= 125.4) {
      pm25Idx = interpolate(c25, 55.5, 125.4, 151, 200);
    } else if (c25 <= 225.4) {
      pm25Idx = interpolate(c25, 125.5, 225.4, 201, 300);
    } else if (c25 <= 325.4) {
      pm25Idx = interpolate(c25, 225.5, 325.4, 301, 500);
    } else {
      // Linear extrapolation beyond standard AQI 500
      // Slope: (500 - 301) / (325.4 - 225.5) = 199 / 99.9 ≈ 1.991992
      pm25Idx = Math.round(500 + (199 / 99.9) * (c25 - 325.4));
      isExtrapolated = true;
    }
  }

  // PM10 US EPA Breakpoints (µg/m³, 24-hour integer truncation)
  let pm10Idx: number | null = null;
  if (pm10 != null && !isNaN(pm10) && pm10 >= 0) {
    const c10 = Math.floor(pm10);
    if (c10 <= 54) pm10Idx = interpolate(c10, 0, 54, 0, 50);
    else if (c10 <= 154) pm10Idx = interpolate(c10, 55, 154, 51, 100);
    else if (c10 <= 254) pm10Idx = interpolate(c10, 155, 254, 101, 150);
    else if (c10 <= 354) pm10Idx = interpolate(c10, 255, 354, 151, 200);
    else if (c10 <= 424) pm10Idx = interpolate(c10, 355, 424, 201, 300);
    else if (c10 <= 504) pm10Idx = interpolate(c10, 425, 504, 301, 400);
    else if (c10 <= 604) pm10Idx = interpolate(c10, 505, 604, 401, 500);
    else {
      pm10Idx = Math.round(500 + ((500 - 401) / (604 - 505)) * (c10 - 604));
      isExtrapolated = true;
    }
  }

  const validIndices = [pm25Idx, pm10Idx].filter((v): v is number => v !== null);
  if (validIndices.length === 0) {
    return {
      aqi: null,
      category: 'Data Deficient',
      variant: 'secondary',
      isExtrapolated: false,
      pm25SubIndex: null,
      pm10SubIndex: null,
    };
  }

  const finalAqi = Math.max(...validIndices);

  let category = 'Good';
  let variant: 'success' | 'warning' | 'danger' | 'critical' | 'secondary' = 'success';

  if (finalAqi <= 50) {
    category = 'Good';
    variant = 'success';
  } else if (finalAqi <= 100) {
    category = 'Moderate';
    variant = 'warning';
  } else if (finalAqi <= 150) {
    category = 'Unhealthy for Sensitive Groups';
    variant = 'warning';
  } else if (finalAqi <= 200) {
    category = 'Unhealthy';
    variant = 'danger';
  } else if (finalAqi <= 300) {
    category = 'Very Unhealthy';
    variant = 'critical';
  } else {
    category = 'Hazardous';
    variant = 'critical';
  }

  return {
    aqi: finalAqi,
    category,
    variant,
    isExtrapolated,
    pm25SubIndex: pm25Idx,
    pm10SubIndex: pm10Idx,
  };
}

// ─── 4. Initial Baseline Snapshot (Strict Data Integrity — Zero Synthetic Fallback) ──
// Audited per Remediation Directive: Never publishes fabricated or static estimated pollution
// concentrations. During complete upstream outages, all units are explicitly marked 'Data Deficient'.

const DATA_DEFICIENT_NOTICE = 'Data Unavailable — External Telemetry Feeds Offline';

export function getInitialAirQualitySnapshot(): {
  groundStations: GroundStationLiveRecord[];
  regionalUnits: AirQualityLiveRecord[];
  validationDeltas: ValidationDelta[];
  avgNaqi: number | null;
  avgUsAqi: number | null;
  unhealthyCount: number;
  lastUpdated: string;
} {
  const groundStations: GroundStationLiveRecord[] = groundStationsRegistry.map((s) => ({
    ...s,
    is_ground_truth: false,
    pm25: null,
    pm10: null,
    no2: null,
    so2: null,
    co: null,
    o3: null,
    naqi: null,
    naqiCategory: 'Data Unavailable',
    naqiVariant: 'secondary' as const,
    aqi_us: null,
    aqi_usCategory: 'Data Unavailable',
    aqi_usVariant: 'secondary' as const,
    displayAqi: null,
    displayCategory: 'Data Unavailable',
    displayVariant: 'secondary' as const,
    dominantPollutant: null,
    trend: null,
    observationTimestamp: '',
    lastUpdated: DATA_DEFICIENT_NOTICE,
    apiTimestamp: '',
    isStale: true,
    status: 'OFFLINE',
    isDataDeficient: true,
    groundParticulateAqi: null,
    modelMultiPollutantAqi: null,
    hybridScreeningAqi: null,
    regulatoryAqi: null,
    nowcastPm25: null,
    humidity: null,
    humidityWarning: false,
    humidityAdvisory: null,
    methodologyLabel: 'Data Deficient',
    isExtrapolated: false,
  }));

  const regionalUnits: AirQualityLiveRecord[] = airQualityRegistry.map((unit) => ({
    ...unit,
    verification_status: 'Data Deficient',
    pm25: null,
    pm10: null,
    no2: null,
    so2: null,
    co: null,
    o3: null,
    naqi: null,
    naqiCategory: 'Data Unavailable',
    naqiVariant: 'secondary' as const,
    aqi_us: null,
    aqi_usCategory: 'Data Unavailable',
    aqi_usVariant: 'secondary' as const,
    displayAqi: null,
    displayCategory: 'Data Unavailable',
    displayVariant: 'secondary' as const,
    dominantPollutant: null,
    trend: null,
    lastUpdated: DATA_DEFICIENT_NOTICE,
    apiTimestamp: '',
    isStale: true,
    modelRunTime: 'Telemetry Feeds Unavailable',
    isDataDeficient: true,
    groundParticulateAqi: null,
    modelMultiPollutantAqi: null,
    hybridScreeningAqi: null,
    regulatoryAqi: null,
    nowcastPm25: null,
    humidity: null,
    humidityWarning: false,
    humidityAdvisory: null,
    methodologyLabel: 'Data Deficient',
    isExtrapolated: false,
  }));

  return {
    groundStations,
    regionalUnits,
    validationDeltas: [],
    avgNaqi: null,
    avgUsAqi: null,
    unhealthyCount: 0,
    lastUpdated: DATA_DEFICIENT_NOTICE,
  };
}

// ─── AQI Category & Variant Helpers ──────────────────────────────────────────

export type AqiCategory = 'Good' | 'Moderate' | 'Unhealthy for Sensitive Groups' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous' | 'Data Deficient';

export function getAqiCategory(aqi: number | null | undefined): AqiCategory {
  if (aqi == null || isNaN(aqi)) return 'Data Deficient';
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

export function getAqiVariant(aqi: number | null | undefined): 'success' | 'warning' | 'danger' | 'critical' | 'secondary' {
  if (aqi == null || isNaN(aqi)) return 'secondary';
  if (aqi <= 50) return 'success';
  if (aqi <= 100) return 'warning';
  if (aqi <= 200) return 'danger';
  return 'critical';
}

export function getVerificationBadgeVariant(status: string): 'success' | 'info' | 'warning' | 'default' {
  switch (status) {
    case 'Official CAAQMS Station':
    case 'Official Station Verified':
    case 'Government EPA Station':
    case 'API Live':
      return 'success';
    case 'Community Optical Sensor (AirGradient) + CAMS Model Gases':
    case 'Calibrated Ground Sensor':
    case 'Public Sensor Verified':
      return 'info';
    case 'Gridded Atmospheric Model (ECMWF CAMS 0.25° (~25 km))':
    case 'Satellite-Modelled (CAMS)':
    case 'Satellite-Modelled':
    case 'Regional Model Grid':
      return 'warning';
    case 'External Feed Temporarily Unavailable — Historical Reference Only':
    case 'Data Deficient':
    default:
      return 'default';
  }
}

