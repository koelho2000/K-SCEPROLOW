
import React from 'react';

interface MethodologyModalProps {
  onClose: () => void;
}

const MethodologyModal: React.FC<MethodologyModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[110] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4 animate-in zoom-in duration-200">
      <div className="bg-white w-full max-w-lg max-h-[85vh] rounded-3xl overflow-hidden flex flex-col shadow-2xl">
        <header className="p-6 bg-slate-900 text-white flex justify-between items-center">
          <div>
            <h2 className="text-lg font-black tracking-tight leading-none uppercase">Metodologia de Cálculo</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">SCE / RECS Baseline</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 text-slate-700 leading-relaxed">
          <section>
            <h3 className="text-xs font-black text-blue-600 uppercase mb-3 border-b border-blue-100 pb-1">1. Classe Energética</h3>
            <p className="text-[12px] mb-4">
              A classe é determinada pelo rácio entre o <strong>IEE_s</strong> (Índice de Energia Primária Previsto) e o <strong>IEE_ref_s</strong> (Valor de Referência).
            </p>
            <div className="bg-slate-50 p-4 rounded-2xl font-mono text-[11px] text-center border border-slate-100">
              Rácio = IEE_prev_s / IEE_ref_s
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-2 text-[10px] font-bold">
              <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> A+: Rácio ≤ 0.25</li>
              <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-300"></span> A: Rácio ≤ 0.50</li>
              <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-yellow-400"></span> B: Rácio ≤ 0.75</li>
              <li className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-orange-500"></span> C: Rácio ≤ 1.50</li>
            </ul>
          </section>

          <section>
            <h3 className="text-xs font-black text-blue-600 uppercase mb-3 border-b border-blue-100 pb-1">2. Simulação de Consumos (Aquecimento/Arrefecimento)</h3>
            <p className="text-[12px] mb-4">
              As necessidades nominais (Qnic e Qnvc) baseiam-se na envolvente e nos fatores climáticos (V1-V3, I1-I3).
            </p>
            <div className="space-y-3">
              <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                <span className="text-[9px] font-black uppercase text-blue-800">Carga Térmica Envolvente</span>
                <p className="text-[11px] font-mono mt-1">U_médio * Área_Envolvente * ΔT * Fator_Solar</p>
              </div>
              <div className="bg-orange-50/50 p-3 rounded-xl border border-orange-100">
                <span className="text-[9px] font-black uppercase text-orange-800">Consumo Sistemas</span>
                <p className="text-[11px] font-mono mt-1">Necessidade / Eficiência_Sistema (COP/EER)</p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-black text-blue-600 uppercase mb-3 border-b border-blue-100 pb-1">3. Energia Primária (kgoe)</h3>
            <p className="text-[12px] mb-4">
              A energia final é convertida em primária usando os fatores nacionais (FP):
            </p>
            <div className="grid grid-cols-2 gap-4 text-center text-[11px]">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="font-black text-slate-800">Eletricidade</p>
                <p className="font-mono mt-1 text-blue-600">FP = 2.5</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="font-black text-slate-800">Gás Natural</p>
                <p className="font-mono mt-1 text-blue-600">FP = 1.0</p>
              </div>
            </div>
          </section>

          <section className="bg-emerald-900 text-white p-6 rounded-3xl shadow-xl shadow-emerald-900/20">
            <h3 className="text-xs font-black uppercase mb-4 text-emerald-400 tracking-widest">Compensação Renovável</h3>
            <p className="text-[11px] text-emerald-100 italic mb-4 leading-relaxed">
              "A produção renovável (FV ou Térmica) é abatida diretamente ao consumo bruto do sistema correspondente antes da conversão para energia primária."
            </p>
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-tighter">
              <span>Auto-consumo 100%</span>
              <span className="text-emerald-400">Metodologia SCE v1.2</span>
            </div>
          </section>
        </div>

        <footer className="p-4 border-t border-slate-100 bg-slate-50">
          <button 
            onClick={onClose}
            className="w-full bg-slate-900 text-white py-3 rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-lg active:scale-95 transition-all"
          >
            Entendido
          </button>
        </footer>
      </div>
    </div>
  );
};

export default MethodologyModal;
