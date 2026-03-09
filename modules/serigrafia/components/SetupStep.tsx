import React, { useState } from 'react';
import {
  User, Hash, Palette, Layers, Users, MapPin,
  Plus, X, Play, ArrowLeft, Trash2
} from 'lucide-react';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { Select } from '../../../components/Select';
import { SerigrafiaProductionData } from '../../../types';
import { Operator, PrintLocation, MachineInfo } from '../../../services/configService';
import { ProgressiveLocationSelector } from './ProgressiveLocationSelector';

interface SetupStepProps {
  data: SerigrafiaProductionData;
  updateData: (updates: Partial<SerigrafiaProductionData>) => void;
  onStart: () => void;
  onBack: () => void;
  layoutInput: string;
  setLayoutInput: (val: string) => void;
  handleAddLayout: () => void;
  handleRemoveLayout: (layout: string) => void;
  handleRemoveLocation: (loc: string) => void;
  opInput: string;
  setOpInput: (val: string) => void;
  handleAddOP: () => void;
  handleRemoveOP: (op: string) => void;
  operators: Operator[];
  printLocationsList: PrintLocation[];
  machines: MachineInfo[];
}

export const SetupStep: React.FC<SetupStepProps> = ({
  data,
  updateData,
  onStart,
  onBack,
  layoutInput,
  setLayoutInput,
  handleAddLayout,
  handleRemoveLayout,
  handleRemoveLocation,
  opInput,
  setOpInput,
  handleAddOP,
  handleRemoveOP,
  operators,
  printLocationsList,
  machines
}) => {
  const [isAddingLocation, setIsAddingLocation] = useState(false);

  return (
    <div className="max-w-5xl mx-auto space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-300 ease-out">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <button onClick={onBack} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-brand-500 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-black font-montserrat text-slate-800 dark:text-white uppercase tracking-tight">Configurar Produção</h2>
        <div className="w-10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Coluna 1: Identificação e Ordem de Produção */}
        <div className="space-y-3">
          {/* Bloco 1: Identificação */}
          <div className="bg-white dark:bg-slate-950 dark:bg-slate-100 p-3 rounded-2xl border border-slate-100 dark:border-brand-500/20 shadow-sm space-y-2">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 flex items-center gap-2">
              <User size={12} className="text-brand-500" /> 1 - Identificação
            </h3>

            {/* Operador e Equipe */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
              <div>
                <Select
                  label="Operador"
                  value={data.operatorName}
                  onChange={(e) => updateData({ operatorName: e.target.value })}
                  options={operators.map(op => ({ value: op.name, label: op.name }))}
                  placeholder="Selecione..."
                  className="mb-0"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Equipe</label>
                <div className="flex flex-wrap gap-1.5">
                  {operators.filter(op => op.name !== data.operatorName).map(op => {
                    const isSelected = data.team.includes(op.name);
                    return (
                      <button
                        key={op.id}
                        onClick={() => {
                          const newTeam = isSelected
                            ? data.team.filter(t => t !== op.name)
                            : [...data.team, op.name];
                          updateData({ team: newTeam });
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${isSelected
                          ? 'bg-brand-500 border-brand-500 text-slate-900 dark:text-white'
                          : 'bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 border-slate-200 dark:border-slate-800 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-brand-500'
                          }`}
                      >
                        {op.name}
                      </button>
                    );
                  })}
                </div>
              </div>
              {/* Exibição automática do total de pessoas */}
              <div className="col-span-1 md:col-span-2 p-2 bg-slate-50 dark:bg-slate-950 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 dark:border-slate-700 flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Total de Pessoas</span>
                <span className="text-sm font-black text-brand-500">
                  {(data.operatorName ? 1 : 0) + (data.team ? data.team.length : 0)}
                </span>
              </div>
            </div>
          </div>

          {/* Bloco 2: Ordem de Produção */}
          <div className="bg-white dark:bg-slate-950 dark:bg-slate-100 p-3 rounded-2xl border border-slate-100 dark:border-brand-500/20 shadow-sm space-y-2">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 flex items-center gap-2">
              <Hash size={12} className="text-brand-500" /> 2 - Ordem de Produção
            </h3>

            {/* OP e Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start mt-2">
              <div className="space-y-2">
                <div className="space-y-0">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Número da OP</label>
                  <div className="flex gap-1.5">
                    <Input
                      label=""
                      value={opInput}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        setOpInput(val);
                      }}
                      placeholder="Ex: 12345"
                      icon={<Hash size={14} className="text-brand-500" />}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddOP()}
                      className="mb-0 flex-1"
                      type="number"
                      min="1"
                      step="1"
                    />
                    <Button onClick={handleAddOP} className="h-[46px] w-[46px] p-0 flex items-center justify-center rounded-xl">
                      <Plus size={18} />
                    </Button>
                  </div>
                </div>
                {/* Lista de OPs */}
                <div className="flex flex-wrap gap-1">
                  {Array.isArray(data.opNumber) && data.opNumber.map(op => (
                    <span key={op} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[10px] flex items-center gap-1">
                      {op}
                      <button onClick={() => handleRemoveOP(op)} className="hover:text-red-500 transition-colors">
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="space-y-0">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Layouts</label>
                  <div className="flex gap-1.5">
                    <Input
                      label=""
                      value={layoutInput}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        setLayoutInput(val);
                      }}
                      placeholder="Nº"
                      onKeyDown={(e) => e.key === 'Enter' && handleAddLayout()}
                      className="mb-0 flex-1"
                      type="number"
                      min="1"
                      step="1"
                    />
                    <Button onClick={handleAddLayout} className="h-[46px] w-[46px] p-0 flex items-center justify-center rounded-xl">
                      <Plus size={18} />
                    </Button>
                  </div>
                </div>
                {/* Lista de Layouts */}
                <div className="flex flex-wrap gap-1">
                  {data.layoutNumber.map(layout => (
                    <span key={layout} className="px-2 py-0.5 rounded-md bg-brand-500/10 border border-brand-500/30 text-brand-600 dark:text-brand-400 font-black text-[10px] flex items-center gap-1">
                      {layout}
                      <button onClick={() => handleRemoveLayout(layout)} className="hover:text-red-500 transition-colors">
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Sugestões de Layout */}
            <div className="space-y-1 mt-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Sugestões de Layout</label>
              <div className="flex flex-wrap gap-1 mt-1 mb-1">
                {Array.from({ length: 30 }, (_, i) => String(i + 1).padStart(2, '0')).map(num => {
                  const isSelected = data.layoutNumber.includes(num);
                  return (
                    <button
                      key={num}
                      onClick={() => {
                        const currentLayouts = Array.isArray(data.layoutNumber) ? data.layoutNumber : [];
                        if (currentLayouts.includes(num)) {
                          updateData({ layoutNumber: currentLayouts.filter(l => l !== num) });
                        } else {
                          updateData({ layoutNumber: [...currentLayouts, num] });
                        }
                      }}
                      className={`w-7 h-7 rounded-md border transition-all text-[10px] font-bold flex items-center justify-center ${isSelected
                        ? 'bg-brand-500 border-brand-500 text-slate-900 dark:text-white'
                        : 'bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 border-slate-200 dark:border-slate-800 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-brand-500/20'
                        }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-950 dark:bg-slate-100 p-3 rounded-2xl border border-slate-100 dark:border-brand-500/20 shadow-sm space-y-2">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 flex items-center gap-2">
              <Palette size={12} className="text-brand-500" /> 3 - Detalhes da Estampa
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => updateData({ printType: 'SILK_NORMAL' })}
                className={`p-1.5 rounded-xl border transition-all flex flex-col items-center gap-1 ${data.printType === 'SILK_NORMAL' ? 'bg-brand-500 border-brand-500 text-slate-900 dark:text-white' : 'bg-slate-50 dark:bg-slate-950 dark:bg-slate-800 border-transparent text-slate-500 dark:text-slate-400'}`}
              >
                <span className="font-black text-[10px] uppercase tracking-widest">Silk Normal</span>
              </button>
              <button
                onClick={() => updateData({ printType: 'RELEVO' })}
                className={`p-1.5 rounded-xl border transition-all flex flex-col items-center gap-1 ${data.printType === 'RELEVO' ? 'bg-brand-500 border-brand-500 text-slate-900 dark:text-white' : 'bg-slate-50 dark:bg-slate-950 dark:bg-slate-800 border-transparent text-slate-500 dark:text-slate-400'}`}
              >
                <span className="font-black text-[10px] uppercase tracking-widest">Relevo</span>
              </button>
            </div>

            <div className="space-y-2 mt-4">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">Locais Registrados</label>

              <div className="flex flex-wrap gap-1.5 mb-2">
                {data.printLocations.map(loc => (
                  <span key={loc} className="px-3 py-1.5 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-700 dark:text-brand-300 font-bold text-xs flex items-center gap-2">
                    {loc}
                    <button onClick={() => handleRemoveLocation(loc)} className="hover:text-red-500 transition-colors bg-white dark:bg-slate-950/50 dark:bg-slate-100/50 p-0.5 rounded-full">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>

              {isAddingLocation ? (
                <div className="p-3 bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800 dark:border-slate-700">
                  <ProgressiveLocationSelector
                    locations={printLocationsList}
                    onSelect={(loc) => {
                      if (!data.printLocations.includes(loc)) {
                        updateData({ printLocations: [...data.printLocations, loc] });
                      }
                      setIsAddingLocation(false);
                    }}
                    onCancel={() => setIsAddingLocation(false)}
                  />
                </div>
              ) : (
                <button
                  onClick={() => setIsAddingLocation(true)}
                  className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-brand-500 hover:text-brand-500 hover:bg-brand-50/50 dark:hover:bg-brand-500/10 transition-all text-slate-500 dark:text-slate-400 font-bold text-sm group"
                >
                  <Plus size={18} className="group-hover:scale-110 transition-transform" /> Adicionar Local da Estampa
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Coluna 2: Especificações Técnicas */}
        <div className="space-y-2">
          <div className="bg-white dark:bg-slate-950 dark:bg-slate-100 p-3 rounded-2xl border border-slate-100 dark:border-brand-500/20 shadow-sm space-y-2">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 flex items-center gap-2">
              <Layers size={12} className="text-brand-500" /> 4 - Especificações
            </h3>

            <div className="space-y-1 mt-2 mb-3">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Grupo de Berço</label>
              <div className="flex flex-wrap gap-2">
                {machines.map(machine => {
                  const isSelected = data.palletGroup.includes(machine.name);
                  return (
                    <button
                      key={machine.id}
                      onClick={() => {
                        const newGroups = isSelected
                          ? data.palletGroup.filter(g => g !== machine.name)
                          : [...data.palletGroup, machine.name];
                        updateData({ palletGroup: newGroups });
                      }}
                      className={`flex-1 min-w-[30%] py-2 px-3 rounded-lg text-xs font-bold transition-all border ${isSelected
                        ? 'bg-brand-500 border-brand-500 text-slate-900 dark:text-white'
                        : 'bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 border-slate-200 dark:border-slate-800 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-brand-500'
                        }`}
                    >
                      {machine.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              <Input
                label="Telas"
                type="number"
                min="1"
                step="1"
                value={data.screensCount.toString()}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  updateData({ screensCount: isNaN(val) ? 0 : Math.max(0, val) });
                }}
                icon={<Layers size={14} className="text-brand-500" />}
                className="text-sm py-0.5"
              />
              <Input
                label="Passadas"
                type="number"
                min="1"
                step="1"
                value={data.layersCount.toString()}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  updateData({ layersCount: isNaN(val) ? 0 : Math.max(0, val) });
                }}
                icon={<Palette size={14} className="text-brand-500" />}
                className="text-sm py-0.5"
              />
              <Input
                label="Berços"
                type="number"
                min="1"
                step="1"
                value={data.palletCapacity.toString()}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  updateData({ palletCapacity: isNaN(val) ? 0 : Math.max(0, val) });
                }}
                icon={<MapPin size={14} className="text-brand-500" />}
                className="text-sm py-0.5"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">Observações</label>
              <textarea
                value={data.observations}
                onChange={(e) => updateData({ observations: e.target.value })}
                placeholder="Obs..."
                className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-950 dark:bg-slate-800 border border-transparent focus:border-brand-500 outline-none transition-all text-sm font-medium text-slate-900 dark:text-white h-16 resize-none"
              />
            </div>
          </div>

          <Button
            onClick={onStart}
            className="w-full py-4 rounded-2xl text-lg font-black uppercase tracking-widest shadow-lg shadow-brand-500/20 flex items-center justify-center gap-3 group mt-auto"
          >
            <Play size={24} className="group-hover:scale-110 transition-transform" />
            Iniciar Produção
          </Button>
        </div>
      </div>
    </div>
  );
};
