
export enum District {
  AVEIRO = 'Aveiro',
  BEJA = 'Beja',
  BRAGA = 'Braga',
  BRAGANCA = 'Bragança',
  CASTELO_BRANCO = 'Castelo Branco',
  COIMBRA = 'Coimbra',
  EVORA = 'Évora',
  FARO = 'Faro',
  GUARDA = 'Guarda',
  LEIRIA = 'Leiria',
  LISBOA = 'Lisboa',
  PORTALEGRE = 'Portalegre',
  PORTO = 'Porto',
  SANTAREM = 'Santarém',
  SETUBAL = 'Setúbal',
  VIANA_DO_CASTELO = 'Viana do Castelo',
  VILA_REAL = 'Vila Real',
  VISEU = 'Viseu',
  FUNCHAL = 'Funchal (Madeira)',
  PONTA_DELGADA = 'Ponta Delgada (Açores)'
}

export enum BuildingType {
  OFFICE = 'Escritórios',
  SCHOOL = 'Escola',
  HOSPITAL = 'Hospital',
  HOTEL = 'Hotel',
  MALL = 'Centro Comercial',
  RESTAURANT = 'Restauração',
  OTHER = 'Outros'
}

export enum HVACSystem {
  CHILLER_BOILER = 'Chiller + Caldeira',
  VRF = 'VRF / VRV',
  SPLIT = 'Multi-Split',
  HEAT_PUMP = 'Bomba de Calor',
  ELECTRIC = 'Elétrico Direto'
}

export enum DHWSystem {
  HEAT_PUMP = 'Bomba de Calor AQS',
  GAS_HEATER = 'Esquentador a Gás',
  ELECTRIC_HEATER = 'Termoacumulador Elétrico',
  SOLAR_THERMAL_SUPPORT = 'Solar Térmico + Apoio'
}

export interface ConsumerRow {
  name: string;
  kwh: number;
  euro: number;
  percent: number;
}

export interface AppState {
  building: {
    type: BuildingType;
    area: number;
    occupancy: number; // m2 per person
    hoursPerDay: number;
    daysPerWeek: number;
  };
  location: District;
  energyPrices: {
    electricity: number;
    naturalGas: number;
  };
  envelope: {
    wallU: number;
    roofU: number;
    floorU: number;
    glazingU: number;
    gValue: number;
    shadingFactor: number;
    solarProtection: number; // 0 to 1
    overhangLength: number;
    exteriorColorReflectivity: number;
  };
  hvac: {
    heatingSystem: HVACSystem;
    coolingSystem: HVACSystem;
    heatingEfficiency: number;
    coolingEfficiency: number;
  };
  dhw: {
    system: DHWSystem;
    efficiency: number;
    dailyVolumePerPerson: number;
    thermostaticValve: boolean;
  };
  ventilation: {
    type: 'Mecânica' | 'Natural';
    efficiency: number; // Specific Fan Power or general efficiency
    heatRecovery: boolean;
    recoveryEfficiency: number; // 0 to 1 (Low to High)
    autoRegulatingGrilles: boolean;
  };
  lighting: {
    type: string;
    efficiency: number;
  };
  pumps: {
    efficiency: number;
  };
  fans: {
    efficiency: number;
  };
  lifts: {
    efficiency: number;
  };
  otherEquip: {
    efficiency: number;
  };
  renewables: {
    solarThermalArea: number;
    solarThermalPower: number;
    pvArea: number;
    pvPower: number;
  };
}

export interface CalculatedMetrics {
  energyClass: string;
  riee: number;
  ieePrevs: number;
  ieePrevt: number;
  ieeRefS: number;
  ieeRefT: number;
  ieeRen: number;
  totalConsumptionKWh: number;
  totalCostEuro: number;
  totalCO2: number;
  heatingNeeds: number;
  coolingNeeds: number;
  dhwNeeds: number;
  totalOccupancy: number;
  breakdown: ConsumerRow[];
  renewableProductionKWh: number;
  renewableSavingsEuro: number;
  renewableImpactPercent: number;
  climateZone: string;
  // Peak Power Metrics
  peakElectricDemandKW: number;
  solarThermalInstalledKW: number;
  recommendedSolarThermalKW: number;
  // Dynamic Limits for Sliders
  maxAllowedPVPower: number;
  maxAllowedSolarThermalArea: number;
}
