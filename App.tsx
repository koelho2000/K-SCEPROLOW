
import React, { useState, useMemo, useEffect } from 'react';
import { BuildingType, District, HVACSystem, DHWSystem, AppState, CalculatedMetrics } from './types';
import { calculateSCE } from './utils/calculations';
import Sidebar from './components/Sidebar';
import { Section, SliderField, SelectField } from './components/InputSection';
import EnergyCertificate from './components/EnergyCertificate';
import MethodologyModal from './components/MethodologyModal';
import { ENERGY_LABEL_COLORS, ENERGY_LABEL_TEXT } from './constants';

const INITIAL_STATE: AppState = {
  building: {
    type: BuildingType.OFFICE,
    area: 500,
    occupancy: 10,
    hoursPerDay: 10,
    daysPerWeek: 5,
  },
  location: District.LISBOA,
  energyPrices: {
    electricity: 0.22,
    naturalGas: 0.08,
  },
  envelope: {
    wallU: 0.45,
    roofU: 0.35,
    floorU: 0.60,
    glazingU: 1.8,
    gValue: 0.65,
    shadingFactor: 0.8,
    solarProtection: 0.3,
    overhangLength: 0.5,
    exteriorColorReflectivity: 0.4,
  },
  hvac: {
    heatingSystem: HVACSystem.HEAT_PUMP,
    coolingSystem: HVACSystem.HEAT_PUMP,
    heatingEfficiency: 3.5,
    coolingEfficiency: 3.2,
  },
  dhw: {
    system: DHWSystem.HEAT_PUMP,
    efficiency: 2.8,
    dailyVolumePerPerson: 40,
    thermostaticValve: true,
  },
  ventilation: {
    type: 'Natural',
    efficiency: 0,
    heatRecovery: false,
    recoveryEfficiency: 0.5,
    autoRegulatingGrilles: false,
  },
  lighting: {
    type: 'LED Alta Eficiência',
    efficiency: 8,
  },
  pumps: {
    efficiency: 1.5,
  },
  fans: {
    efficiency: 2.0,
  },
  lifts: {
    efficiency: 0.8,
  },
  otherEquip: {
    efficiency: 15,
  },
  renewables: {
    solarThermalArea: 1,
    solarThermalPower: 0,
    pvArea: 0,
    pvPower: 0,
  },
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [showCertificate, setShowCertificate] = useState(false);
  const [showMethodology, setShowMethodology] = useState(false);

  const metrics = useMemo(() => calculateSCE(state), [state]);

  // Sync renewables values if limits change due to load variations (Building type, efficiency, etc.)
  useEffect(() => {
    let changed = false;
    const newRenewables = { ...state.renewables };
    
    if (state.renewables.pvPower > metrics.maxAllowedPVPower) {
      newRenewables.pvPower = metrics.maxAllowedPVPower;
      changed = true;
    }
    
    if (state.renewables.solarThermalArea > metrics.maxAllowedSolarThermalArea) {
      newRenewables.solarThermalArea = metrics.maxAllowedSolarThermalArea;
      changed = true;
    }

    if (changed) {
      setState(prev => ({ ...prev, renewables: newRenewables }));
    }
  }, [metrics.maxAllowedPVPower, metrics.maxAllowedSolarThermalArea]);

  const updateState = <T extends keyof AppState>(category: T, updates: Partial<AppState[T]>) => {
    setState(prev => ({
      ...prev,
      [category]: { ...prev[category], ...updates }
    }));
  };

  return (
    <div className="flex flex-col h-full w-full bg-white overflow-hidden text-[13px]">
      <header className="flex-none bg-slate-900 border-b border-slate-700 px-3 py-2 flex justify-between items-center z-50">
        <div className="flex flex-col">
          <h1 className="font-black text-lg text-white leading-tight tracking-tighter">
            K-SCEPRO<span className="text-blue-400">LOW</span>
          </h1>
          <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">RECS Methodology Tool</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex flex-col items-end mr-2">
            <span className="text-[10px] text-slate-400 font-medium">Versão 1.2.0</span>
            <span className="text-[10px] text-emerald-400 font-bold">SCE: OK</span>
          </div>
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-black text-xl shadow-lg shadow-black/30 ${ENERGY_LABEL_COLORS[metrics.energyClass]} ${ENERGY_LABEL_TEXT[metrics.energyClass]}`}>
            {metrics.energyClass}
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-1/3 h-full overflow-y-auto border-r border-slate-200 bg-slate-100/50 no-print">
          <Sidebar 
            metrics={metrics} 
            area={state.building.area} 
            onEmitCertificate={() => setShowCertificate(true)}
            onShowMethodology={() => setShowMethodology(true)}
          />
        </aside>

        <main className="w-2/3 h-full overflow-y-auto bg-white no-print">
          <Section title="1. Edifício & Ocupação" icon={<IconBuilding />}>
            <SelectField 
              label="Tipo" 
              value={state.building.type} 
              options={Object.values(BuildingType)} 
              onChange={(val) => updateState('building', { type: val as BuildingType })}
            />
            <SliderField 
              label="Área" unit="m²" min={10} max={5000} step={10} 
              value={state.building.area} 
              onChange={(val) => updateState('building', { area: val })}
            />
            <SliderField 
              label="Ocupação" unit="m²/pax" min={1} max={100} step={1} 
              value={state.building.occupancy} 
              onChange={(val) => updateState('building', { occupancy: val })}
            />
            <SliderField 
              label="Horas/Dia" unit="h" min={1} max={24} step={1} 
              value={state.building.hoursPerDay} 
              onChange={(val) => updateState('building', { hoursPerDay: val })}
            />
            <SliderField 
              label="Dias/Semana" unit="d" min={1} max={7} step={1} 
              value={state.building.daysPerWeek} 
              onChange={(val) => updateState('building', { daysPerWeek: val })}
            />
          </Section>

          <Section title="2. Localização" icon={<IconMap />}>
            <SelectField 
              label="Distrito / Ilha" 
              value={state.location} 
              options={Object.values(District)} 
              onChange={(val) => setState(prev => ({ ...prev, location: val as District }))}
            />
          </Section>

          <Section title="3. Dados Energia" icon={<IconZap />}>
            <SliderField 
              label="€/kWh Ele" unit="€" min={0.05} max={0.60} step={0.01} 
              value={state.energyPrices.electricity} 
              onChange={(val) => updateState('energyPrices', { electricity: val })}
            />
            <SliderField 
              label="€/kWh Gás" unit="€" min={0.02} max={0.30} step={0.01} 
              value={state.energyPrices.naturalGas} 
              onChange={(val) => updateState('energyPrices', { naturalGas: val })}
            />
          </Section>

          <Section title="4. Envolvente" icon={<IconHome />}>
            <SliderField label="U Paredes" unit="W/m²K" min={0.1} max={2.0} step={0.05} value={state.envelope.wallU} onChange={(v) => updateState('envelope', { wallU: v })} />
            <SliderField label="U Cobert." unit="W/m²K" min={0.1} max={1.5} step={0.05} value={state.envelope.roofU} onChange={(v) => updateState('envelope', { roofU: v })} />
            <SliderField label="U Vidros" unit="W/m²K" min={0.8} max={5.0} step={0.1} value={state.envelope.glazingU} onChange={(v) => updateState('envelope', { glazingU: v })} />
            <SliderField label="Prot. Solar" unit="-" min={0.0} max={1.0} step={0.05} value={state.envelope.solarProtection} onChange={(v) => updateState('envelope', { solarProtection: v })} />
            <SliderField label="Fator g" unit="-" min={0.1} max={0.9} step={0.05} value={state.envelope.gValue} onChange={(v) => updateState('envelope', { gValue: v })} />
          </Section>

          <Section title="5. AVAC" icon={<IconThermometer />}>
            <SelectField label="Sistema" options={Object.values(HVACSystem)} value={state.hvac.heatingSystem} onChange={(v) => updateState('hvac', { heatingSystem: v as HVACSystem, coolingSystem: v as HVACSystem })} />
            <SliderField label="COP Aquec." unit="-" min={1.0} max={6.0} step={0.1} value={state.hvac.heatingEfficiency} onChange={(v) => updateState('hvac', { heatingEfficiency: v })} />
            <SliderField label="EER Arref." unit="-" min={1.0} max={6.0} step={0.1} value={state.hvac.coolingEfficiency} onChange={(v) => updateState('hvac', { coolingEfficiency: v })} />
          </Section>

          <Section title="6. AQS" icon={<IconDroplets />}>
            <SelectField label="Sistema AQS" options={Object.values(DHWSystem)} value={state.dhw.system} onChange={(v) => updateState('dhw', { system: v as DHWSystem })} />
            <SelectField label="Válvula Termo." options={['Sim', 'Não']} value={state.dhw.thermostaticValve ? 'Sim' : 'Não'} onChange={(v) => updateState('dhw', { thermostaticValve: v === 'Sim' })} />
            <SliderField label="L/dia/pax" unit="L" min={10} max={150} step={5} value={state.dhw.dailyVolumePerPerson} onChange={(v) => updateState('dhw', { dailyVolumePerPerson: v })} />
            <SliderField label="Eficiência" unit="-" min={0.5} max={4.0} step={0.1} value={state.dhw.efficiency} onChange={(v) => updateState('dhw', { efficiency: v })} />
          </Section>

          <Section title="7. Ventilação" icon={<IconWind />}>
            <SelectField 
              label="Tipo de Ventilação" 
              options={['Natural', 'Mecânica']} 
              value={state.ventilation.type} 
              onChange={(v) => updateState('ventilation', { type: v as any })} 
            />
            
            {state.ventilation.type === 'Mecânica' ? (
              <>
                <SelectField 
                  label="Recuperação de Calor" 
                  options={['Sim', 'Não']} 
                  value={state.ventilation.heatRecovery ? 'Sim' : 'Não'} 
                  onChange={(v) => updateState('ventilation', { heatRecovery: v === 'Sim' })} 
                />
                {state.ventilation.heatRecovery && (
                  <SliderField 
                    label="Eficiência Recuperação" 
                    unit={state.ventilation.recoveryEfficiency > 0.7 ? "Alta" : state.ventilation.recoveryEfficiency > 0.4 ? "Média" : "Baixa"} 
                    min={0.1} max={0.95} step={0.05} 
                    value={state.ventilation.recoveryEfficiency} 
                    onChange={(v) => updateState('ventilation', { recoveryEfficiency: v })} 
                  />
                )}
              </>
            ) : (
              <SelectField 
                label="Grelhas Autorreguláveis" 
                options={['Sim', 'Não']} 
                value={state.ventilation.autoRegulatingGrilles ? 'Sim' : 'Não'} 
                onChange={(v) => updateState('ventilation', { autoRegulatingGrilles: v === 'Sim' })} 
              />
            )}
            
            <SliderField 
              label="Eficiência Vent." 
              unit="W/m³/h" 
              min={0} max={2.0} step={0.1} 
              value={state.ventilation.efficiency} 
              onChange={(v) => updateState('ventilation', { efficiency: v })} 
            />
          </Section>

          <Section title="8. Iluminação" icon={<IconSun />}>
            <SliderField label="Potência" unit="W/m²" min={2} max={25} step={0.5} value={state.lighting.efficiency} onChange={(v) => updateState('lighting', { efficiency: v })} />
          </Section>

          <Section title="9-11. Auxiliares" icon={<IconActivity />}>
            <SliderField label="Bombas" unit="W/m²" min={0} max={5} step={0.1} value={state.pumps.efficiency} onChange={(v) => updateState('pumps', { efficiency: v })} />
            <SliderField label="Ventilad." unit="W/m²" min={0} max={10} step={0.1} value={state.fans.efficiency} onChange={(v) => updateState('fans', { efficiency: v })} />
            <SliderField label="Elevad." unit="W/m²" min={0} max={5} step={0.1} value={state.lifts.efficiency} onChange={(v) => updateState('lifts', { efficiency: v })} />
          </Section>

          <Section title="12. Outros" icon={<IconCpu />}>
            <SliderField label="Equipamentos" unit="W/m²" min={0} max={50} step={1} value={state.otherEquip.efficiency} onChange={(v) => updateState('otherEquip', { efficiency: v })} />
          </Section>

          <Section title="13. Solar Térm." icon={<IconFlame />}>
            <SliderField 
              label="Área Colectores" unit="m²" min={0} 
              max={Math.ceil(metrics.maxAllowedSolarThermalArea)} 
              step={0.1} 
              value={Math.min(state.renewables.solarThermalArea, metrics.maxAllowedSolarThermalArea)} 
              onChange={(v) => updateState('renewables', { solarThermalArea: v })} 
            />
            <div className="flex justify-between items-center p-2 bg-emerald-50 rounded-lg border border-emerald-100">
               <div className="flex flex-col">
                  <span className="text-[8px] font-black text-emerald-600 uppercase">Sugestão (Base AQS)</span>
                  <span className="text-[11px] font-bold text-emerald-800">{metrics.recommendedSolarThermalKW.toFixed(2)} kWp</span>
               </div>
               <div className="flex flex-col text-right">
                  <span className="text-[8px] font-black text-emerald-600 uppercase">Limite Útil (RIEE 0)</span>
                  <span className="text-[11px] font-bold text-emerald-800">{metrics.maxAllowedSolarThermalArea.toFixed(1)} m²</span>
               </div>
            </div>
          </Section>

          <Section title="14. Fotovolt." icon={<IconGrid />}>
            <SliderField 
              label="Potência PV" unit="kWp" min={0} 
              max={Math.ceil(metrics.maxAllowedPVPower)} 
              step={0.1} 
              value={Math.min(state.renewables.pvPower, metrics.maxAllowedPVPower)} 
              onChange={(v) => updateState('renewables', { pvPower: v })} 
            />
            <div className="flex justify-between items-center p-2 bg-blue-50 rounded-lg border border-blue-100">
               <div className="flex flex-col">
                  <span className="text-[8px] font-black text-blue-600 uppercase">Pico Elétrico</span>
                  <span className="text-[11px] font-bold text-blue-800">{metrics.peakElectricDemandKW.toFixed(2)} kW</span>
               </div>
               <div className="flex flex-col text-right">
                  <span className="text-[8px] font-black text-blue-600 uppercase">Limite Útil (RIEE 0)</span>
                  <span className="text-[11px] font-bold text-blue-800">{metrics.maxAllowedPVPower.toFixed(1)} kWp</span>
               </div>
            </div>
          </Section>
        </main>
      </div>

      {showCertificate && (
        <EnergyCertificate 
          state={state} 
          metrics={metrics} 
          onClose={() => setShowCertificate(false)} 
        />
      )}

      {showMethodology && (
        <MethodologyModal onClose={() => setShowMethodology(false)} />
      )}

      <style>{`
        @media print {
          .no-print { display: none !important; }
        }
      `}</style>
    </div>
  );
};

const IconBuilding = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011-1v5m-4 0h4"/></svg>;
const IconMap = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>;
const IconZap = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>;
const IconHome = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>;
const IconThermometer = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>;
const IconDroplets = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 2.25c-4.142 0-7.5 3.358-7.5 7.5 0 2.247 1.056 4.25 2.7 5.55l4.8 4.7 4.8-4.7c1.644-1.3 2.7-3.303 2.7-5.55 0-4.142-3.358-7.5-7.5-7.5z"/></svg>;
const IconWind = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7"/></svg>;
const IconSun = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>;
const IconActivity = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18"/></svg>;
const IconCpu = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m18 0h-2M5 15H3m18 0h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>;
const IconFlame = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7"/></svg>;
const IconGrid = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6z"/></svg>;

export default App;
