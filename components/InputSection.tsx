
import React from 'react';

interface SectionProps {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export const Section: React.FC<SectionProps> = ({ title, icon, children }) => (
  <div className="p-3 border-b border-slate-100 last:border-0">
    <div className="flex items-center gap-1.5 mb-3">
      <div className="w-6 h-6 rounded bg-blue-50 flex items-center justify-center text-blue-600">
        {icon}
      </div>
      <h3 className="font-bold text-slate-800 text-[10px] uppercase tracking-tight leading-none">{title}</h3>
    </div>
    <div className="space-y-4">
      {children}
    </div>
  </div>
);

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (val: number) => void;
}

export const SliderField: React.FC<SliderProps> = ({ label, value, min, max, step, unit, onChange }) => (
  <div className="space-y-1.5">
    <div className="flex justify-between items-center">
      <label className="text-[9px] font-bold text-slate-400 uppercase leading-none">{label}</label>
      <span className="text-[10px] font-bold text-blue-600 px-1.5 py-0.5 bg-blue-50 rounded leading-none border border-blue-100">
        {value} {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
    />
  </div>
);

interface SelectProps {
  label: string;
  options: string[];
  value: string;
  onChange: (val: string) => void;
}

export const SelectField: React.FC<SelectProps> = ({ label, options, value, onChange }) => (
  <div className="space-y-1.5">
    <label className="text-[9px] font-bold text-slate-400 uppercase leading-none">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-semibold text-slate-700 focus:ring-1 focus:ring-blue-500 outline-none appearance-none cursor-pointer"
      style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '0.75rem' }}
    >
      {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  </div>
);
