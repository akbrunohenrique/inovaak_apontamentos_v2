import React, { useState, useEffect } from 'react';
import {
  Menu, ChevronLeft, ChevronRight, LayoutDashboard,
  History, Factory, X, Home, Moon, Sun
} from 'lucide-react';

export interface SidebarItem {
  id: string;
  label: string;
  status?: 'IDLE' | 'RUNNING' | 'PAUSED' | 'SETUP' | 'LOCKED';
  onClick: () => void;
  isActive: boolean;
}

interface LayoutShellProps {
  title: string;
  subtitle?: string;
  currentView: 'DASHBOARD' | 'MACHINE' | 'HISTORY';
  onNavigate: (view: 'DASHBOARD' | 'HISTORY') => void;
  onBackToHome: () => void;
  items: SidebarItem[];
  children: React.ReactNode;
}

export const LayoutShell: React.FC<LayoutShellProps> = ({
  title,
  subtitle,
  currentView,
  onNavigate,
  onBackToHome,
  items,
  children
}) => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const [isTablet, setIsTablet] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'light';
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 500); // Set to 500px to ensure all 7-inch tablets get the fixed sidebar
      setIsTablet(width >= 500 && width <= 1180); // Tablets up to 1180px
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', newTheme);
  };

  const handleItemClick = (callback: () => void) => {
    callback();
    if (isMobile) setIsMobileOpen(false);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'RUNNING': return 'bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]';
      case 'PAUSED': return 'bg-amber-500 shadow-[0_0_10px_#f59e0b]';
      case 'SETUP': return 'bg-blue-500';
      case 'LOCKED': return 'bg-slate-700';
      default: return 'bg-slate-700';
    }
  };

  const effectiveCollapsed = isMobile ? false : (isTablet ? true : isCollapsed);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-100 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300">
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* Header da Sidebar */}
      <div className={`h-20 flex items-center ${effectiveCollapsed ? 'justify-center' : 'justify-between px-4'} border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50`}>
        {!effectiveCollapsed && (
          <div className="flex flex-col animate-in fade-in duration-200">
            <span className="font-black text-xl text-white tracking-tight">{title}</span>
            {subtitle && <span className="text-[10px] font-bold text-brand-500 uppercase tracking-widest">{subtitle}</span>}
          </div>
        )}
        {!isMobile && !isTablet && (
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-white transition-colors"
          >
            {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        )}
        {isMobile && (
          <button onClick={() => setIsMobileOpen(false)} className="p-2">
            <X size={24} className="text-slate-400" />
          </button>
        )}
      </div>

      {/* Navegação Principal */}
      <div className="p-3 space-y-1.5">
        <NavItem
          icon={<LayoutDashboard size={18} />}
          label="Painel"
          collapsed={effectiveCollapsed}
          active={currentView === 'DASHBOARD'}
          onClick={() => handleItemClick(() => onNavigate('DASHBOARD'))}
        />
        <NavItem
          icon={<History size={18} />}
          label="Histórico"
          collapsed={effectiveCollapsed}
          active={currentView === 'HISTORY'}
          onClick={() => handleItemClick(() => onNavigate('HISTORY'))}
        />
      </div>

      <div className="my-1 border-t border-slate-200 dark:border-slate-800 mx-3"></div>

      {/* Lista de Máquinas */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5 no-scrollbar">
        {!effectiveCollapsed && <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 px-2 animate-in fade-in">Em Produção</h3>}
        {items.map(item => (
          <button
            key={item.id}
            onClick={() => handleItemClick(item.onClick)}
            disabled={item.status === 'LOCKED'}
            className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl transition-all duration-200 group relative border border-transparent
              ${item.isActive
                ? 'bg-slate-200 dark:bg-slate-800 text-brand-400 border-slate-300 dark:border-slate-700'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-200'
              }
              ${item.status === 'LOCKED' ? 'opacity-30 cursor-not-allowed' : ''}
              ${effectiveCollapsed ? 'justify-center' : ''}
            `}
            title={effectiveCollapsed ? item.label : ''}
          >
            <div className="relative">
              <Factory size={18} className={item.isActive ? 'text-brand-400' : 'text-slate-600 group-hover:text-slate-400'} />
              {item.status !== 'IDLE' && (
                <span className={`absolute -top-1 -right-1 w-2 h-2 rounded-full border-2 border-slate-900 ${getStatusColor(item.status)}`} />
              )}
            </div>
            {!effectiveCollapsed && (
              <span className={`text-xs font-bold flex-1 text-left animate-in fade-in duration-200 ${item.isActive ? 'text-white' : ''}`}>
                {item.label}
              </span>
            )}

            {/* Tooltip Hover em Collapsed */}
            {effectiveCollapsed && !isMobile && (
              <div className="absolute left-full ml-4 px-3 py-2 bg-brand-500 text-slate-900 dark:text-white text-xs font-bold rounded shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
                {item.label}
                <div className="absolute top-1/2 -left-1 -mt-1 w-2 h-2 bg-brand-500 transform rotate-45"></div>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Footer / Sair */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 bg-slate-50 dark:bg-slate-950/30 dark:bg-slate-900/30">
        <button
          onClick={toggleTheme}
          className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors ${effectiveCollapsed ? 'justify-center' : ''}`}
          title="Alternar Tema"
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          {!effectiveCollapsed && <span className="font-bold text-xs animate-in fade-in">Alternar Tema</span>}
        </button>
        <button
          onClick={onBackToHome}
          className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-300 transition-colors ${effectiveCollapsed ? 'justify-center' : ''}`}
          title="Menu Principal"
        >
          <Home size={18} />
          {!effectiveCollapsed && <span className="font-bold text-xs animate-in fade-in">Sair para Menu</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Mobile Overlay */}
      {isMobileOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Desktop & Mobile Drawer */}
      <aside className={`
        ${isMobile ? 'fixed' : 'static'} inset-y-0 left-0 z-50
        ${effectiveCollapsed ? 'w-14' : 'w-60'}
        bg-slate-100 dark:bg-slate-900 ${isMobile ? 'shadow-2xl' : 'shadow-none'} border-r border-slate-200 dark:border-slate-800
        transform transition-all duration-300 ease-in-out
        ${(isMobile && !isMobileOpen) ? '-translate-x-full' : 'translate-x-0'}
      `}>
        <SidebarContent />
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-full relative">
        {isMobile && !isMobileOpen && (
          <div className="absolute top-4 left-4 z-40">
            <button
              onClick={() => setIsMobileOpen(true)}
              className="p-3 bg-slate-200 dark:bg-slate-800 shadow-lg border border-slate-300 dark:border-slate-700 rounded-xl text-white"
            >
              <Menu size={24} />
            </button>
          </div>
        )}

        <main className="flex-1 overflow-y-auto scroll-smooth bg-slate-50 dark:bg-slate-950">
          {children}
        </main>
      </div>
    </div>
  );
};

const NavItem = ({ icon, label, collapsed, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl transition-all duration-200 group relative
      ${active
        ? 'bg-brand-500 text-slate-900 dark:text-white shadow-[0_0_15px_rgba(234,179,8,0.2)]'
        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-white'
      }
      ${collapsed ? 'justify-center' : ''}
    `}
  >
    <div className={active ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-white'}>
      {icon}
    </div>
    {!collapsed && <span className="font-bold text-xs animate-in fade-in duration-200">{label}</span>}
    {collapsed && (
      <div className="absolute left-full ml-4 px-3 py-2 bg-brand-500 text-slate-900 dark:text-white text-xs font-bold rounded shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
        {label}
        <div className="absolute top-1/2 -left-1 -mt-1 w-2 h-2 bg-brand-500 transform rotate-45"></div>
      </div>
    )}
  </button>
);
