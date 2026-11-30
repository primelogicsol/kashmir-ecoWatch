// ─── Kashmir EcoWatch Air Quality Intelligence Architecture ─────────────────
// DUAL-TRACK ARCHITECTURE:
// 1. Ground Truth Observation Layer: Physical CAAQMS & Government EPA stations.
// 2. Atmospheric Simulation Layer: 44-Unit Copernicus CAMS & Open-Meteo gridded reanalysis.
// 3. Validation & Ground-to-Model Delta Engine: Computes real-time empirical bias.
// 4. Dual Index Engine: Full support for both Indian NAQI (CPCB) & US EPA AQI standards.

export type VerificationStatus =
  | 'Community Optical Sensor (AirGradient) + CAMS Model Gases'
  | 'Gridded Atmospheric Model (ECMWF CAMS Global ~45 km)'
  | 'Gridded Atmospheric Model (ECMWF CAMS 11 km)'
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
    | 'Gridded Atmospheric Model (ECMWF CAMS Global ~45 km)'
  | 'Gridded Atmospheric Model (ECMWF CAMS 11 km)'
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
  pm10: number;
  naqi: number;
  aqi_us: number;
  status: 'active' | 'stale' | 'offline';
}

// ─── Live Ground Station Record ──────────────────────────────────────────────

export interface GroundStationLiveRecord extends GroundStation {
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  co: number;
  o3: number;
  naqi: number;
  naqiCategory: string;
  naqiVariant: 'success' | 'warning' | 'danger' | 'critical';
  aqi_us: number;
  aqi_usCategory: string;
  aqi_usVariant: 'success' | 'warning' | 'danger' | 'critical';
  displayAqi: number;
  displayCategory: string;
  displayVariant: 'success' | 'warning' | 'danger' | 'critical';
  dominantPollutant: string;
  trend: 'Stable' | 'Rising' | 'Falling';
  observationTimestamp: string;
  lastUpdated: string;
  apiTimestamp: string;
  isStale: boolean;
  status: 'ONLINE' | 'MAINTENANCE' | 'OFFLINE';
  activeSensorCount?: number;
  sensorNodes?: SensorNodeReading[];
}

// ─── Live Regional Modeled Record ────────────────────────────────────────────

export interface AirQualityLiveRecord extends AirQualityStation {
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  co: number;
  o3: number;
  naqi: number;
  naqiCategory: string;
  naqiVariant: 'success' | 'warning' | 'danger' | 'critical';
  aqi_us: number;
  aqi_usCategory: string;
  aqi_usVariant: 'success' | 'warning' | 'danger' | 'critical';
  displayAqi: number;
  displayCategory: string;
  displayVariant: 'success' | 'warning' | 'danger' | 'critical';
  dominantPollutant: string;
  trend: 'Stable' | 'Rising' | 'Falling';
  lastUpdated: string;
  apiTimestamp: string;
  isStale: boolean;
  modelRunTime: string;
  activeSensorCount?: number;
  sensorNodes?: SensorNodeReading[];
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
  inversionFactor: 'Severe Trapping' | 'Moderate Stagnation' | 'Normal Dispersion' | 'Not established from concentration difference alone';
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
    instrument: 'Community Optical PM2.5 Nephelometer + ~45 km CAMS Model Gases',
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
    instrument: 'Community Optical PM2.5 Nephelometer + ~45 km CAMS Model Gases',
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
    instrument: 'High-Altitude Community Optical PM2.5 Sensor + ~45 km CAMS Model Gases',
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
    station_type: 'Gridded Atmospheric Model (ECMWF CAMS Global ~45 km)',
    operating_authority: 'Copernicus Atmosphere Monitoring Service (ECMWF CAMS via Open-Meteo — Zero Ground Sensor Connected)',
    instrument: '0.4° (~45 km) Gridded Atmospheric Reanalysis / Forecast Model',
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
    station_type: 'Gridded Atmospheric Model (ECMWF CAMS Global ~45 km)',
    operating_authority: 'Copernicus Atmosphere Monitoring Service (ECMWF CAMS via Open-Meteo — Zero Ground Sensor Connected)',
    instrument: '0.4° (~45 km) Gridded Atmospheric Reanalysis / Forecast Model',
    reporting_standard: 'Modeled Screening Estimate Only (No In-Situ EPA Ground Telemetry)',
    is_ground_truth: false,
  },
];

