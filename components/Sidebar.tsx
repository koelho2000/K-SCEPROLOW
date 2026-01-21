
import React from 'react';
import { CalculatedMetrics } from '../types';

interface SidebarProps {
  metrics: CalculatedMetrics;
  area: number;
  onEmitCertificate: () => void;
  onShowMethodology: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ metrics, area, onEmitCertificate, onShowMethodology }) => {
  return (
    <div className="text-slate-900 p-2 h-full flex flex-col gap-4">
      <div className="space-y-2">
        <h4 className="text-[9px] font-bold text-slate-500 uppercase tracking-widest text-center">Indicadores SCE</h4>
        
        <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm flex flex-col items-center">
          <span className="text-[10px] uppercase font-bold text-slate-400">RIEE</span>
          <span className="text-lg font-black text-slate-800">{metrics.riee.toFixed(1)}</span>
          <span className="text-[8px] text-slate-500">kWh_e/m²</span>
        </div>

        <div className="bg-blue-50 p-1.5 rounded-lg border border-blue-100 flex justify-center items-center gap-1">
          <span className="text-[9px] font-bold text-blue-600 uppercase">Zona:</span>
          <span className="text-[10px] font-black text-blue-800">{metrics.climateZone}</span>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          <ComparativeMetricCard 
            label="IEE_s (Primária)" 
            prev={metrics.ieePrevs.toFixed(1)} 
            refVal={metrics.ieeRefS.toFixed(1)} 
            unit="kgoe/m²"
          />
          <ComparativeMetricCard 
            label="IEE_t (Total)" 
            prev={metrics.ieePrevt.toFixed(1)} 
            refVal={metrics.ieeRefT.toFixed(1)} 
            unit="kgoe/m²"
          />
          <CompactMetricCard label="IEE_Ren" value={metrics.ieeRen.toFixed(1)} unit="kgoe" />
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Tabela de Consumos</h4>
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="p-1 text-[8px] font-bold text-slate-500 uppercase">Sist.</th>
                <th className="p-1 text-[8px] font-bold text-slate-500 uppercase text-right">kWh</th>
                <th className="p-1 text-[8px] font-bold text-slate-500 uppercase text-right">€</th>
                <th className="p-1 text-[8px] font-bold text-slate-500 uppercase text-right">%</th>
              </tr>
            </thead>
            <tbody>
              {metrics.breakdown.map((row) => (
                <tr key={row.name} className="border-b border-slate-50 last:border-0">
                  <td className="p-1 text-[9px] font-medium text-slate-600 truncate max-w-[40px]">{row.name}</td>
                  <td className="p-1 text-[9px] text-right font-mono">{Math.round(row.kwh)}</td>
                  <td className="p-1 text-[9px] text-right font-mono">{Math.round(row.euro)}</td>
                  <td className="p-1 text-[9px] text-right font-mono font-bold text-blue-600">{row.percent.toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">Impacto Renováveis</h4>
        <div className="bg-emerald-50 border border-emerald-100 p-2 rounded-lg shadow-sm">
          <SummaryRowDark label="Prod. Total" value={`${Math.round(metrics.renewableProductionKWh)}`} unit="kWh" />
          <SummaryRowDark label="Poupança" value={`${Math.round(metrics.renewableSavingsEuro)}`} unit="€" />
          <div className="flex justify-between items-center pt-1 mt-1 border-t border-emerald-200 px-2 pb-1">
            <span className="text-[9px] font-bold text-emerald-700">Offset Consumo</span>
            <span className="text-[11px] font-black text-emerald-700">{metrics.renewableImpactPercent.toFixed(1)}%</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Resumo Final</h4>
        <div className="bg-slate-800 text-white p-2 rounded-lg space-y-1 shadow-inner">
          <SummaryRow label="Área" value={`${Math.round(area)}m²`} />
          <SummaryRow label="Pessoas" value={`${Math.round(metrics.totalOccupancy)} pax`} />
          <SummaryRow label="CO₂" value={`${metrics.totalCO2.toFixed(1)}t`} />
          <SummaryRow label="Total Líq." value={`${Math.round(metrics.totalCostEuro)}€`} />
        </div>
      </div>

      <div className="mt-auto pt-4 pb-4 space-y-2">
        <button 
          onClick={onShowMethodology}
          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 py-2 rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          Metodologia
        </button>
        <button 
          onClick={onEmitCertificate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-200 transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          Emitir Certificado
        </button>
      </div>
    </div>
  );
};

const CompactMetricCard: React.FC<{ label: string; value: string; unit: string }> = ({ label, value, unit }) => (
  <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm flex flex-col items-center">
    <span className="text-[8px] uppercase font-bold text-slate-400 leading-none">{label}</span>
    <span className="text-sm font-bold text-slate-700">{value}</span>
    <span className="text-[7px] text-slate-500 leading-none">{unit}/m²</span>
  </div>
);

const ComparativeMetricCard: React.FC<{ label: string; prev: string; refVal: string; unit: string }> = ({ label, prev, refVal, unit }) => (
  <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
    <div className="text-[8px] uppercase font-black text-slate-400 mb-1 text-center">{label}</div>
    <div className="flex justify-between items-center px-1">
      <div className="flex flex-col items-center">
        <span className="text-[7px] text-slate-400 uppercase font-bold">Previsto</span>
        <span className="text-xs font-black text-slate-800">{prev}</span>
      </div>
      <div className="w-px h-6 bg-slate-100 mx-1"></div>
      <div className="flex flex-col items-center">
        <span className="text-[7px] text-slate-400 uppercase font-bold">Ref.</span>
        <span className="text-xs font-bold text-slate-500">{refVal}</span>
      </div>
    </div>
    <div className="text-[7px] text-slate-400 text-center mt-0.5">{unit}</div>
  </div>
);

const SummaryRow: React.FC<{ label: string; value: string; unit?: string }> = ({ label, value, unit }) => (
  <div className="flex justify-between items-center border-b border-slate-700/50 px-2 py-1 last:border-0 last:pb-0">
    <span className="text-[9px] text-slate-400">{label}</span>
    <span className="text-[10px] font-bold">{value}{unit && <span className="text-[7px] ml-0.5 font-normal">{unit}</span>}</span>
  </div>
);

const SummaryRowDark: React.FC<{ label: string; value: string; unit?: string }> = ({ label, value, unit }) => (
  <div className="flex justify-between items-center border-b border-emerald-200/50 px-2 py-1 last:border-0 last:pb-0">
    <span className="text-[9px] text-emerald-600 font-medium">{label}</span>
    <span className="text-[10px] font-bold text-emerald-800">{value}{unit && <span className="text-[7px] ml-0.5 font-normal text-emerald-600">{unit}</span>}</span>
  </div>
);

export default Sidebar;
