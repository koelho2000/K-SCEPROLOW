
import React from 'react';
import { AppState, CalculatedMetrics } from '../types';
import { ENERGY_LABEL_COLORS, ENERGY_LABEL_TEXT } from '../constants';

interface EnergyCertificateProps {
  state: AppState;
  metrics: CalculatedMetrics;
  onClose: () => void;
}

const EnergyCertificate: React.FC<EnergyCertificateProps> = ({ state, metrics, onClose }) => {
  const certificateId = `SCE-${Math.floor(Math.random() * 1000000000)}`;
  const today = new Date().toLocaleDateString('pt-PT');
  const validUntil = new Date();
  validUntil.setFullYear(validUntil.getFullYear() + 10);

  const handlePrint = () => {
    window.print();
  };

  const exportHtml = () => {
    const el = document.getElementById('certificate-a4');
    if (!el) return;

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Certificado Energético - ${certificateId}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; background: #f1f5f9; padding: 20px; display: flex; justify-content: center; }
    #certificate-a4 { background: white; width: 210mm; min-height: 297mm; padding: 15mm; box-shadow: 0 0 20px rgba(0,0,0,0.1); border: 1px solid #e2e8f0; position: relative; }
    @media print { body { padding: 0; background: white; } #certificate-a4 { box-shadow: none; border: none; } }
  </style>
</head>
<body>
  ${el.outerHTML}
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Certificado_${certificateId}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex flex-col items-center overflow-y-auto p-4 md:p-8 animate-in fade-in duration-300">
      <div className="flex flex-wrap justify-center gap-4 mb-4 no-print">
        <button 
          onClick={handlePrint}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-full font-bold shadow-lg flex items-center gap-2 transition-all active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
          PDF / Imprimir
        </button>
        <button 
          onClick={exportHtml}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-full font-bold shadow-lg flex items-center gap-2 transition-all active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          Exportar HTML
        </button>
        <button 
          onClick={onClose}
          className="bg-white hover:bg-slate-100 text-slate-800 px-6 py-2 rounded-full font-bold shadow-lg flex items-center gap-2 transition-all active:scale-95"
        >
          Fechar
        </button>
      </div>

      <div id="certificate-a4" className="bg-white w-full max-w-[210mm] min-h-[297mm] p-[15mm] shadow-2xl relative flex flex-col font-sans text-slate-900 border border-slate-200">
        {/* Header Branding */}
        <div className="flex justify-between items-start border-b-4 border-blue-900 pb-4 mb-6">
          <div className="flex flex-col">
            <h1 className="text-3xl font-black text-blue-900 tracking-tighter leading-none">
              K-SCEPRO<span className="text-blue-500">LOW</span>
            </h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-1">Eficiência Energética de Edifícios</p>
          </div>
          <div className="text-right">
            <p className="text-[12px] font-black text-blue-900">CERTIFICADO ENERGÉTICO</p>
            <p className="text-[10px] font-mono text-slate-500">{certificateId}</p>
          </div>
        </div>

        {/* Main Section: Label and Summary */}
        <div className="grid grid-cols-12 gap-8 mb-8">
          <div className="col-span-4 flex flex-col items-center justify-center border-4 border-slate-100 p-6 rounded-3xl bg-slate-50/50">
            <span className="text-[10px] font-black text-slate-400 uppercase mb-2">Classe Energética</span>
            <div className={`w-32 h-32 rounded-2xl flex items-center justify-center text-6xl font-black shadow-xl ${ENERGY_LABEL_COLORS[metrics.energyClass]} ${ENERGY_LABEL_TEXT[metrics.energyClass]}`}>
              {metrics.energyClass}
            </div>
          </div>
          
          <div className="col-span-8 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <InfoBlock label="Localização" value={state.location} />
              <InfoBlock label="Zona Climática" value={metrics.climateZone} />
              <InfoBlock label="Tipo de Edifício" value={state.building.type} />
              <InfoBlock label="Área Útil de Pavimento" value={`${state.building.area} m²`} />
              <InfoBlock label="Validade" value={validUntil.toLocaleDateString('pt-PT')} />
              <InfoBlock label="Data de Emissão" value={today} />
            </div>
          </div>
        </div>

        {/* Annual Performance Summary - NEW SECTION */}
        <div className="mb-8 p-4 bg-slate-900 rounded-2xl flex justify-around items-center text-white shadow-lg">
           <div className="text-center">
             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Consumo Anual</p>
             <p className="text-xl font-black">{Math.round(metrics.totalConsumptionKWh).toLocaleString()}</p>
             <p className="text-[10px] font-bold text-blue-400">kWh/ano</p>
           </div>
           <div className="w-px h-10 bg-slate-700"></div>
           <div className="text-center">
             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Custo Anual</p>
             <p className="text-xl font-black">{Math.round(metrics.totalCostEuro).toLocaleString()}</p>
             <p className="text-[10px] font-bold text-emerald-400">€/ano</p>
           </div>
           <div className="w-px h-10 bg-slate-700"></div>
           <div className="text-center">
             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Emissões CO₂</p>
             <p className="text-xl font-black">{metrics.totalCO2.toFixed(2)}</p>
             <p className="text-[10px] font-bold text-orange-400">TON/ano</p>
           </div>
        </div>

        {/* Indicators Section */}
        <div className="mb-8">
          <h2 className="text-sm font-black bg-blue-900 text-white px-3 py-1 uppercase tracking-widest mb-4">Indicadores de Desempenho</h2>
          <div className="grid grid-cols-4 gap-4">
            <MetricBox label="RIEE" sub="Rácio de Desempenho" value={metrics.riee.toFixed(1)} unit="kWh_e/m².ano" />
            <MetricBox label="IEE_s" sub="Energia Primária" value={metrics.ieePrevs.toFixed(1)} unit="kgoe/m².ano" />
            <MetricBox label="IEE_t" sub="Energia Total" value={metrics.ieePrevt.toFixed(1)} unit="kgoe/m².ano" />
            <MetricBox label="IEE_ren" sub="Renovável" value={metrics.ieeRen.toFixed(1)} unit="kgoe/m².ano" />
          </div>
        </div>

        {/* Breakdown and CO2 */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h2 className="text-sm font-black text-blue-900 border-b-2 border-blue-900 uppercase mb-3 pb-1">Repartição de Consumos</h2>
            <table className="w-full text-[11px]">
              <thead>
                <tr className="bg-slate-50 text-slate-500">
                  <th className="p-2 text-left">Sistema</th>
                  <th className="p-2 text-right">Consumo [kWh]</th>
                  <th className="p-2 text-right">Peso [%]</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics.breakdown.map((row) => (
                  <tr key={row.name}>
                    <td className="p-2 font-bold">{row.name}</td>
                    <td className="p-2 text-right font-mono">{Math.round(row.kwh).toLocaleString()}</td>
                    <td className="p-2 text-right font-bold text-blue-600">{row.percent.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-blue-50/50 font-black">
                  <td className="p-2">TOTAL BRUTO</td>
                  <td className="p-2 text-right font-mono">
                    {Math.round(metrics.breakdown.reduce((acc, curr) => acc + curr.kwh, 0)).toLocaleString()}
                  </td>
                  <td className="p-2 text-right">100%</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-black text-emerald-700 border-b-2 border-emerald-700 uppercase mb-3 pb-1">Sistemas Renováveis</h2>
              <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-emerald-800">Produção Fotovoltaica:</span>
                  <span className="text-[11px] font-mono">{(state.renewables.pvPower * 1500).toFixed(0)} kWh/ano</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-emerald-800">Produção Solar Térmica:</span>
                  <span className="text-[11px] font-mono">{(state.renewables.solarThermalArea * 450).toFixed(0)} kWh/ano</span>
                </div>
                <div className="border-t border-emerald-200 pt-2 flex justify-between items-center">
                  <span className="text-[11px] font-black text-emerald-900 uppercase">Contribuição Renovável:</span>
                  <span className="text-sm font-black text-emerald-900">{metrics.renewableImpactPercent.toFixed(1)}%</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-100 p-4 rounded-xl border border-slate-200">
               <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 text-center">Resumo de Área</h2>
               <div className="flex justify-between px-2">
                 <div className="text-center">
                   <p className="text-[9px] font-bold text-slate-400">ÁREA ÚTIL</p>
                   <p className="text-sm font-black text-slate-700">{state.building.area} m²</p>
                 </div>
                 <div className="text-center">
                   <p className="text-[9px] font-bold text-slate-400">OCUPAÇÃO</p>
                   <p className="text-sm font-black text-slate-700">{Math.round(metrics.totalOccupancy)} pax</p>
                 </div>
               </div>
            </div>
          </div>
        </div>

        {/* Needs Section */}
        <div className="mb-8">
          <h2 className="text-sm font-black text-blue-900 border-b-2 border-blue-900 uppercase mb-3 pb-1">Necessidades Nominais</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="border border-slate-200 p-3 rounded-lg text-center">
              <p className="text-[9px] font-black text-slate-400 uppercase">Aquecimento</p>
              <p className="text-lg font-black">{metrics.heatingNeeds.toFixed(1)} <span className="text-[10px] font-normal">kWh/m².ano</span></p>
            </div>
            <div className="border border-slate-200 p-3 rounded-lg text-center">
              <p className="text-[9px] font-black text-slate-400 uppercase">Arrefecimento</p>
              <p className="text-lg font-black">{metrics.coolingNeeds.toFixed(1)} <span className="text-[10px] font-normal">kWh/m².ano</span></p>
            </div>
            <div className="border border-slate-200 p-3 rounded-lg text-center">
              <p className="text-[9px] font-black text-slate-400 uppercase">AQS</p>
              <p className="text-lg font-black">{metrics.dhwNeeds.toFixed(1)} <span className="text-[10px] font-normal">kWh/m².ano</span></p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-auto pt-8 border-t border-slate-200 text-center">
          <p className="text-[9px] text-slate-400 mb-2 font-medium">
            Este documento simula a metodologia RECS (Regulamento de Desempenho Energético dos Edifícios de Comércio e Serviços) integrada no SCE (Sistema de Certificação Energética).
          </p>
          <div className="flex justify-center gap-8">
            <div className="w-24 h-24 border-2 border-slate-100 flex items-center justify-center grayscale opacity-50">
              <p className="text-[8px] font-black uppercase transform -rotate-45">Certificado Simulado</p>
            </div>
            <div className="text-left flex flex-col justify-center">
              <p className="text-[10px] font-black text-slate-700">K-SCEPROLOW Professional Suite</p>
              <p className="text-[9px] text-slate-500 italic">Processado automaticamente por motor de cálculo ADENE v1.2</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          #certificate-a4 {
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
            padding: 10mm !important;
            width: 210mm !important;
            height: 297mm !important;
          }
          .fixed { position: static !important; background: white !important; }
        }
      `}</style>
    </div>
  );
};

const InfoBlock: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex flex-col">
    <span className="text-[9px] font-black text-slate-400 uppercase leading-none mb-1">{label}</span>
    <span className="text-[12px] font-bold text-slate-800">{value}</span>
  </div>
);

const MetricBox: React.FC<{ label: string; sub: string; value: string; unit: string }> = ({ label, sub, value, unit }) => (
  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-col items-center">
    <span className="text-[10px] font-black text-blue-900">{label}</span>
    <span className="text-[8px] font-bold text-slate-400 uppercase leading-none mb-2">{sub}</span>
    <span className="text-xl font-black text-slate-800">{value}</span>
    <span className="text-[9px] text-slate-500">{unit}</span>
  </div>
);

export default EnergyCertificate;
