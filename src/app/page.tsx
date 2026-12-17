'use client';

import { useEffect, useState } from 'react';
import { Map, Moon, Sun, Table2 } from 'lucide-react';
import MapaUeView from '@/components/dashboard/views/MapaUeView';
import ReportesEstadisticosView from '@/components/dashboard/views/ReportesEstadisticosView';
import { useTheme } from '@/context/ThemeContext';

export default function HomePage() {
  const [activeModule, setActiveModule] = useState<'mapa' | 'reportes'>('mapa');
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (activeModule === 'mapa') {
      const timer = setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [activeModule]);

  return (
    <main className="h-screen w-full flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
      <header className="shrink-0 h-12 bg-[#c9a751] text-stone-950 border-b border-[#b08e3a] px-4 flex items-center justify-between gap-3 z-40">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/minedu_2025.png"
            alt="Ministerio de Educación"
            className="h-7 w-auto object-contain rounded-sm bg-white/85 px-1 py-0.5 shrink-0"
          />
          <div className="min-w-0 leading-tight">
            <span className="text-xs font-semibold tracking-wide truncate block text-stone-950">
              Ministerio de Educación
            </span>
            <span className="text-[10px] font-normal tracking-wide truncate block text-stone-900">
              Sistema de Pertinencia Docente
            </span>
          </div>
        </div>

        <nav className="flex items-center gap-1 bg-white/30 dark:bg-stone-950/25 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveModule('mapa')}
            className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeModule === 'mapa'
                ? 'bg-white text-stone-950 dark:bg-stone-950 dark:text-[#c9a751]'
                : 'text-stone-950/80 hover:text-stone-950 hover:bg-white/40'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Mapa Cartográfico</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveModule('reportes')}
            className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeModule === 'reportes'
                ? 'bg-white text-stone-950 dark:bg-stone-950 dark:text-[#c9a751]'
                : 'text-stone-950/80 hover:text-stone-950 hover:bg-white/40'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            <span>Tablas Estadísticas</span>
          </button>
        </nav>

        <button
          type="button"
          onClick={toggleTheme}
          className="px-2.5 py-1.5 rounded-xl bg-white/40 hover:bg-white/70 dark:bg-stone-950/35 dark:hover:bg-stone-950/60 text-stone-950 dark:text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{theme === 'dark' ? 'Claro' : 'Oscuro'}</span>
        </button>
      </header>

      <div className={activeModule === 'mapa' ? 'flex-1 min-h-0 flex flex-col' : 'hidden'}>
        <MapaUeView />
      </div>

      {activeModule === 'reportes' && (
        <div className="flex-1 min-h-0 flex flex-col">
          <ReportesEstadisticosView />
        </div>
      )}

      {/* Marca de agua transparente en toda la página */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-50 pointer-events-none select-none overflow-hidden flex items-center justify-center"
      >
        <div className="w-[160vw] h-[160vh] shrink-0 grid grid-cols-2 sm:grid-cols-3 place-items-center gap-16 sm:gap-24 -rotate-24 opacity-[0.08] dark:opacity-[0.10]">
          {Array.from({ length: 12 }).map((_, idx) => (
            <span
              key={idx}
              className="text-5xl sm:text-7xl lg:text-8xl font-semibold uppercase tracking-[0.2em] text-stone-900 dark:text-[#c9a751] whitespace-nowrap"
            >
              PRELIMINAR
            </span>
          ))}
        </div>
      </div>

      {/* Etiqueta flotante transparente */}
      <div
        aria-hidden="true"
        className="fixed bottom-3 right-3 z-50 pointer-events-none select-none px-3 py-1 rounded-full bg-white/65 dark:bg-stone-950/65 backdrop-blur-xs border border-[#c9a751]/70 text-[10px] font-medium uppercase tracking-widest text-stone-800/80 dark:text-[#f1d07c]/85 shadow-xs"
      >
        PRELIMINAR
      </div>
    </main>
  );
}
