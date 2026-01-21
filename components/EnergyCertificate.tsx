
import React, { useMemo } from 'react';
import { AppState, CalculatedMetrics } from '../types';
import { ENERGY_LABEL_COLORS, ENERGY_LABEL_TEXT } from '../constants';

interface EnergyCertificateProps {
  state: AppState;
  metrics: CalculatedMetrics;
  onClose: () => void;
}

const EnergyCertificate: React.FC<EnergyCertificateProps> = ({ state, metrics, onClose }) => {
  const certificateId = `SCE-REP-${Math.floor(Math.random() * 1000000).toString().padStart(8, '0')}`;
  const today = new Date().toLocaleDateString('pt-PT');

  // Improvement Measures Logic including Financials
  const report = useMemo(() => {
    const list = [];
    let reductionKwh = 0;
    let totalCapex = 0;

    const area = state.building.area;
    const wallAreaEst = area * 1.2; 
    const windowAreaEst = area * 0.15;

    // 1. Envelope Measures
    if (state.envelope.wallU > 0.30) {
      const saving = metrics.heatingNeeds * area * 0.15;
      const cost = wallAreaEst * 65; 
      list.push({ title: "Isolamento Térmico (ETICS)", desc: "Aplicação de sistema capoto em paredes exteriores para redução drástica de perdas.", impact: "Alto", icon: "🏠", capex: cost });
      reductionKwh += saving;
      totalCapex += cost;
    }
    if (state.envelope.glazingU > 1.4) {
      const saving = metrics.heatingNeeds * area * 0.10;
      const cost = windowAreaEst * 550;
      list.push({ title: "Vãos de Alta Eficiência", desc: "Substituição por caixilharia de corte térmico e vidros duplos de baixa emissividade.", impact: "Médio", icon: "🪟", capex: cost });
      reductionKwh += saving;
      totalCapex += cost;
    }

    // 2. Systems Measures
    if (state.hvac.heatingEfficiency < 4.0) {
      const hCons = metrics.breakdown.find(b => b.name === 'Aquecimento')?.kwh || 0;
      const saving = hCons * 0.20;
      const cost = (area / 12) * 750; 
      list.push({ title: "Bomba de Calor Inverter", desc: "Instalação de sistema aerotérmico de alta eficiência para climatização.", impact: "Alto", icon: "❄️", capex: cost });
      reductionKwh += saving;
      totalCapex += cost;
    }

    // 3. Renewables
    const pvPotential = metrics.peakElectricDemandKW - state.renewables.pvPower;
    if (pvPotential > 0.5) {
      const potentialAdd = Math.min(15, pvPotential);
      const saving = potentialAdd * 1500; 
      const cost = potentialAdd * 1100; 
      list.push({ title: "Sistema Fotovoltaico", desc: `Instalação de ${potentialAdd.toFixed(1)} kWp para maximizar autoconsumo direto.`, impact: "Muito Alto", icon: "☀️", capex: cost });
      reductionKwh += saving;
      totalCapex += cost;
    }

    const reductionEuro = reductionKwh * state.energyPrices.electricity;
    const reductionCO2 = (reductionKwh * 0.47) / 1000;
    
    const classes = ['A+', 'A', 'B', 'B-', 'C', 'D', 'E', 'F'];
    const currentIdx = classes.indexOf(metrics.energyClass);
    const targetIdx = Math.max(0, currentIdx - 2);
    const targetClass = classes[targetIdx];

    const opexCurrent = metrics.totalCostEuro;
    const opexNew = Math.max(0, opexCurrent - reductionEuro);
    const roi = reductionEuro > 0 ? totalCapex / reductionEuro : 0;

    return { 
      list: list.slice(0, 4), 
      reductionKwh, 
      reductionEuro, 
      reductionCO2, 
      targetClass,
      totalCapex,
      opexNew,
      roi
    };
  }, [state, metrics]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/95 backdrop-blur-xl flex flex-col items-center overflow-y-auto p-4 md:p-8 no-scrollbar scroll-smooth">
      {/* Top Action Bar */}
      <div className="flex flex-wrap justify-center gap-4 mb-8 no-print sticky top-0 z-50 py-4 w-full max-w-[210mm]">
        <button 
          onClick={handlePrint}
          className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-2xl font-black shadow-2xl flex items-center gap-3 transition-all active:scale-95 text-xs uppercase tracking-widest"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
          Imprimir Relatório (2 Pág.)
        </button>
        <button 
          onClick={onClose}
          className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-2xl font-black flex items-center gap-3 transition-all active:scale-95 text-xs uppercase tracking-widest border border-white/20 backdrop-blur-md"
        >
          Sair
        </button>
      </div>

      {/* PAGE 1: CURRENT PERFORMANCE */}
      <div className="a4-page bg-white w-[210mm] h-[297mm] min-h-[297mm] p-[15mm] shadow-[0_0_100px_rgba(0,0,0,0.5)] relative flex flex-col font-sans text-slate-900 mb-8 overflow-hidden">
        {/* Page Header */}
        <div className="flex justify-between items-start border-b-4 border-slate-900 pb-6 mb-8">
          <div className="flex flex-col">
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter leading-none mb-1">
              K-SCEPRO<span className="text-blue-600">LOW</span>
            </h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] italic">Energy Performance Technical Report</p>
          </div>
          <div className="text-right flex flex-col items-end">
            <div className="bg-slate-900 text-white px-4 py-1 text-[11px] font-black uppercase tracking-widest mb-1 rounded-sm">Página 01 / 02</div>
            <p className="text-[9px] font-mono text-slate-500 font-bold uppercase">ID: {certificateId}</p>
          </div>
        </div>

        {/* Energy Performance Section */}
        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-6 border-b-2 border-slate-100 pb-2">Desempenho Energético Atual</h2>
        
        <div className="grid grid-cols-12 gap-8 mb-10">
          <div className="col-span-5 flex flex-col items-center justify-center p-6 bg-slate-50 rounded-[2.5rem] border border-slate-100 shadow-inner">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Classe Energética</span>
            <div className={`w-32 h-32 rounded-3xl flex items-center justify-center text-6xl font-black shadow-2xl ring-8 ring-white ${ENERGY_LABEL_COLORS[metrics.energyClass]} ${ENERGY_LABEL_TEXT[metrics.energyClass]}`}>
              {metrics.energyClass}
            </div>
            <div className="mt-4 text-center">
              <p className="text-[11px] font-black text-slate-800 uppercase leading-none">{state.building.type}</p>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-1">{state.location}, PT</p>
            </div>
          </div>

          <div className="col-span-7 grid grid-cols-2 gap-4">
            <DetailCard label="Área Útil de Pavimento" value={`${state.building.area} m²`} icon="📐" />
            <DetailCard label="Aquecimento (Nic)" value={`${metrics.heatingNeeds.toFixed(1)} kWh/m²`} icon="🔥" />
            <DetailCard label="Arrefecimento (Nvc)" value={`${metrics.coolingNeeds.toFixed(1)} kWh/m²`} icon="❄️" />
            <DetailCard label="IEE_s (Energia Primária)" value={`${metrics.ieePrevs.toFixed(1)} kgoe/m²`} icon="⚡" />
            <DetailCard label="Emissões Estimadas" value={`${metrics.totalCO2.toFixed(2)} tCO₂e`} icon="🌿" />
            <DetailCard label="Custo Anual Atual" value={`${Math.round(metrics.totalCostEuro).toLocaleString()} €/ano`} icon="💶" />
          </div>
        </div>

        {/* Technical Graphs */}
        <div className="grid grid-cols-2 gap-10 mb-8">
          <div className="space-y-6">
            <h3 className="text-[10px] font-black text-slate-900 uppercase border-l-4 border-blue-600 pl-3 tracking-widest">Repartição de Consumo Final</h3>
            <div className="space-y-4 pr-4">
              {metrics.breakdown.map(b => (
                <div key={b.name} className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-end">
                    <span className="text-[10px] font-black text-slate-700 uppercase">{b.name}</span>
                    <span className="text-[10px] font-mono font-black text-blue-600">{b.percent.toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <div className="h-full bg-blue-600" style={{ width: `${b.percent}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col">
            <h3 className="text-[10px] font-black text-slate-900 uppercase border-l-4 border-emerald-500 pl-3 tracking-widest">Performance Renovável</h3>
            <div className="bg-slate-50 rounded-[2rem] p-6 border border-slate-100 flex flex-col justify-center flex-1 shadow-inner text-center space-y-4">
              <div className="flex flex-col items-center">
                 <span className="text-4xl font-black text-emerald-600">{metrics.renewableImpactPercent.toFixed(1)}%</span>
                 <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Contribuição Renovável</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed font-semibold italic">
                Cerca de {Math.round(metrics.renewableProductionKWh).toLocaleString()} kWh produzidos anualmente através de fontes renováveis instaladas no local.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-auto pt-6 border-t border-slate-100 flex justify-between items-end">
          <div className="space-y-2">
            <p className="text-[10px] font-black text-slate-900 uppercase tracking-tighter leading-none">Certificado de Desempenho Energético - Baseline Pro</p>
            <p className="text-[8px] text-slate-400 font-bold uppercase italic">Análise técnica detalhada da performance atual do edifício.</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Pág. 01</p>
          </div>
        </div>
      </div>

      {/* PAGE 2: FINANCIAL VIABILITY PLAN */}
      <div className="a4-page bg-white w-[210mm] h-[297mm] min-h-[297mm] p-[15mm] shadow-[0_0_100px_rgba(0,0,0,0.5)] relative flex flex-col font-sans text-slate-900 mb-8 overflow-hidden">
        {/* Page Header (Compact) */}
        <div className="flex justify-between items-start border-b-4 border-slate-900 pb-6 mb-8">
          <div className="flex flex-col">
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter leading-none mb-1">
              K-SCEPRO<span className="text-blue-600">LOW</span>
            </h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] italic">Energy Viability & ROI Report</p>
          </div>
          <div className="text-right flex flex-col items-end">
            <div className="bg-slate-900 text-white px-4 py-1 text-[11px] font-black uppercase tracking-widest mb-1 rounded-sm">Página 02 / 02</div>
            <p className="text-[9px] font-mono text-slate-500 font-bold uppercase">ID: {certificateId}</p>
          </div>
        </div>

        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-8 border-b-2 border-slate-100 pb-2">Plano de Viabilidade Financeira</h2>
        
        {/* Introduction text for Page 2 */}
        <p className="text-[11px] text-slate-600 leading-relaxed mb-8 font-medium italic">
          O plano seguinte apresenta um conjunto de medidas de melhoria (MM) otimizadas para o edifício em análise, focando-se na redução de custos operacionais (OPEX) e na melhoria da classificação energética através de investimento direto (CAPEX).
        </p>

        {/* Improvement Measures List */}
        <div className="grid grid-cols-2 gap-6 mb-12">
          {report.list.map((m, i) => (
            <div key={i} className="group p-5 bg-slate-50 border-2 border-slate-100 rounded-[2rem] flex gap-5 items-start shadow-sm transition-all hover:bg-white hover:border-blue-200">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-lg shrink-0 group-hover:scale-105 transition-transform">
                {m.icon}
              </div>
              <div className="flex flex-col gap-1 flex-1">
                <div className="flex justify-between items-start">
                  <h4 className="text-[11px] font-black text-slate-900 leading-tight uppercase tracking-tight">{m.title}</h4>
                  <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg">~{Math.round(m.capex).toLocaleString()}€</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Financial Summary Dashboard */}
        <div className="bg-slate-900 rounded-[3rem] p-10 text-white flex justify-between items-center shadow-2xl relative overflow-hidden mb-12">
          {/* Visual Decorations */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-[60px] -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-600/5 rounded-full blur-[40px] -ml-24 -mb-24"></div>
          
          <div className="flex-1 space-y-8 relative z-10">
            <h3 className="text-blue-400 font-black text-[12px] uppercase tracking-[0.3em] leading-none">Análise Consolidada de Investimento</h3>
            <div className="grid grid-cols-2 gap-y-8 gap-x-12">
              <FinanceRow label="CAPEX Total" value={`${Math.round(report.totalCapex).toLocaleString()} €`} sub="Investimento Previsto" />
              <FinanceRow label="OPEX Projetado" value={`${Math.round(report.opexNew).toLocaleString()} €`} sub="Custo Anual Pós-MM" highlight="text-emerald-400" />
              <FinanceRow label="Poupança Anual" value={`${Math.round(report.reductionEuro).toLocaleString()} €`} sub="Ganhos Operacionais" highlight="text-blue-400" />
              <FinanceRow label="Tempo ROI" value={`${report.roi.toFixed(1)} Anos`} sub="Período de Payback" highlight="text-orange-400" />
            </div>
          </div>

          <div className="text-center bg-white/5 p-6 rounded-[2.5rem] border border-white/10 backdrop-blur-xl shrink-0 ml-10 flex flex-col items-center shadow-2xl relative z-10">
            <p className="text-[9px] font-black text-blue-400 uppercase mb-4 tracking-[0.2em]">Classe Alvo</p>
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center text-4xl font-black shadow-2xl ring-4 ring-white/10 ${ENERGY_LABEL_COLORS[report.targetClass]} ${ENERGY_LABEL_TEXT[report.targetClass]}`}>
              {report.targetClass}
            </div>
            <p className="text-[8px] text-white/40 mt-4 font-bold uppercase tracking-tight">Cenário Ideal</p>
          </div>
        </div>

        {/* Legal Disclaimer & Footer */}
        <div className="mt-auto pt-8 border-t-2 border-slate-50">
          <div className="bg-slate-50 p-6 rounded-3xl mb-8">
            <h4 className="text-[10px] font-black text-slate-900 uppercase mb-2 tracking-widest">Notas Técnicas e Isenção de Responsabilidade</h4>
            <p className="text-[8px] text-slate-400 leading-relaxed font-bold uppercase italic opacity-80">
              O PLANO DE MELHORIA APRESENTADO NESTE RELATÓRIO É RESULTADO DE UMA SIMULAÇÃO TÉCNICA PARAMÉTRICA. OS VALORES DE INVESTIMENTO (CAPEX) E ECONOMIA OPERACIONAL (OPEX) SÃO ESTIMATIVAS BASEADAS EM CUSTOS MÉDIOS DE MERCADO PARA O ANO DE 2024 EM PORTUGAL. ESTE DOCUMENTO NÃO SUBSTITUI O CERTIFICADO ENERGÉTICO OBRIGATÓRIO PARA TRANSAÇÕES IMOBILIÁRIAS E DEVE SER VALIDADO POR UMA AUDITORIA ENERGÉTICA NO LOCAL ANTES DE QUALQUER DECISÃO DE INVESTIMENTO.
            </p>
          </div>
          
          <div className="flex justify-between items-end">
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-900 uppercase tracking-tight">K-SCEPROLOW Professional Suite v1.2</p>
              <p className="text-[9px] text-slate-500 font-bold uppercase">Engineering Simulation Technology</p>
            </div>
            <div className="text-right flex flex-col items-end gap-2">
              <div className="w-16 h-16 border-2 border-slate-100 flex items-center justify-center text-slate-200 mb-1 p-2 bg-slate-50 rounded-xl">
                <svg className="w-full h-full opacity-20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
              </div>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Pág. 02</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        .a4-page {
          box-sizing: border-box;
          page-break-after: always;
        }

        @media print {
          body { background: white !important; padding: 0 !important; overflow: visible !important; }
          .no-print { display: none !important; }
          .fixed { position: relative !important; background: white !important; padding: 0 !important; width: auto !important; height: auto !important; overflow: visible !important; }
          
          .a4-page {
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
            padding: 15mm !important;
            width: 210mm !important;
            height: 297mm !important;
            page-break-after: always;
          }
          
          /* Force page breaks for browsers that ignore standard rules */
          .a4-page:last-child {
            page-break-after: auto;
          }
        }
      `}</style>
    </div>
  );
};

const DetailCard: React.FC<{ label: string; value: string; icon: string }> = ({ label, value, icon }) => (
  <div className="bg-white border border-slate-100 rounded-[1.5rem] p-3 shadow-sm flex items-center gap-4 transition-all hover:border-blue-100">
    <span className="text-2xl bg-slate-50 w-12 h-12 flex items-center justify-center rounded-xl shadow-inner shrink-0">{icon}</span>
    <div className="flex flex-col gap-0.5 overflow-hidden">
      <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter leading-none">{label}</span>
      <span className="text-[13px] font-black text-slate-900 leading-none truncate">{value}</span>
    </div>
  </div>
);

const FinanceRow: React.FC<{ label: string; value: string; sub: string; highlight?: string }> = ({ label, value, sub, highlight = "text-white" }) => (
  <div className="flex flex-col gap-1 border-l-2 border-white/10 pl-4">
    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">{label}</span>
    <span className={`text-xl font-black leading-none my-1 ${highlight}`}>{value}</span>
    <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tight">{sub}</span>
  </div>
);

export default EnergyCertificate;
