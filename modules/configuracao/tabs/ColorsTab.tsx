import React, { useState, useEffect } from 'react';
import {
    FabricColorCategory,
    FabricColor,
    FabricColorVariation,
    getFabricColorCategories,
    getFabricColors,
    getFabricColorVariations,
} from '../../../services/configService';
import { Palette, Folders, Droplets } from 'lucide-react';

import { CategorySection } from './colors/CategorySection';
import { ColorSection } from './colors/ColorSection';
import { ComposerSection } from './colors/ComposerSection';

export const ColorsTab: React.FC = () => {
    // Navigation
    const [activeTab, setActiveTab] = useState<'categories' | 'colors' | 'composer'>('composer');

    // Master Data
    const [categories, setCategories] = useState<FabricColorCategory[]>([]);
    const [colors, setColors] = useState<FabricColor[]>([]);
    const [variations, setVariations] = useState<FabricColorVariation[]>([]);

    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [catsRes, colsRes, varsRes] = await Promise.all([
                getFabricColorCategories(),
                getFabricColors(),
                getFabricColorVariations()
            ]);
            setCategories(catsRes);
            setColors(colsRes);
            setVariations(varsRes);
        } catch (error) {
            console.error('Error fetching colors data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Carregando cores...</div>;

    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-brand-500/10 rounded-xl text-brand-500">
                        <Palette size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 dark:text-white">Cores de Tecido</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">Gerencie Categorias, Cores e a Montagem Final.</p>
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
                        onClick={() => setActiveTab('colors')}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'colors' ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                        <Palette size={16} /> Cores
                    </button>
                    <button
                        onClick={() => setActiveTab('composer')}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'composer' ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                        <Droplets size={16} /> Compositor
                    </button>
                </div>
            </div>

            {/* TAB: CATEGORIAS */}
            {activeTab === 'categories' && (
                <CategorySection categories={categories} setCategories={setCategories} />
            )}

            {/* TAB: CORES */}
            {activeTab === 'colors' && (
                <ColorSection categories={categories} colors={colors} setColors={setColors} />
            )}

            {/* TAB: COMPOSITOR */}
            {activeTab === 'composer' && (
                <ComposerSection categories={categories} colors={colors} variations={variations} setVariations={setVariations} />
            )}
        </div>
    );
};