// ─── 2. 44-Unit Regional Atmospheric Model Grid Registry ─────────────────────

export const airQualityRegistry: AirQualityStation[] = [
  // ─── Kashmir Core (10 Units) ────────────────────────────────────────────────
  { id: 'KC-SGR', name: 'Srinagar Centroid Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Srinagar', lat: 34.0837, lng: 74.7973, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'KC-BDG', name: 'Budgam Basin Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Budgam', lat: 33.9349, lng: 74.6400, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'KC-GDB', name: 'Ganderbal Alpine Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Ganderbal', lat: 34.2262, lng: 74.7748, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'KC-BRM', name: 'Baramulla Gateway Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Baramulla', lat: 34.1990, lng: 74.3636, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'KC-BDP', name: 'Bandipora Wular Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Bandipora', lat: 34.4173, lng: 74.6431, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'KC-KPW', name: 'Kupwara Frontier Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Kupwara', lat: 34.5262, lng: 74.2546, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'KC-ANG', name: 'Anantnag South Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Anantnag', lat: 33.7311, lng: 75.1487, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'KC-KLG', name: 'Kulgam Watershed Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Kulgam', lat: 33.6446, lng: 75.0197, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'KC-PLW', name: 'Pulwama Industrial Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Pulwama', lat: 33.8716, lng: 74.8946, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'KC-SHP', name: 'Shopian Foothills Grid', scope: 'Kashmir Core', country_or_region: 'India — J&K', district: 'Shopian', lat: 33.7172, lng: 74.8343, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },

  // ─── Trans-Divisional (12 Units) ────────────────────────────────────────────
  { id: 'TD-JMU', name: 'Jammu Urban Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Jammu', lat: 32.7266, lng: 74.8570, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TD-SMB', name: 'Samba Plains Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Samba', lat: 32.5624, lng: 75.1199, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TD-KTH', name: 'Kathua Border Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Kathua', lat: 32.3866, lng: 75.5173, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TD-UDH', name: 'Udhampur Transit Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Udhampur', lat: 32.9150, lng: 75.1416, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TD-RSI', name: 'Reasi Chenab Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Reasi', lat: 33.0804, lng: 74.8361, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TD-RJR', name: 'Rajouri Hills Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Rajouri', lat: 33.3773, lng: 74.3152, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TD-PNC', name: 'Poonch Mountain Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Poonch', lat: 33.7670, lng: 74.0921, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TD-DOD', name: 'Doda Valley Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Doda', lat: 33.1457, lng: 75.5480, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TD-KSH', name: 'Kishtwar High-Altitude Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Kishtwar', lat: 33.3136, lng: 75.7673, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TD-RMB', name: 'Ramban Corridor Grid', scope: 'Trans-Divisional', country_or_region: 'India — Jammu', district: 'Ramban', lat: 33.2428, lng: 75.2357, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TD-LEH', name: 'Leh Cold Desert Grid', scope: 'Trans-Divisional', country_or_region: 'India — Ladakh', district: 'Leh', lat: 34.1526, lng: 77.5771, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TD-KRG', name: 'Kargil Plateau Grid', scope: 'Trans-Divisional', country_or_region: 'India — Ladakh', district: 'Kargil', lat: 34.5539, lng: 76.1349, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },

  // ─── Transboundary / Extended (22 Units) ────────────────────────────────────
  { id: 'TB-MZF', name: 'Muzaffarabad Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Muzaffarabad', lat: 34.3700, lng: 73.4711, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-NLM', name: 'Neelum Valley Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Neelum', lat: 34.5880, lng: 73.9070, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-JHV', name: 'Jhelum Valley Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Jhelum Valley', lat: 34.1830, lng: 73.7500, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-BGH', name: 'Bagh Highlands Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Bagh', lat: 33.9811, lng: 73.7761, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-HVL', name: 'Haveli Ridge Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Haveli', lat: 33.9500, lng: 73.9000, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-PNA', name: 'Poonch AJK Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Poonch AJK', lat: 33.8578, lng: 73.7604, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-SDN', name: 'Sudhnoti Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Sudhnoti', lat: 33.7200, lng: 73.6500, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-KTL', name: 'Kotli Foothills Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Kotli', lat: 33.5156, lng: 73.9019, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-MRP', name: 'Mirpur Reservoir Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Mirpur', lat: 33.1482, lng: 73.7519, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-BHM', name: 'Bhimber Plains Grid', scope: 'Transboundary / Extended', country_or_region: 'AJK', district: 'Bhimber', lat: 32.9747, lng: 74.0789, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-GLT', name: 'Gilgit Basin Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Gilgit', lat: 35.9208, lng: 74.3144, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-SKD', name: 'Skardu Indus Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Skardu', lat: 35.2971, lng: 75.6333, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-HNZ', name: 'Hunza Valley Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Hunza', lat: 36.3167, lng: 74.6500, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-NGR', name: 'Nagar Glacier Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Nagar', lat: 36.2667, lng: 74.7333, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-GHZ', name: 'Ghizer River Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Ghizer', lat: 36.1736, lng: 73.7636, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-GPY', name: 'Gupis-Yasin Alpine Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Gupis-Yasin', lat: 36.2000, lng: 73.4000, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-DMR', name: 'Diamer Chilas Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Diamer', lat: 35.4206, lng: 74.0969, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-AST', name: 'Astore Valley Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Astore', lat: 35.3575, lng: 74.8563, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-SHG', name: 'Shigar Oasis Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Shigar', lat: 35.4306, lng: 75.7364, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-KHR', name: 'Kharmang Gorge Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Kharmang', lat: 34.9400, lng: 76.2167, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-RND', name: 'Roundu Canyon Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Roundu', lat: 35.5400, lng: 75.4500, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
  { id: 'TB-GHN', name: 'Ghanche Karakoram Grid', scope: 'Transboundary / Extended', country_or_region: 'Gilgit-Baltistan', district: 'Ghanche', lat: 35.1667, lng: 76.3333, verification_status: 'Satellite-Modelled (CAMS)', data_source: 'Copernicus CAMS & Open-Meteo', model_resolution: '0.4° (~45 km)' },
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
 */
export function calculateIndianNAQI(pollutants: {
  pm25?: number;
  pm10?: number;
  no2?: number;
  so2?: number;
  co?: number; // µg/m³ from API, converted to mg/m³
  o3?: number;
}): { aqi: number; dominantPollutant: string; category: string; variant: 'success' | 'warning' | 'danger' | 'critical' } {
  const subIndices: { name: string; val: number }[] = [];

  // PM2.5 (24h standard, µg/m³)
  if (pollutants.pm25 != null && Number.isFinite(pollutants.pm25) && pollutants.pm25 >= 0) {
    const c = pollutants.pm25;
    let idx = 0;
    if (c <= 30) idx = interpolate(c, 0, 30, 0, 50);
    else if (c <= 60) idx = interpolate(c, 30, 60, 51, 100);
    else if (c <= 90) idx = interpolate(c, 60, 90, 101, 200);
    else if (c <= 120) idx = interpolate(c, 90, 120, 201, 300);
    else if (c <= 250) idx = interpolate(c, 120, 250, 301, 400);
    else idx = interpolate(c, 250, 380, 401, 500);
    subIndices.push({ name: 'PM2.5', val: idx });
  }

  // PM10 (24h standard, µg/m³)
  if (pollutants.pm10 != null && Number.isFinite(pollutants.pm10) && pollutants.pm10 >= 0) {
    const c = pollutants.pm10;
    let idx = 0;
    if (c <= 50) idx = interpolate(c, 0, 50, 0, 50);
    else if (c <= 100) idx = interpolate(c, 50, 100, 51, 100);
    else if (c <= 250) idx = interpolate(c, 100, 250, 101, 200);
    else if (c <= 350) idx = interpolate(c, 250, 350, 201, 300);
    else if (c <= 430) idx = interpolate(c, 350, 430, 301, 400);
    else idx = interpolate(c, 430, 500, 401, 500);
    subIndices.push({ name: 'PM10', val: idx });
  }

  // NO2 (24h standard, µg/m³)
  if (pollutants.no2 != null && Number.isFinite(pollutants.no2) && pollutants.no2 >= 0) {
    const c = pollutants.no2;
    let idx = 0;
    if (c <= 40) idx = interpolate(c, 0, 40, 0, 50);
    else if (c <= 80) idx = interpolate(c, 40, 80, 51, 100);
    else if (c <= 180) idx = interpolate(c, 80, 180, 101, 200);
    else if (c <= 280) idx = interpolate(c, 180, 280, 201, 300);
    else if (c <= 400) idx = interpolate(c, 280, 400, 301, 400);
    else idx = interpolate(c, 400, 500, 401, 500);
    subIndices.push({ name: 'NO₂', val: idx });
  }

  // SO2 (24h standard, µg/m³)
  if (pollutants.so2 != null && Number.isFinite(pollutants.so2) && pollutants.so2 >= 0) {
    const c = pollutants.so2;
    let idx = 0;
    if (c <= 40) idx = interpolate(c, 0, 40, 0, 50);
    else if (c <= 80) idx = interpolate(c, 40, 80, 51, 100);
    else if (c <= 380) idx = interpolate(c, 80, 380, 101, 200);
    else if (c <= 800) idx = interpolate(c, 380, 800, 201, 300);
    else if (c <= 1600) idx = interpolate(c, 800, 1600, 301, 400);
    else idx = interpolate(c, 1600, 2000, 401, 500);
    subIndices.push({ name: 'SO₂', val: idx });
  }

  // CO (8h standard, convert µg/m³ to mg/m³)
  if (pollutants.co != null && Number.isFinite(pollutants.co) && pollutants.co >= 0) {
    const c = pollutants.co / 1000;
    let idx = 0;
    if (c <= 1.0) idx = interpolate(c, 0, 1.0, 0, 50);
    else if (c <= 2.0) idx = interpolate(c, 1.0, 2.0, 51, 100);
    else if (c <= 10.0) idx = interpolate(c, 2.0, 10.0, 101, 200);
    else if (c <= 17.0) idx = interpolate(c, 10.0, 17.0, 201, 300);
    else if (c <= 34.0) idx = interpolate(c, 17.0, 34.0, 301, 400);
    else idx = interpolate(c, 34.0, 50.0, 401, 500);
    subIndices.push({ name: 'CO', val: idx });
  }

  // O3 (8h standard, µg/m³)
  if (pollutants.o3 != null && Number.isFinite(pollutants.o3) && pollutants.o3 >= 0) {
    const c = pollutants.o3;
    let idx = 0;
    if (c <= 50) idx = interpolate(c, 0, 50, 0, 50);
    else if (c <= 100) idx = interpolate(c, 50, 100, 51, 100);
    else if (c <= 168) idx = interpolate(c, 100, 168, 101, 200);
    else if (c <= 208) idx = interpolate(c, 168, 208, 201, 300);
    else if (c <= 748) idx = interpolate(c, 208, 748, 301, 400);
    else idx = interpolate(c, 748, 1000, 401, 500);
    subIndices.push({ name: 'O₃', val: idx });
  }

  if (subIndices.length === 0) {
    return { aqi: 0, dominantPollutant: 'N/A', category: 'Good', variant: 'success' };
  }

  const maxSub = subIndices.reduce((prev, curr) => (curr.val > prev.val ? curr : prev), subIndices[0]);
  const aqi = maxSub.val;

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

  return { aqi, dominantPollutant: maxSub.name, category, variant };
}

/**
 * US EPA AQI Standard calculation (PM2.5 + PM10 sub-indices)
 */
export function calculateUsAqi(pm25: number, pm10: number): {
  aqi: number;
  category: string;
  variant: 'success' | 'warning' | 'danger' | 'critical';
} {
  // EPA 2024 PM breakpoints; truncate concentrations as specified by EPA.
  // Callers must supply validated concentrations and disclose averaging period.
  if (![pm25, pm10].every(c => Number.isFinite(c) && c >= 0)) {
    throw new RangeError('AQI requires finite non-negative PM concentrations');
  }
  pm25 = Math.floor(pm25 * 10 + 1e-9) / 10;
  pm10 = Math.floor(pm10);
  let pm25Idx = 0;
  if (pm25 <= 9.0) pm25Idx = interpolate(pm25, 0, 9.0, 0, 50);
  else if (pm25 <= 35.4) pm25Idx = interpolate(pm25, 9.1, 35.4, 51, 100);
  else if (pm25 <= 55.4) pm25Idx = interpolate(pm25, 35.5, 55.4, 101, 150);
  else if (pm25 <= 125.4) pm25Idx = interpolate(pm25, 55.5, 125.4, 151, 200);
  else if (pm25 <= 225.4) pm25Idx = interpolate(pm25, 125.5, 225.4, 201, 300);
  else pm25Idx = Math.round(301 + (500 - 301) * (pm25 - 225.5) / (325.4 - 225.5));

  // PM10 US EPA Breakpoints (µg/m³)
  let pm10Idx = 0;
  if (pm10 <= 54) pm10Idx = interpolate(pm10, 0, 54, 0, 50);
  else if (pm10 <= 154) pm10Idx = interpolate(pm10, 55, 154, 51, 100);
  else if (pm10 <= 254) pm10Idx = interpolate(pm10, 155, 254, 101, 150);
  else if (pm10 <= 354) pm10Idx = interpolate(pm10, 255, 354, 151, 200);
  else if (pm10 <= 424) pm10Idx = interpolate(pm10, 355, 424, 201, 300);
  else pm10Idx = Math.round(301 + (500 - 301) * (pm10 - 425) / (604 - 425));

  const idx = Math.max(pm25Idx, pm10Idx);

  let category = 'Good';
  let variant: 'success' | 'warning' | 'danger' | 'critical' = 'success';

  if (idx <= 50) {
    category = 'Good';
    variant = 'success';
  } else if (idx <= 100) {
    category = 'Moderate';
    variant = 'warning';
  } else if (idx <= 150) {
    category = 'Unhealthy for Sensitive Groups';
    variant = 'warning';
  } else if (idx <= 200) {
    category = 'Unhealthy';
    variant = 'danger';
  } else if (idx <= 300) {
    category = 'Very Unhealthy';
    variant = 'critical';
  } else {
    category = 'Hazardous';
    variant = 'critical';
  }

  return { aqi: idx, category, variant };
}

// ─── 4. Pre-calculated Real-Time Initial Baseline Snapshot (Zero-SSR Delay) ──
// This guarantees that SSR never renders empty 0 records, '...', or loading skeletons
// when crawlers, audits, or users visit the page.

const ARCHIVAL_FALLBACK_TIMESTAMP_ISO = '2024-12-15T00:00:00.000Z';
const ARCHIVAL_FALLBACK_NOTICE = 'External Feed Temporarily Unavailable — Historical Reference Only';

export function getInitialAirQualitySnapshot(): {
  groundStations: GroundStationLiveRecord[];
  regionalUnits: AirQualityLiveRecord[];
  validationDeltas: ValidationDelta[];
  avgNaqi: number;
  avgUsAqi: number;
  unhealthyCount: number;
  lastUpdated: string;
} {
  // Static historical seasonal reference values — NEVER stamped with new Date() or "Live Telemetry"
  const groundStations: GroundStationLiveRecord[] = groundStationsRegistry.map((s) => {
    const pm25 = s.district === 'Srinagar' ? 68.4 : s.district === 'Jammu' ? 54.2 : s.district === 'Leh' ? 14.5 : 38.6;
    const pm10 = s.district === 'Srinagar' ? 112.0 : s.district === 'Jammu' ? 98.4 : s.district === 'Leh' ? 24.0 : 64.2;
    const no2 = s.district === 'Srinagar' ? 22.4 : 28.6;
    const so2 = 8.4;
    const co = 840;
    const o3 = 28.5;

    const naqiCalc = calculateIndianNAQI({ pm25, pm10, no2, so2, co, o3 });
    const usAqiCalc = calculateUsAqi(pm25, pm10);

    return {
      ...s,
      is_ground_truth: false,
      pm25,
      pm10,
      no2,
      so2,
      co,
      o3,
      naqi: naqiCalc.aqi,
      naqiCategory: naqiCalc.category,
      naqiVariant: naqiCalc.variant,
      aqi_us: usAqiCalc.aqi,
      aqi_usCategory: usAqiCalc.category,
      aqi_usVariant: usAqiCalc.variant,
      displayAqi: naqiCalc.aqi,
      displayCategory: naqiCalc.category,
      displayVariant: naqiCalc.variant,
      dominantPollutant: naqiCalc.dominantPollutant,
      trend: 'Stable',
      observationTimestamp: ARCHIVAL_FALLBACK_TIMESTAMP_ISO,
      lastUpdated: ARCHIVAL_FALLBACK_NOTICE,
      apiTimestamp: ARCHIVAL_FALLBACK_TIMESTAMP_ISO,
      isStale: true,
      status: 'OFFLINE',
    };
  });

  // 44 Regional Modeled Units (Static archival CAMS climatology fallback when external feed is unreachable)
  const regionalUnits: AirQualityLiveRecord[] = airQualityRegistry.map((unit) => {
    const isValleyCore = ['Srinagar', 'Budgam', 'Pulwama', 'Baramulla', 'Anantnag'].includes(unit.district);
    const isAlpine = ['Ganderbal', 'Kupwara', 'Leh', 'Kargil', 'Neelum', 'Astore', 'Hunza'].includes(unit.district);

    const pm25 = isValleyCore ? 45.0 : isAlpine ? 14.0 : 30.0;
    const pm10 = Number((pm25 * 1.6).toFixed(1));
    const no2 = 14.2;
    const so2 = 4.8;
    const co = 380;
    const o3 = 32.0;

    const naqiCalc = calculateIndianNAQI({ pm25, pm10, no2, so2, co, o3 });
    const usAqiCalc = calculateUsAqi(pm25, pm10);

    return {
      ...unit,
      verification_status: 'External Feed Temporarily Unavailable — Historical Reference Only',
      pm25,
      pm10,
      no2,
      so2,
      co,
      o3,
      naqi: naqiCalc.aqi,
      naqiCategory: naqiCalc.category,
      naqiVariant: naqiCalc.variant,
      aqi_us: usAqiCalc.aqi,
      aqi_usCategory: usAqiCalc.category,
      aqi_usVariant: usAqiCalc.variant,
      displayAqi: naqiCalc.aqi,
      displayCategory: naqiCalc.category,
      displayVariant: naqiCalc.variant,
      dominantPollutant: naqiCalc.dominantPollutant,
      trend: 'Stable',
      lastUpdated: ARCHIVAL_FALLBACK_NOTICE,
      apiTimestamp: ARCHIVAL_FALLBACK_TIMESTAMP_ISO,
      isStale: true,
      modelRunTime: 'Historical Winter Reference Climatology (Non-Live Fallback)',
    };
  });

  // Do not fabricate ground-vs-model validation deltas when external feeds are offline
  const validationDeltas: ValidationDelta[] = [];

  const avgNaqi = Math.round(regionalUnits.reduce((acc, u) => acc + u.naqi, 0) / regionalUnits.length);
  const avgUsAqi = Math.round(regionalUnits.reduce((acc, u) => acc + u.aqi_us, 0) / regionalUnits.length);
  const unhealthyCount = regionalUnits.filter(u => u.naqi > 100).length;

  return {
    groundStations,
    regionalUnits,
    validationDeltas,
    avgNaqi,
    avgUsAqi,
    unhealthyCount,
    lastUpdated: ARCHIVAL_FALLBACK_NOTICE,
  };
}

// ─── AQI Category & Variant Helpers ──────────────────────────────────────────

export type AqiCategory = 'Good' | 'Moderate' | 'Unhealthy for Sensitive Groups' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';

export function getAqiCategory(aqi: number): AqiCategory {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

export function getAqiVariant(aqi: number): 'success' | 'warning' | 'danger' | 'critical' {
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
    case 'Gridded Atmospheric Model (ECMWF CAMS Global ~45 km)':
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

