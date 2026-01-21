
import { District } from './types';

export const FP_ELECTRICITY = 2.5; // Primary Energy Factor Portugal
export const FP_GAS = 1.0;

export const CO2_ELECTRICITY = 0.47; // kgCO2/kWh
export const CO2_GAS = 0.20; // kgCO2/kWh

export const DISTRICT_CLIMATE_MAP: Record<District, string> = {
  [District.LISBOA]: 'V1, I1',
  [District.PORTO]: 'V1, I2',
  [District.FARO]: 'V1, I1',
  [District.AVEIRO]: 'V1, I2',
  [District.BEJA]: 'V3, I1',
  [District.BRAGA]: 'V2, I2',
  [District.BRAGANCA]: 'V3, I3',
  [District.CASTELO_BRANCO]: 'V3, I2',
  [District.COIMBRA]: 'V2, I2',
  [District.EVORA]: 'V3, I1',
  [District.GUARDA]: 'V2, I3',
  [District.LEIRIA]: 'V1, I1',
  [District.PORTALEGRE]: 'V3, I2',
  [District.SANTAREM]: 'V2, I1',
  [District.SETUBAL]: 'V1, I1',
  [District.VIANA_DO_CASTELO]: 'V1, I2',
  [District.VILA_REAL]: 'V3, I2',
  [District.VISEU]: 'V2, I2',
  [District.FUNCHAL]: 'V1, I1',
  [District.PONTA_DELGADA]: 'V1, I1',
};

export const ENERGY_LABEL_COLORS: Record<string, string> = {
  'A+': 'bg-emerald-700',
  'A': 'bg-emerald-500',
  'B': 'bg-lime-500',
  'B-': 'bg-yellow-400',
  'C': 'bg-yellow-500',
  'D': 'bg-orange-500',
  'E': 'bg-red-500',
  'F': 'bg-red-700',
};

export const ENERGY_LABEL_TEXT: Record<string, string> = {
  'A+': 'text-white',
  'A': 'text-white',
  'B': 'text-black',
  'B-': 'text-black',
  'C': 'text-black',
  'D': 'text-white',
  'E': 'text-white',
  'F': 'text-white',
};
