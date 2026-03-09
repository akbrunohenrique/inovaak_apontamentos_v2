import React, { useState, useEffect } from 'react';
import {
  PrintLocation,
  PrintCategory,
  PrintMacroZona,
  getPrintLocations,
  getPrintCategories,
  getPrintMacroZonas
} from '../../../services/configService';
import { MapPin, Folders, LayoutGrid } from 'lucide-react';

import { CategorySection } from './print-locations/CategorySection';
import { ZonaSection } from './print-locations/ZonaSection';
import { ComposerSection } from './print-locations/ComposerSection';

export const PrintLocationsTab = () => {
  // Navigation
  const [activeTab, setActiveTab] = useState<'categories' | 'zonas' | 'composer'>('composer');

  // Master Data
  const [locations, setLocations] = useState<PrintLocation[]>([]);
  const [categories, setCategories] = useState<PrintCategory[]>([]);
  const [macroZonas, setMacroZonas] = useState<PrintMacroZona[]>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [locsData, catsData, zonasData] = await Promise.all([
        getPrintLocations(),
        getPrintCategories(),
        getPrintMacroZonas()
      ]);
      setLocations(locsData);
      setCategories(catsData);
      setMacroZonas(zonasData);
    } catch (error) {
      console.error('Failed to fetch print configurations', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Carregando locais...</div>;

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-brand-500/10 rounded-xl text-brand-500">
            <MapPin size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white">Locais de Estampa</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Gerencie Categorias, Zonas e a Montagem Final.</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 p-1 rounded-xl self-start">
          <button
            onClick={() => setActiveTab('categories')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'categories' ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            <Folders size={16} /> Categorias
          </button>
          <button
            onClick={() => setActiveTab('zonas')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'zonas' ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            <LayoutGrid size={16} /> Zonas Macros
          </button>
          <button
            onClick={() => setActiveTab('composer')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'composer' ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            <MapPin size={16} /> Compositor
          </button>
        </div>
      </div>

      {activeTab === 'categories' && (
        <CategorySection categories={categories} setCategories={setCategories} />
      )}

      {activeTab === 'zonas' && (
        <ZonaSection categories={categories} macroZonas={macroZonas} setMacroZonas={setMacroZonas} />
      )}

      {activeTab === 'composer' && (
        <ComposerSection categories={categories} macroZonas={macroZonas} locations={locations} setLocations={setLocations} />
      )}
    </div>
  );
};
