
import { AppState, CalculatedMetrics, BuildingType, District, HVACSystem, DHWSystem, ConsumerRow } from '../types';
import { FP_ELECTRICITY, FP_GAS, CO2_ELECTRICITY, CO2_GAS, DISTRICT_CLIMATE_MAP } from '../constants';

export const calculateSCE = (state: AppState): CalculatedMetrics => {
  const { building, envelope, hvac, dhw, lighting, renewables, energyPrices, location, ventilation } = state;
  const area = building.area;
  const totalOccupancy = area / building.occupancy;
  
  // Annual operating hours calculation
  const annualHours = building.hoursPerDay * building.daysPerWeek * 52;
  const operationalFactor = annualHours / 8760;

  // Climate Zone from District
  const climateZone = DISTRICT_CLIMATE_MAP[location] || 'V1, I1';
  const isColder = climateZone.includes('I3') ? 1.4 : climateZone.includes('I2') ? 1.2 : 1.0;
  const isHotter = climateZone.includes('V3') ? 1.4 : climateZone.includes('V2') ? 1.2 : 1.0;

  // --- Ventilation Impact ---
  let ventFactor = 1.0;
  if (ventilation.type === 'Mecânica') {
    if (ventilation.heatRecovery) {
      ventFactor = 1.0 - (ventilation.recoveryEfficiency * 0.85);
    } else {
      ventFactor = 1.1;
    }
  } else {
    if (ventilation.autoRegulatingGrilles) {
      ventFactor = 0.8;
    } else {
      ventFactor = 1.0;
    }
  }

  // 1. Nominal Needs
  const baseInfiltrationLoss = 20;
  const nic = area * (
    (envelope.wallU * 0.4 + envelope.glazingU * 0.2) * 50 + 
    (baseInfiltrationLoss * ventFactor)
  ) * isColder; 
  
  const effectiveG = envelope.gValue * (1 - envelope.solarProtection * 0.5);
  const nvc = area * (
    (envelope.glazingU * effectiveG * 15 + state.otherEquip.efficiency * 5) + 
    (baseInfiltrationLoss * 0.5 * ventFactor)
  ) * isHotter;
  
  const valveReduction = dhw.thermostaticValve ? 0.90 : 1.0;
  const dhwUsageFactor = building.daysPerWeek / 7;
  const dailyDhwKwh = (totalOccupancy * dhw.dailyVolumePerPerson * 1.16 * (60 - 15) * valveReduction) / 1000;
  const yearlyDhwKwh = dailyDhwKwh * 365 * dhwUsageFactor;

  // 2. Systems Consumptions
  const heatingKWh = (nic / hvac.heatingEfficiency) * operationalFactor;
  const coolingKWh = (nvc / hvac.coolingEfficiency) * operationalFactor;
  const dhwKWh = yearlyDhwKwh / dhw.efficiency;
  
  const lightingKWh = (area * lighting.efficiency * annualHours) / 1000;
  const otherKWh = (area * state.otherEquip.efficiency * annualHours) / 1000;
  
  const ventilationFanEnergy = ventilation.type === 'Mecânica' ? (area * 3.0 * operationalFactor) : 0;
  const auxKWh = (area * (state.pumps.efficiency + state.fans.efficiency + state.lifts.efficiency) * operationalFactor) + ventilationFanEnergy;

  // Consumption Fuel Identification
  const heatingFuel = hvac.heatingSystem === HVACSystem.ELECTRIC ? 'ele' : 'gas';
  const dhwFuel = dhw.system === DHWSystem.GAS_HEATER ? 'gas' : 'ele';

  // Total Electrical Consumption for Peak Demand Calculation
  const totalEleKWh = 
    (heatingFuel === 'ele' ? heatingKWh : 0) +
    (dhwFuel === 'ele' ? dhwKWh : 0) +
    coolingKWh + lightingKWh + otherKWh + auxKWh;

  // Peak Power Calculation Logic
  // Peak Electric Demand: Avg consumption per hour * Diversity Factor (approx 1.5)
  const peakElectricDemandKW = annualHours > 0 ? (totalEleKWh / annualHours) * 1.5 : 0;

  // Solar Thermal Peak Logic
  // Standard solar collector peak power is approx 0.7 kW/m2
  const solarThermalInstalledKW = renewables.solarThermalArea * 0.7;
  // Recommended peak capacity for DHW based on average daily load in 5 peak sun hours
  const dailyDhwEnergy = yearlyDhwKwh / 365;
  const recommendedSolarThermalKW = dailyDhwEnergy / 5;

  const grossBuildingConsumptionKWh = heatingKWh + coolingKWh + dhwKWh + lightingKWh + otherKWh + auxKWh;

  // 3. Renewables Production
  const solarThermalProd = renewables.solarThermalArea * 450; 
  const pvProd = renewables.pvPower * 1500; 
  const totalRenewableProduction = solarThermalProd + pvProd;

  const getPrice = (fuel: string) => fuel === 'ele' ? energyPrices.electricity : energyPrices.naturalGas;
  const getFP = (fuel: string) => fuel === 'ele' ? FP_ELECTRICITY : FP_GAS;
  const getCO2 = (fuel: string) => fuel === 'ele' ? CO2_ELECTRICITY : CO2_GAS;

  // Net metrics
  const totalConsumptionKWh = grossBuildingConsumptionKWh - totalRenewableProduction;
  const totalCostEuro = 
    heatingKWh * getPrice(heatingFuel) +
    coolingKWh * getPrice('ele') +
    dhwKWh * getPrice(dhwFuel) +
    (lightingKWh + otherKWh + auxKWh) * energyPrices.electricity -
    (pvProd * energyPrices.electricity + solarThermalProd * getPrice(dhwFuel));

  const renewableSavingsEuro = (pvProd * energyPrices.electricity) + (solarThermalProd * getPrice(dhwFuel));
  const renewableImpactPercent = grossBuildingConsumptionKWh > 0 ? (totalRenewableProduction / grossBuildingConsumptionKWh) * 100 : 0;

  const totalPrimaryEnergy = 
    heatingKWh * getFP(heatingFuel) +
    coolingKWh * getFP('ele') +
    dhwKWh * getFP(dhwFuel) +
    (lightingKWh + otherKWh + auxKWh) * FP_ELECTRICITY -
    (pvProd * FP_ELECTRICITY + solarThermalProd * FP_GAS);

  const ieePrevs = totalPrimaryEnergy / area;
  const ieePrevt = grossBuildingConsumptionKWh / area; 
  const ieeRen = (pvProd + solarThermalProd) * FP_ELECTRICITY / area; 
  const riee = (coolingKWh + lightingKWh + otherKWh + auxKWh + (heatingFuel === 'ele' ? heatingKWh : 0) + (dhwFuel === 'ele' ? dhwKWh : 0) - pvProd) / area;

  const totalCO2 = (
    heatingKWh * getCO2(heatingFuel) +
    coolingKWh * getCO2('ele') +
    dhwKWh * getCO2(dhwFuel) +
    (lightingKWh + otherKWh + auxKWh - pvProd) * CO2_ELECTRICITY
  ) / 1000;

  // Dynamic Reference Values
  let baseRefS = 150; 
  switch(building.type) {
    case BuildingType.OFFICE: baseRefS = 180; break;
    case BuildingType.HOSPITAL: baseRefS = 280; break;
    case BuildingType.HOTEL: baseRefS = 240; break;
    case BuildingType.SCHOOL: baseRefS = 130; break;
    case BuildingType.MALL: baseRefS = 300; break;
    case BuildingType.RESTAURANT: baseRefS = 350; break;
    default: baseRefS = 160;
  }

  const hoursFactor = Math.max(0.6, Math.min(2.0, annualHours / 2500));
  const occupancyFactor = Math.max(0.7, Math.min(1.5, 12 / building.occupancy));
  const ieeRefS = baseRefS * hoursFactor * occupancyFactor;
  const ieeRefT = ieeRefS * (1 / FP_ELECTRICITY) * 1.4;

  const ratio = ieePrevs / ieeRefS;
  let energyClass = 'F';
  if (ratio <= 0.25) energyClass = 'A+';
  else if (ratio <= 0.50) energyClass = 'A';
  else if (ratio <= 0.75) energyClass = 'B';
  else if (ratio <= 1.00) energyClass = 'B-';
  else if (ratio <= 1.50) energyClass = 'C';
  else if (ratio <= 2.00) energyClass = 'D';
  else if (ratio <= 2.50) energyClass = 'E';

  const breakdown: ConsumerRow[] = [
    { name: 'Aquecimento', kwh: heatingKWh, euro: heatingKWh * getPrice(heatingFuel), percent: (heatingKWh / grossBuildingConsumptionKWh) * 100 },
    { name: 'Arrefecimento', kwh: coolingKWh, euro: coolingKWh * energyPrices.electricity, percent: (coolingKWh / grossBuildingConsumptionKWh) * 100 },
    { name: 'AQS', kwh: dhwKWh, euro: dhwKWh * getPrice(dhwFuel), percent: (dhwKWh / grossBuildingConsumptionKWh) * 100 },
    { name: 'Iluminação', kwh: lightingKWh, euro: lightingKWh * energyPrices.electricity, percent: (lightingKWh / grossBuildingConsumptionKWh) * 100 },
    { name: 'Auxiliares', kwh: auxKWh, euro: auxKWh * energyPrices.electricity, percent: (auxKWh / grossBuildingConsumptionKWh) * 100 },
    { name: 'Outros', kwh: otherKWh, euro: otherKWh * energyPrices.electricity, percent: (otherKWh / grossBuildingConsumptionKWh) * 100 },
  ];

  return {
    energyClass,
    riee,
    ieePrevs,
    ieePrevt,
    ieeRefS,
    ieeRefT,
    ieeRen,
    totalConsumptionKWh: Math.max(0, totalConsumptionKWh),
    totalCostEuro: Math.max(0, totalCostEuro),
    totalCO2: Math.max(0, totalCO2),
    heatingNeeds: nic / area,
    coolingNeeds: nvc / area,
    dhwNeeds: yearlyDhwKwh / area,
    totalOccupancy,
    breakdown,
    renewableProductionKWh: totalRenewableProduction,
    renewableSavingsEuro: renewableSavingsEuro,
    renewableImpactPercent: renewableImpactPercent,
    climateZone,
    peakElectricDemandKW,
    solarThermalInstalledKW,
    recommendedSolarThermalKW
  };
};
