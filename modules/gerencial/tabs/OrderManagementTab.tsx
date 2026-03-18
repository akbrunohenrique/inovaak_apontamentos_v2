import React, { useState } from 'react';
import { Search, Filter, Plus, ChevronRight, AlertCircle, ShoppingCart } from 'lucide-react';
import { OPCategory } from '../../../types';

// Mock de Pedidos do Tiny ERP
const MOCK_ORDERS = [
  { id: '1', numero: 10245, cliente: 'Lojas Americanas', data: '2024-03-14', status: 'Aprovado', itens: 120 },
  { id: '2', numero: 10246, cliente: 'Mercado Livre', data: '2024-03-15', status: 'Aprovado', itens: 85 },
  { id: '3', numero: 10247, cliente: 'Renner S.A.', data: '2024-03-15', status: 'Pendente', itens: 250 },
];

export const OrderManagementTab: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<OPCategory>(OPCategory.PADRAO);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Buscar por número ou cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-brand-500 transition-all font-bold text-sm uppercase tracking-tight"
          />
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select 
            className="flex-1 md:w-48 px-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-brand-500 font-bold text-xs uppercase tracking-tight"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as OPCategory)}
          >
            <option value={OPCategory.PADRAO}>📦 OP PADRÃO</option>
            <option value={OPCategory.REPOSICAO}>🔄 OP REPOSIÇÃO</option>
            <option value={OPCategory.PERDA}>⚠️ OP PERDA</option>
          </select>
          <button className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
            <Filter size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {MOCK_ORDERS.map((order) => (
          <div 
            key={order.id}
            className="group bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 hover:border-brand-500/50 hover:shadow-xl hover:shadow-brand-500/5 transition-all duration-300"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 group-hover:bg-brand-500 group-hover:text-white transition-colors duration-300">
                  <ShoppingCart size={24} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight">#{order.numero}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                      order.status === 'Aprovado' 
                        ? 'bg-emerald-900/10 text-emerald-500 border-emerald-900/20' 
                        : 'bg-amber-900/10 text-amber-500 border-amber-900/20'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-0.5">{order.cliente}</p>
                </div>
              </div>

              <div className="hidden md:flex flex-col items-end">
                <p className="text-2xl font-black text-brand-500 leading-none">{order.itens}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">PEÇAS TOTAIS</p>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  className="px-6 py-2 bg-brand-500 text-white dark:text-slate-900 text-xs font-black rounded-xl hover:shadow-lg hover:shadow-brand-500/30 transition-all uppercase tracking-widest active:scale-95"
                  onClick={() => alert(`Gerando OP ${selectedCategory} para o pedido ${order.numero}`)}
                >
                  GERAR OP
                </button>
                <button className="p-2 text-slate-400 hover:text-brand-500 transition-colors">
                  <ChevronRight size={24} />
                </button>
              </div>
            </div>

            {selectedCategory === OPCategory.PERDA && (
              <div className="mt-4 p-3 bg-red-900/10 border border-red-900/20 rounded-2xl flex items-center gap-3 animate-in fade-in zoom-in-95 duration-200">
                <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
                <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest leading-relaxed">
                  ATENÇÃO: Criar uma OP de PERDA impactará os indicadores de qualidade e exige justificativa no apontamento.
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
