'use client';

import { useEffect, useState } from 'react';
import { Map, Table2 } from 'lucide-react';
import MapaUeView from '@/components/dashboard/views/MapaUeView';
import ReportesEstadisticosView from '@/components/dashboard/views/ReportesEstadisticosView';

export default function HomePage() {
  const [activeModule, setActiveModule] = useState<'mapa' | 'reportes'>('mapa');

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
      </header>

      <div className={activeModule === 'mapa' ? 'flex-1 min-h-0 flex flex-col' : 'hidden'}>
        <MapaUeView />
      </div>

      {activeModule === 'reportes' && (
        <div className="flex-1 min-h-0 flex flex-col">
          <ReportesEstadisticosView />
        </div>
      )}
    </main>
  );
}
