
import { AppState, CalculatedMetrics, BuildingType, District, HVACSystem, DHWSystem, ConsumerRow } from '../types';
import { FP_ELECTRICITY, FP_GAS, CO2_ELECTRICITY, CO2_GAS, DISTRICT_CLIMATE_MAP } from '../constants';

export const calculateSCE = (state: AppState): CalculatedMetrics => {
  const { building, envelope, hvac, dhw, lighting, renewables, energyPrices, location, ventilation } = state;
  const area = building.area;
  const totalOccupancy = area / building.occupancy; // Number of people
  
  // Annual operating hours calculation
  const annualHours = building.hoursPerDay * building.daysPerWeek * 52;
  const operationalFactor = annualHours / 8760;

  // Climate Zone from District
  const climateZone = DISTRICT_CLIMATE_MAP[location] || 'V1, I1';
  const isColder = climateZone.includes('I3') ? 1.4 : climateZone.includes('I2') ? 1.2 : 1.0;
  const isHotter = climateZone.includes('V3') ? 1.4 : climateZone.includes('V2') ? 1.2 : 1.0;

  // --- Ventilation Strategy & Efficiency (PREDICTED) ---
  let ventFactor = 1.0;
  if (ventilation.type === 'Mecânica') {
    if (ventilation.heatRecovery) {
      ventFactor = 1.0 - (ventilation.recoveryEfficiency * 0.75);
    } else {
      ventFactor = 1.1;
    }
  } else {
    if (ventilation.autoRegulatingGrilles) {
      ventFactor = 0.85;
    } else {
      ventFactor = 1.0;
    }
  }

  // 1. Fresh Air Requirements (Caudais de Ar Novo per RECS)
  // Standard minimum fresh air per person (approx 35 m3/h/pax)
  const freshAirPerPerson = 35; 
  const totalFreshAirFlow = totalOccupancy * freshAirPerPerson;
  
  // Ventilation thermal loads (kWh/m2.year estimate)
  // These depend directly on total occupancy (m3/h per person)
  const heatingVentLoad = (totalFreshAirFlow * 0.34 * 18 * ventFactor) / area; 
  const coolingVentLoad = (totalFreshAirFlow * 0.34 * 10 * ventFactor) / area; 

  // 2. Nominal Needs (PREDICTED)
  const nic = area * (
    (envelope.wallU * 0.45 + envelope.glazingU * 0.25) * 45 + 
    heatingVentLoad
  ) * isColder; 
  
  const effectiveG = envelope.gValue * (1 - envelope.solarProtection * 0.6);
  const internalGains = (state.otherEquip.efficiency * 0.8) + (lighting.efficiency * 0.2);
  
  const nvc = area * (
    (envelope.glazingU * effectiveG * 12 + internalGains * 0.3) + 
    coolingVentLoad
  ) * isHotter;
  
  const valveReduction = dhw.thermostaticValve ? 0.90 : 1.0;
  const dhwUsageFactor = building.daysPerWeek / 7;
  // Calculate daily DHW energy for recommendations and yearly usage
  const dailyDhwKwh = (totalOccupancy * dhw.dailyVolumePerPerson * 1.16 * (60 - 15) * valveReduction) / 1000;
  const yearlyDhwKwh = dailyDhwKwh * 365 * dhwUsageFactor;

  // 3. Systems Consumptions
  const heatingKWh = (nic / hvac.heatingEfficiency) * operationalFactor;
  const coolingKWh = (nvc / hvac.coolingEfficiency) * operationalFactor;
  const dhwKWh = yearlyDhwKwh / dhw.efficiency;
  
  const lightingKWh = (area * lighting.efficiency * annualHours) / 1000;
  const otherKWh = (area * state.otherEquip.efficiency * annualHours) / 1000;
  
  const ventilationFanEnergy = ventilation.type === 'Mecânica' ? (area * 3.5 * operationalFactor) : 0;
  const auxKWh = (area * (state.pumps.efficiency + state.fans.efficiency + state.lifts.efficiency) * operationalFactor) + ventilationFanEnergy;

  // Fuel & Factors
  const heatingFuel = hvac.heatingSystem === HVACSystem.ELECTRIC ? 'ele' : 'gas';
  const dhwFuel = dhw.system === DHWSystem.GAS_HEATER ? 'gas' : 'ele';
  const getPrice = (fuel: string) => fuel === 'ele' ? energyPrices.electricity : energyPrices.naturalGas;
  const getFP = (fuel: string) => fuel === 'ele' ? FP_ELECTRICITY : FP_GAS;
  const getCO2 = (fuel: string) => fuel === 'ele' ? CO2_ELECTRICITY : CO2_GAS;

  // Renewables
  const totalEleKWhBeforePV = 
    (heatingFuel === 'ele' ? heatingKWh : 0) +
    (dhwFuel === 'ele' ? dhwKWh : 0) +
    coolingKWh + lightingKWh + otherKWh + auxKWh;

  const solarThermalProd = Math.min(yearlyDhwKwh, renewables.solarThermalArea * 480); 
  const pvProd = Math.min(totalEleKWhBeforePV, renewables.pvPower * 1450); 
  const totalRenewableProduction = solarThermalProd + pvProd;

  // Calculated Indices (Predicted)
  const grossBuildingConsumptionKWh = heatingKWh + coolingKWh + dhwKWh + lightingKWh + otherKWh + auxKWh;
  
  // Calculate renewable impact percentage for the dashboard
  const renewableImpactPercent = grossBuildingConsumptionKWh > 0 ? (totalRenewableProduction / grossBuildingConsumptionKWh) * 100 : 0;

  // "Outros" excluded from Primary Energy Index (IEE_s) for Class calculation
  const totalPrimaryEnergyRegulated = Math.max(0, 
    heatingKWh * getFP(heatingFuel) +
    coolingKWh * getFP('ele') +
    dhwKWh * getFP(dhwFuel) +
    (lightingKWh + auxKWh) * FP_ELECTRICITY -
    (pvProd * FP_ELECTRICITY + solarThermalProd * FP_GAS)
  );

  const ieePrevs = totalPrimaryEnergyRegulated / area;
  const ieePrevt = grossBuildingConsumptionKWh / area; 
  const ieeRen = (pvProd + solarThermalProd) * FP_ELECTRICITY / area; 
  const riee = Math.max(0, (totalEleKWhBeforePV - pvProd) / area);

  const totalCO2 = Math.max(0, (
    heatingKWh * getCO2(heatingFuel) +
    coolingKWh * getCO2('ele') +
    dhwKWh * getCO2(dhwFuel) +
    (lightingKWh + otherKWh + auxKWh - pvProd) * CO2_ELECTRICITY
  ) / 1000);

  // 4. Reference Values (Dynamic based on Occupancy/Caudais)
  let baseRefS = 150; 
  switch(building.type) {
    case BuildingType.OFFICE: baseRefS = 185; break;
    case BuildingType.HOSPITAL: baseRefS = 290; break;
    case BuildingType.HOTEL: baseRefS = 250; break;
    case BuildingType.SCHOOL: baseRefS = 140; break;
    case BuildingType.MALL: baseRefS = 320; break;
    case BuildingType.RESTAURANT: baseRefS = 360; break;
    default: baseRefS = 165;
  }

  // OCCUPANCY IMPACT ON REFERENCE (IEE_ref_s)
  // Reference buildings must also condition the same air flow.
  // We model this by adjusting the base reference according to occupancy density.
  const hoursFactor = Math.max(0.65, Math.min(2.1, annualHours / 2400));
  
  // As occupancy density increases (smaller m2/pax), fresh air requirements grow linearly.
  // Standard SCE methodology reflects this through occupancy-dependent terms.
  const stdOccupancy = 15; // standard ref m2/pax
  const freshAirImpactRef = (stdOccupancy / building.occupancy); 
  const occupancyFactor = Math.max(0.70, Math.min(1.8, freshAirImpactRef));
  
  const ieeRefS = baseRefS * hoursFactor * occupancyFactor;
  
  // "Outros" added equally to Reference Total (IEE_t) for fair comparison
  const ieeRefT = (ieeRefS * (1 / FP_ELECTRICITY) * 1.35) + (otherKWh / area);

  // Class Determination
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
    totalConsumptionKWh: Math.max(0, grossBuildingConsumptionKWh - totalRenewableProduction),
    totalCostEuro: Math.max(0, 
      heatingKWh * getPrice(heatingFuel) +
      coolingKWh * getPrice('ele') +
      dhwKWh * getPrice(dhwFuel) +
      (lightingKWh + otherKWh + auxKWh) * energyPrices.electricity -
      (pvProd * energyPrices.electricity + solarThermalProd * getPrice(dhwFuel))
    ),
    totalCO2: Math.max(0, totalCO2),
    heatingNeeds: nic / area,
    coolingNeeds: nvc / area,
    dhwNeeds: yearlyDhwKwh / area,
    totalOccupancy,
    breakdown,
    renewableProductionKWh: totalRenewableProduction,
    renewableSavingsEuro: (pvProd * energyPrices.electricity) + (solarThermalProd * getPrice(dhwFuel)),
    renewableImpactPercent: renewableImpactPercent,
    climateZone,
    peakElectricDemandKW: annualHours > 0 ? (totalEleKWhBeforePV / annualHours) * 1.6 : 0,
    solarThermalInstalledKW: renewables.solarThermalArea * 0.7,
    recommendedSolarThermalKW: dailyDhwKwh / 5.5,
    maxAllowedPVPower: Math.max(0.5, totalEleKWhBeforePV / 1450),
    maxAllowedSolarThermalArea: Math.max(1, yearlyDhwKwh / 480)
  };
};
