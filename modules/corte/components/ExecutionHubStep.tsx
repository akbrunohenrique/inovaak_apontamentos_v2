import React, { useState } from 'react';
import { Layers, Zap, ArrowLeft, FileText, User, Package, Scissors, Clock, CheckCircle2, Play, PauseCircle, LayoutGrid, List, Eye, Copy } from 'lucide-react';
import { CorteProductionData, CorteFinishedRecord, CorteExecucao } from '../../../types';
import { ConfirmModal } from '../../../components/ConfirmModal';
import { AlertModal } from '../../../components/AlertModal';
import { CorteExecutionDetailsModal } from './CorteExecutionDetailsModal';

interface ExecutionHubStepProps {
    planoCorteId: string;
    sessionData: CorteProductionData;
    executionStatus?: 'PLANEJAMENTO' | 'EM_PRODUCAO' | 'FINALIZADA';
    execucoes?: CorteExecucao[];
    history: CorteFinishedRecord[];
    onStartStandard: () => void;
    onStartSimple: () => void;
    onResumeExecucao?: (id: string) => void;
    onCloneExecucao?: (execId: string) => void;
    onFinishPlanoCorte: () => void;
    onBack: () => void;
}

export const ExecutionHubStep: React.FC<ExecutionHubStepProps> = ({
    planoCorteId,
    sessionData,
    executionStatus,
    execucoes = [],
    history,
    onStartStandard,
    onStartSimple,
    onResumeExecucao,
    onCloneExecucao,
    onFinishPlanoCorte,
    onBack
}) => {
    const [viewMode, setViewMode] = useState<'BOARD' | 'LIST'>('BOARD');
    const [showFinishConfirm, setShowFinishConfirm] = useState(false);
    const [showBlockedAlert, setShowBlockedAlert] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<CorteFinishedRecord | null>(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [validationAlert, setValidationAlert] = useState<string | null>(null);

    const handleViewRecord = (record: CorteFinishedRecord) => {
        setSelectedRecord(record);
        setShowDetailsModal(true);
    };

    const executionHistory = history.filter(r => r.planoCorteId === planoCorteId);

    const plannedOps = execucoes.filter(o => o.status === 'PLANNED');
    const activeOps = execucoes.filter(o => ['RISCO', 'ENFESTO', 'CORTE', 'SIMPLE_CUT'].includes(o.status));

    const hasRunningOperations = activeOps.length > 0;

    const formatDuration = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
        return `${m}m ${String(s).padStart(2, '0')}s`;
    };

    const handleFinishClick = () => {
        if (hasRunningOperations) {
            setShowBlockedAlert(true);
            return;
        }

        const totalOps = execucoes.length + executionHistory.length;
        if (totalOps === 0) {
            setValidationAlert('Não é possível finalizar um plano de corte de corte sem registrar ao menos 1 sub-corte (Padrão ou Expresso).');
            return;
        }

        setShowFinishConfirm(true);
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'RISCO': return 'Risco';
            case 'ENFESTO': return 'Enfesto';
            case 'CORTE': return 'Corte';
            case 'SIMPLE_CUT': return 'Corte Simples';
            default: return status;
        }
    };

    const renderOperationCard = (op: CorteExecucao, variant: 'planned' | 'active' | 'finished', record?: CorteFinishedRecord, idx?: number) => {
        if (variant === 'finished' && record) {
            const isStandard = record.type === 'STANDARD';
            const totalDuration = isStandard
                ? ((record.riscoEndTime - record.riscoStartTime) + (record.enfestoEndTime - record.enfestoStartTime) + (record.corteEndTime - record.corteStartTime)) / 1000
                : 0;
            return (
                <div
                    key={record.id || idx}
                    onClick={() => handleViewRecord(record)}
                    className="bg-white dark:bg-slate-950 dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-emerald-200 dark:border-emerald-500/30 cursor-pointer hover:shadow-md hover:border-emerald-400 dark:hover:border-emerald-400/50 transition-all group/card"
                >
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex gap-2 items-center">
                            <div className={`p-1.5 rounded-lg ${isStandard ? 'bg-brand-500/10 text-brand-500' : 'bg-amber-500/10 text-amber-500'}`}>
                                {isStandard ? <Layers size={14} /> : <Zap size={14} />}
                            </div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                {isStandard ? 'Padrão' : 'Expresso'}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Eye size={14} className="text-slate-300 opacity-0 group-hover/card:opacity-100 transition-opacity" />
                            <CheckCircle2 size={16} className="text-emerald-500" />
                        </div>
                    </div>
                    <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 mb-2">
                        <span className="text-[10px] font-black tracking-widest text-slate-400 block mb-1">ID: {record.id.substring(0, 4).toUpperCase()}</span>
                        {record.products?.length > 0 ? record.products.join(', ') : 'Execução #' + ((idx || 0) + 1)}
                    </h4>
                    <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400">
                        <span>{record.date}</span>
                        {isStandard && totalDuration > 0 && (
                            <span className="font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1">
                                <Clock size={10} /> {formatDuration(Math.round(totalDuration))}
                            </span>
                        )}
                    </div>
                </div>
            );
        }

        if (variant === 'planned') {
            return (
                <div key={op.id} className="bg-white dark:bg-slate-950 dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 group hover:border-brand-500 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                        <div className={`p-2 rounded-xl ${op.type === 'STANDARD' ? 'bg-brand-500/10 text-brand-500' : 'bg-amber-500/10 text-amber-500'}`}>
                            {op.type === 'STANDARD' ? <Layers size={16} /> : <Zap size={16} />}
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            {op.type === 'STANDARD' ? 'Padrão' : 'Expresso'}
                        </span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-800 dark:text-white mb-4 line-clamp-2">
                        <span className="text-[10px] font-black tracking-widest text-slate-400 block mb-1">ID: {op.id.substring(0, 4).toUpperCase()}</span>
                        {op.data.products?.length > 0 ? op.data.products.join(', ') : 'Nova Execução'}
                    </h4>
                    <div className="flex gap-2">
                        <button
                            onClick={() => onResumeExecucao && onResumeExecucao(op.id)}
                            className="flex-1 bg-slate-100 dark:bg-slate-900 hover:bg-brand-500 dark:bg-slate-700 dark:hover:bg-brand-500 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs font-black py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
                        >
                            <Play size={14} /> INICIAR
                        </button>
                        {executionStatus !== 'FINALIZADA' && onCloneExecucao && (
                            <button
                                onClick={() => onCloneExecucao(op.id)}
                                className="bg-slate-100 dark:bg-slate-900 hover:bg-violet-500 dark:bg-slate-700 dark:hover:bg-violet-500 text-slate-500 dark:text-slate-400 hover:text-white text-xs font-black py-2.5 px-3 rounded-xl transition-colors flex items-center justify-center"
                                title="Clonar execução"
                            >
                                <Copy size={14} />
                            </button>
                        )}
                    </div>
                </div>
            );
        }

        // Active
        const isPaused = (op.status === 'ENFESTO' && op.enfesto?.isPaused) ||
            (op.status === 'CORTE' && op.corte?.isPaused) ||
            (op.status === 'SIMPLE_CUT' && op.simpleCut?.isPaused);
        return (
            <div key={op.id} className="bg-white dark:bg-slate-950 dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-brand-200 dark:border-brand-500/30">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex gap-2 items-center">
                        <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
                        <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-500/30 px-2 py-0.5 rounded-md uppercase tracking-wider">
                            {getStatusLabel(op.status)}
                        </span>
                    </div>
                    {isPaused && (
                        <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-md">
                            <PauseCircle size={12} /> PAUSADO
                        </span>
                    )}
                </div>
                <h4 className="font-bold text-sm text-slate-800 dark:text-white mb-4 line-clamp-2">
                    <span className="text-[10px] font-black tracking-widest text-slate-400 block mb-1">ID: {op.id.substring(0, 4).toUpperCase()}</span>
                    {op.data.products?.length > 0 ? op.data.products.join(', ') : (op.type === 'STANDARD' ? 'Corte Padrão' : 'Corte Expresso')}
                </h4>
                <button
                    onClick={() => onResumeExecucao && onResumeExecucao(op.id)}
                    className="w-full bg-brand-50 hover:bg-brand-500 dark:bg-brand-900/20 dark:hover:bg-brand-500 text-brand-700 hover:text-slate-900 dark:hover:text-white text-xs font-black py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 border border-brand-200 hover:border-transparent dark:border-brand-500/30"
                >
                    <Play size={14} /> CONTINUAR
                </button>
            </div>
        );
    };

    // ---- LIST VIEW HELPERS ----
    const renderListRow = (op: CorteExecucao, variant: 'planned' | 'active') => {
        const isPaused = variant === 'active' && (
            (op.status === 'ENFESTO' && op.enfesto?.isPaused) ||
            (op.status === 'CORTE' && op.corte?.isPaused) ||
            (op.status === 'SIMPLE_CUT' && op.simpleCut?.isPaused)
        );

        const typeIcon = op.type === 'STANDARD' ? <Layers size={14} /> : <Zap size={14} />;
        const typeColor = op.type === 'STANDARD' ? 'text-brand-500 bg-brand-500/10' : 'text-amber-500 bg-amber-500/10';

        return (
            <div key={op.id} className={`flex items-center gap-4 bg-white dark:bg-slate-950 dark:bg-slate-800 p-3 rounded-xl border ${variant === 'active' ? 'border-brand-200 dark:border-brand-500/30' : 'border-slate-200 dark:border-slate-800 dark:border-slate-700'} hover:shadow-sm transition-all`}>
                <div className={`p-2 rounded-lg shrink-0 ${typeColor}`}>
                    {typeIcon}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 dark:text-white truncate">
                        <span className="text-[10px] font-black text-slate-400 mr-2">#{op.id.substring(0, 4).toUpperCase()}</span>
                        {op.data.products?.length > 0 ? op.data.products.join(', ') : (variant === 'planned' ? 'Nova Execução' : op.type === 'STANDARD' ? 'Corte Padrão' : 'Corte Expresso')}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">{op.type === 'STANDARD' ? 'Padrão' : 'Expresso'}</span>
                        {variant === 'active' && (
                            <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400 bg-brand-100 dark:bg-brand-900/30 px-1.5 py-0.5 rounded uppercase">{getStatusLabel(op.status)}</span>
                        )}
                        {isPaused && (
                            <span className="text-[10px] font-bold text-amber-600 flex items-center gap-0.5 bg-amber-100 dark:bg-amber-900/30 px-1.5 py-0.5 rounded">
                                <PauseCircle size={10} /> PAUSADO
                            </span>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    {variant === 'planned' && executionStatus !== 'FINALIZADA' && onCloneExecucao && (
                        <button
                            onClick={() => onCloneExecucao(op.id)}
                            className="px-3 py-2 rounded-xl text-xs font-black transition-colors flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 hover:bg-violet-500 dark:bg-slate-700 dark:hover:bg-violet-500 text-slate-500 dark:text-slate-400 hover:text-white"
                            title="Clonar execução"
                        >
                            <Copy size={12} />
                        </button>
                    )}
                    <button
                        onClick={() => onResumeExecucao && onResumeExecucao(op.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-black transition-colors flex items-center gap-2 ${variant === 'planned'
                            ? 'bg-slate-100 dark:bg-slate-900 hover:bg-brand-500 dark:bg-slate-700 dark:hover:bg-brand-500 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                            : 'bg-brand-50 hover:bg-brand-500 dark:bg-brand-900/20 dark:hover:bg-brand-500 text-brand-700 hover:text-slate-900 dark:hover:text-white border border-brand-200 hover:border-transparent dark:border-brand-500/30'
                            }`}
                    >
                        <Play size={12} /> {variant === 'planned' ? 'INICIAR' : 'CONTINUAR'}
                    </button>
                </div>
            </div>
        );
    };

    const renderHistoryListRow = (record: CorteFinishedRecord, idx: number) => {
        const isStandard = record.type === 'STANDARD';
        const totalDuration = isStandard
            ? ((record.riscoEndTime - record.riscoStartTime) + (record.enfestoEndTime - record.enfestoStartTime) + (record.corteEndTime - record.corteStartTime)) / 1000
            : 0;

        return (
            <div
                key={record.id || idx}
                onClick={() => handleViewRecord(record)}
                className="flex items-center gap-4 bg-white dark:bg-slate-950 dark:bg-slate-800 p-3 rounded-xl border border-emerald-200 dark:border-emerald-500/30 cursor-pointer hover:shadow-md hover:border-emerald-400 dark:hover:border-emerald-400/50 transition-all group/row"
            >
                <div className={`p-2 rounded-lg shrink-0 ${isStandard ? 'bg-brand-500/10 text-brand-500' : 'bg-amber-500/10 text-amber-500'}`}>
                    {isStandard ? <Layers size={14} /> : <Zap size={14} />}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300 truncate">
                        <span className="text-[10px] font-black text-slate-400 mr-2">#{record.id.substring(0, 4).toUpperCase()}</span>
                        {record.products?.length > 0 ? record.products.join(', ') : 'Execução #' + (idx + 1)}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-slate-400">{record.date}</span>
                        {isStandard && totalDuration > 0 && (
                            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-0.5">
                                <Clock size={9} /> {formatDuration(Math.round(totalDuration))}
                            </span>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <Eye size={14} className="text-slate-300 opacity-0 group-hover/row:opacity-100 transition-opacity" />
                    <CheckCircle2 size={16} className="text-emerald-500" />
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 dark:hover:bg-slate-200 rounded-full transition-colors">
                        <ArrowLeft size={24} />
                    </button>
                    <div>
                        <h2 className="text-3xl font-black text-slate-800 dark:text-white">{planoCorteId}</h2>
                        <div className="flex items-center gap-3 mt-1">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Painel do Plano de Corte</p>
                            {executionStatus === 'PLANEJAMENTO' && <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-2 py-0.5 rounded-md uppercase tracking-wider">PLANEJAMENTO</span>}
                            {executionStatus === 'EM_PRODUCAO' && <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-md uppercase tracking-wider">EM PRODUÇÃO</span>}
                            {executionStatus === 'FINALIZADA' && <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 rounded-md uppercase tracking-wider">FINALIZADA</span>}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* View Toggle */}
                    <div className="flex bg-slate-100 dark:bg-slate-900 dark:bg-slate-800 rounded-xl p-1 border border-slate-200 dark:border-slate-800 dark:border-slate-700">
                        <button
                            onClick={() => setViewMode('BOARD')}
                            className={`p-2 rounded-lg transition-colors ${viewMode === 'BOARD' ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 shadow-sm text-brand-500' : 'text-slate-400 hover:text-slate-600'}`}
                            title="Visualização em Quadro"
                        >
                            <LayoutGrid size={18} />
                        </button>
                        <button
                            onClick={() => setViewMode('LIST')}
                            className={`p-2 rounded-lg transition-colors ${viewMode === 'LIST' ? 'bg-white dark:bg-slate-950 dark:bg-slate-700 shadow-sm text-brand-500' : 'text-slate-400 hover:text-slate-600'}`}
                            title="Visualização em Lista"
                        >
                            <List size={18} />
                        </button>
                    </div>

                    {executionStatus !== 'FINALIZADA' && (
                        <button
                            onClick={handleFinishClick}
                            className="bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 font-bold text-sm uppercase tracking-widest px-4 py-2 rounded-xl transition-colors border border-emerald-200 dark:border-emerald-800 flex items-center gap-2"
                        >
                            <CheckCircle2 size={18} /> Finalizar Plano de Corte
                        </button>
                    )}
                </div>
            </div>

            {/* Dados do Plano de Corte */}
            <div className="bg-white dark:bg-slate-950 dark:bg-slate-800 rounded-[2rem] shadow-sm border border-slate-200 dark:border-slate-800 dark:border-slate-700 p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-brand-500/10 rounded-xl">
                            <User size={18} className="text-brand-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Solicitante</p>
                            <p className="text-sm font-bold text-slate-800 dark:text-white">{sessionData.requesterName || sessionData.operatorName}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-blue-500/10 rounded-xl">
                            <FileText size={18} className="text-blue-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">OPs</p>
                            <p className="text-sm font-bold text-slate-800 dark:text-white">{(sessionData.opNumbers || []).join(', ')}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-emerald-500/10 rounded-xl">
                            <Package size={18} className="text-emerald-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Produto</p>
                            <p className="text-sm font-bold text-slate-800 dark:text-white">{(sessionData.products || []).join(', ')}</p>
                        </div>
                    </div>
                    {sessionData.selectedParts && sessionData.selectedParts.length > 0 && (
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-purple-500/10 rounded-xl">
                                <Scissors size={18} className="text-purple-500" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Partes</p>
                                <p className="text-sm font-bold text-slate-800 dark:text-white">{sessionData.selectedParts.join(', ')}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ====== BOARD VIEW ====== */}
            {viewMode === 'BOARD' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Column: Planejadas */}
                    <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 rounded-[2rem] p-4 border border-slate-200 dark:border-slate-800 dark:border-slate-700 space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="font-black text-slate-700 dark:text-slate-300 uppercase tracking-tight text-sm">Planejadas</h3>
                            <span className="bg-slate-200 dark:bg-slate-800 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-xs font-bold px-2.5 py-1 rounded-full">{plannedOps.length}</span>
                        </div>
                        {executionStatus !== 'FINALIZADA' && (
                            <div className="grid grid-cols-2 gap-2">
                                <button onClick={onStartStandard} className="bg-white dark:bg-slate-950 dark:bg-slate-800 hover:bg-brand-50 hover:border-brand-500 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-800 dark:border-slate-600 rounded-2xl p-3 flex flex-col items-center justify-center gap-2 transition-all shadow-sm group">
                                    <Layers size={24} className="text-brand-500 group-hover:scale-110 transition-transform" />
                                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 text-center uppercase">Add. Padrão</span>
                                </button>
                                <button onClick={onStartSimple} className="bg-white dark:bg-slate-950 dark:bg-slate-800 hover:bg-amber-50 hover:border-amber-500 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-800 dark:border-slate-600 rounded-2xl p-3 flex flex-col items-center justify-center gap-2 transition-all shadow-sm group">
                                    <Zap size={24} className="text-amber-500 group-hover:scale-110 transition-transform" />
                                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 text-center uppercase">Add. Expresso</span>
                                </button>
                            </div>
                        )}
                        <div className="space-y-3">
                            {plannedOps.map(op => renderOperationCard(op, 'planned'))}
                        </div>
                    </div>

                    {/* Column: Em Execução */}
                    <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 rounded-[2rem] p-4 border border-slate-200 dark:border-slate-800 dark:border-slate-700 space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="font-black text-slate-700 dark:text-slate-300 uppercase tracking-tight text-sm">Em Execução</h3>
                            <span className="bg-brand-500 text-slate-900 dark:text-white text-xs font-bold px-2.5 py-1 rounded-full">{activeOps.length}</span>
                        </div>
                        <div className="space-y-3">
                            {activeOps.map(op => renderOperationCard(op, 'active'))}
                            {activeOps.length === 0 && (
                                <div className="text-center py-8 text-slate-400 text-sm font-medium">Nenhum plano de corte em andamento</div>
                            )}
                        </div>
                    </div>

                    {/* Column: Concluídas */}
                    <div className="bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 rounded-[2rem] p-4 border border-slate-200 dark:border-slate-800 dark:border-slate-700 space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="font-black text-slate-700 dark:text-slate-300 uppercase tracking-tight text-sm">Concluídas</h3>
                            <span className="bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{executionHistory.length}</span>
                        </div>
                        <div className="space-y-3">
                            {executionHistory.length === 0 ? (
                                <div className="text-center py-8 text-slate-400 text-sm font-medium">Nenhum plano de corte concluída</div>
                            ) : (
                                executionHistory.map((record, idx) => renderOperationCard({} as CorteExecucao, 'finished', record, idx))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ====== LIST VIEW ====== */}
            {viewMode === 'LIST' && (
                <div className="space-y-6">
                    {/* Add Buttons */}
                    {executionStatus !== 'FINALIZADA' && (
                        <div className="flex gap-3">
                            <button onClick={onStartStandard} className="bg-white dark:bg-slate-950 dark:bg-slate-800 hover:bg-brand-50 hover:border-brand-500 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-800 dark:border-slate-600 rounded-xl px-4 py-3 flex items-center gap-3 transition-all shadow-sm group">
                                <Layers size={20} className="text-brand-500 group-hover:scale-110 transition-transform" />
                                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Add. Padrão</span>
                            </button>
                            <button onClick={onStartSimple} className="bg-white dark:bg-slate-950 dark:bg-slate-800 hover:bg-amber-50 hover:border-amber-500 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-800 dark:border-slate-600 rounded-xl px-4 py-3 flex items-center gap-3 transition-all shadow-sm group">
                                <Zap size={20} className="text-amber-500 group-hover:scale-110 transition-transform" />
                                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Add. Expresso</span>
                            </button>
                        </div>
                    )}

                    {/* Em Execução Section */}
                    {activeOps.length > 0 && (
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <h3 className="font-black text-brand-500 uppercase tracking-widest text-sm">Em Execução</h3>
                                <div className="h-px bg-slate-200 dark:bg-slate-800 dark:bg-slate-700 flex-1" />
                                <span className="bg-brand-500 text-slate-900 dark:text-white text-xs font-bold px-2.5 py-1 rounded-full">{activeOps.length}</span>
                            </div>
                            <div className="space-y-2">
                                {activeOps.map(op => renderListRow(op, 'active'))}
                            </div>
                        </div>
                    )}

                    {/* Planejadas Section */}
                    {plannedOps.length > 0 && (
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <h3 className="font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-sm">Planejadas</h3>
                                <div className="h-px bg-slate-200 dark:bg-slate-800 dark:bg-slate-700 flex-1" />
                                <span className="bg-slate-200 dark:bg-slate-800 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-xs font-bold px-2.5 py-1 rounded-full">{plannedOps.length}</span>
                            </div>
                            <div className="space-y-2">
                                {plannedOps.map(op => renderListRow(op, 'planned'))}
                            </div>
                        </div>
                    )}

                    {/* Concluídas Section */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <h3 className="font-black text-emerald-500 uppercase tracking-widest text-sm">Concluídas</h3>
                            <div className="h-px bg-slate-200 dark:bg-slate-800 dark:bg-slate-700 flex-1" />
                            <span className="bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{executionHistory.length}</span>
                        </div>
                        <div className="space-y-2">
                            {executionHistory.length === 0 ? (
                                <div className="text-center py-6 text-slate-400 text-sm font-medium bg-slate-50 dark:bg-slate-950 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 dark:border-slate-700">Nenhum plano de corte concluída</div>
                            ) : (
                                executionHistory.map((record, idx) => renderHistoryListRow(record, idx))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modals */}
            <ConfirmModal
                isOpen={showFinishConfirm}
                title="Finalizar Plano de Corte?"
                message="Tem certeza que deseja finalizar este plano de corte? Nenhuma nova execução poderá ser adicionada."
                confirmText="Finalizar"
                onConfirm={() => {
                    setShowFinishConfirm(false);
                    onFinishPlanoCorte();
                }}
                onCancel={() => setShowFinishConfirm(false)}
            />

            <AlertModal
                isOpen={showBlockedAlert}
                title="Execuções em andamento"
                message="Existem execuções em andamento. Finalize ou pause todas as operações antes de encerrar o plano de corte."
                onClose={() => setShowBlockedAlert(false)}
            />

            <AlertModal
                isOpen={!!validationAlert}
                title="Atenção"
                message={validationAlert || ''}
                onClose={() => setValidationAlert(null)}
            />

            <CorteExecutionDetailsModal
                isOpen={showDetailsModal}
                record={selectedRecord}
                onClose={() => setShowDetailsModal(false)}
            />
        </div>
    );
};
