'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  Filter,
  Loader2,
  RefreshCw,
  Search,
  Table2,
  Users,
  CheckCircle2,
  AlertTriangle,
  Clock,
  GraduationCap,
  Building2,
  MapPin,
  ArrowUpDown,
} from 'lucide-react';
import PertinenciaCriteriosTable from '@/components/dashboard/PertinenciaCriteriosInfo';

interface MainCubeRow {
  d: string; // departamento
  s: string; // subsistema
  dp: string; // dependencia
  n: string; // nivel
  a: string; // area_trabajo
  cf: string; // condicion_formacion
  ca: string; // caso_aplicado
  dc: string; // detalle_caso
  t3: 'SI' | 'NO'; // 3ANIOS_TRABAJANDO
  tot: number;
  pa: number; // ALTA PERTINENCIA
  f: number; // MEDIA PERTINENCIA
  de: number; // BAJA PERTINENCIA
  dop: number; // SIN PERTINENCIA
  pj: number; // PreJubilacion
  jub: number; // Jubilacion
  fem: number;
  masc: number;
}

interface DistritoCubeRow {
  d: string;
  dt: string;
  s: string;
  n: string;
  t3: 'SI' | 'NO';
  tot: number;
  pa: number;
  f: number;
  de: number;
  dop: number;
  pj: number;
  jub: number;
}

interface CargoDeficitRow {
  d: string;
  n: string;
  cargo: string;
  tot: number;
  de: number;
  dop: number;
}

interface EspecialidadRow {
  s: string;
  esp: string;
  tot: number;
  pa: number;
  f: number;
  de: number;
  dop: number;
}

interface ReportesPayload {
  meta: {
    fuente: string;
    total_registros: number;
    total_ues: number;
    total_docentes_ci: number;
  };
  main_cube: MainCubeRow[];
  distrito_cube: DistritoCubeRow[];
  top_cargos_deficit: CargoDeficitRow[];
  top_especialidades: EspecialidadRow[];
}

interface StatRow {
  key: string;
  label: string;
  sublabel?: string;
  tot: number;
  pa: number;
  f: number;
  de: number;
  dop: number;
  pj: number;
  jub: number;
}

type TableTab =
  | 'departamento'
  | 'distrito'
  | 'nivel'
  | 'area_dep';

type SortKey = 'label' | 'tot' | 'pa' | 'f' | 'de' | 'dop' | 'pct_pa' | 'pj' | 'jub';

function pct(part: number, total: number): string {
  if (total <= 0) return '0.0%';
  return `${((part / total) * 100).toFixed(1)}%`;
}

function pctNum(part: number, total: number): number {
  if (total <= 0) return 0;
  return (part / total) * 100;
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escapeCell = (val: string | number) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ReportesEstadisticosView() {
  const [data, setData] = useState<ReportesPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filtros globales
  const [depto, setDepto] = useState<string>('TODOS');
  const [subsistema, setSubsistema] = useState<string>('TODOS');
  const [dependencia, setDependencia] = useState<string>('TODOS');
  const [nivel, setNivel] = useState<string>('TODOS');
  const [area, setArea] = useState<string>('TODOS');
  const [onlyThreeYears, setOnlyThreeYears] = useState<boolean>(false);

  // Estado de tabla
  const [activeTab, setActiveTab] = useState<TableTab>('departamento');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortKey, setSortKey] = useState<SortKey>('tot');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/pertinencia/reportes', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json: ReportesPayload = await res.json();
      setData(json);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error desconocido';
      setError(`No se pudo cargar el módulo estadístico (${msg}).`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Opciones únicas para selectores
  const filterOptions = useMemo(() => {
    if (!data) {
      return { deptos: [], subsistemas: [], dependencias: [], niveles: [], areas: [] };
    }
    const deptos = Array.from(new Set(data.main_cube.map((r) => r.d))).sort();
    const subsistemas = Array.from(new Set(data.main_cube.map((r) => r.s))).sort();
    const dependencias = Array.from(new Set(data.main_cube.map((r) => r.dp))).sort();
    const niveles = Array.from(new Set(data.main_cube.map((r) => r.n))).sort();
    const areas = Array.from(new Set(data.main_cube.map((r) => r.a))).sort();
    return { deptos, subsistemas, dependencias, niveles, areas };
  }, [data]);

  // Filas filtradas del cubo principal
  const filteredMain = useMemo(() => {
    if (!data) return [];
    return data.main_cube.filter((r) => {
      if (depto !== 'TODOS' && r.d !== depto) return false;
      if (subsistema !== 'TODOS' && r.s !== subsistema) return false;
      if (dependencia !== 'TODOS' && r.dp !== dependencia) return false;
      if (nivel !== 'TODOS' && r.n !== nivel) return false;
      if (area !== 'TODOS' && r.a !== area) return false;
      if (onlyThreeYears && r.t3 !== 'SI') return false;
      return true;
    });
  }, [data, depto, subsistema, dependencia, nivel, area, onlyThreeYears]);

  // KPIs globales según filtros activos
  const kpis = useMemo(() => {
    let tot = 0;
    let pa = 0;
    let f = 0;
    let de = 0;
    let dop = 0;
    let pj = 0;
    let jub = 0;
    let fem = 0;
    let masc = 0;
    for (const r of filteredMain) {
      tot += r.tot;
      pa += r.pa;
      f += r.f;
      de += r.de;
      dop += r.dop;
      pj += r.pj;
      jub += r.jub;
      fem += r.fem;
      masc += r.masc;
    }
    return { tot, pa, f, de, dop, pj, jub, fem, masc };
  }, [filteredMain]);

  // Agregación genérica por clave
  const aggregatedRows = useMemo((): StatRow[] => {
    if (!data) return [];

    if (activeTab === 'distrito') {
      const map = new Map<string, StatRow>();
      for (const r of data.distrito_cube) {
        if (depto !== 'TODOS' && r.d !== depto) continue;
        if (subsistema !== 'TODOS' && r.s !== subsistema) continue;
        if (nivel !== 'TODOS' && r.n !== nivel) continue;
        if (onlyThreeYears && r.t3 !== 'SI') continue;
        const key = `${r.d}::${r.dt}`;
        const cur = map.get(key) ?? {
          key,
          label: r.dt,
          sublabel: r.d,
          tot: 0,
          pa: 0,
          f: 0,
          de: 0,
          dop: 0,
          pj: 0,
          jub: 0,
        };
        cur.tot += r.tot;
        cur.pa += r.pa;
        cur.f += r.f;
        cur.de += r.de;
        cur.dop += r.dop;
        cur.pj += r.pj;
        cur.jub += r.jub;
        map.set(key, cur);
      }
      return Array.from(map.values());
    }

    const map = new Map<string, StatRow>();
    for (const r of filteredMain) {
      let key = '';
      let label = '';
      let sublabel: string | undefined;

      switch (activeTab) {
        case 'departamento':
          key = r.d;
          label = r.d;
          break;
        case 'nivel':
          key = `${r.s}::${r.n}`;
          label = r.n;
          sublabel = r.s;
          break;
        case 'area_dep':
          key = `${r.a}::${r.dp}`;
          label = r.a;
          sublabel = r.dp;
          break;
        default:
          key = r.d;
          label = r.d;
      }

      const cur = map.get(key) ?? {
        key,
        label,
        sublabel,
        tot: 0,
        pa: 0,
        f: 0,
        de: 0,
        dop: 0,
        pj: 0,
        jub: 0,
      };
      cur.tot += r.tot;
      cur.pa += r.pa;
      cur.f += r.f;
      cur.de += r.de;
      cur.dop += r.dop;
      cur.pj += r.pj;
      cur.jub += r.jub;
      map.set(key, cur);
    }

    return Array.from(map.values());
  }, [data, filteredMain, activeTab, depto, subsistema, nivel, onlyThreeYears]);

  // Filtrado por búsqueda y ordenamiento
  const visibleRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = q
      ? aggregatedRows.filter(
        (r) =>
          r.label.toLowerCase().includes(q) ||
          (r.sublabel && r.sublabel.toLowerCase().includes(q))
      )
      : aggregatedRows;

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'label') {
        cmp = a.label.localeCompare(b.label, 'es');
      } else if (sortKey === 'pct_pa') {
        cmp = pctNum(a.pa, a.tot) - pctNum(b.pa, b.tot);
      } else {
        cmp = a[sortKey] - b[sortKey];
      }
      return sortAsc ? cmp : -cmp;
    });

    return sorted;
  }, [aggregatedRows, searchTerm, sortKey, sortAsc]);

  const tableTotals = useMemo(() => {
    return visibleRows.reduce(
      (acc, r) => ({
        tot: acc.tot + r.tot,
        pa: acc.pa + r.pa,
        f: acc.f + r.f,
        de: acc.de + r.de,
        dop: acc.dop + r.dop,
        pj: acc.pj + r.pj,
        jub: acc.jub + r.jub,
      }),
      { tot: 0, pa: 0, f: 0, de: 0, dop: 0, pj: 0, jub: 0 }
    );
  }, [visibleRows]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === 'label');
    }
  };

  const resetFilters = () => {
    setDepto('TODOS');
    setSubsistema('TODOS');
    setDependencia('TODOS');
    setNivel('TODOS');
    setArea('TODOS');
    setOnlyThreeYears(false);
    setSearchTerm('');
  };

  const handleExportCurrentTable = () => {
    const headers = [
      'Categoría',
      'Subcategoría',
      'Total Registros',
      'Pertinencia académica (PA)',
      '% PA',
      'Flexibilización (F)',
      '% F',
      'Designación excepcional (DE)',
      '% DE',
      'Otros profesionales (DOP)',
      '% DOP',
      'Prejubilación',
      'Jubilación (>=60 años)',
    ];
    const rows = visibleRows.map((r) => [
      r.label,
      r.sublabel ?? '-',
      r.tot,
      r.pa,
      pct(r.pa, r.tot),
      r.f,
      pct(r.f, r.tot),
      r.de,
      pct(r.de, r.tot),
      r.dop,
      pct(r.dop, r.tot),
      r.pj,
      r.jub,
    ]);
    downloadCsv(`reporte_pertinencia_${activeTab}_${depto}.csv`, headers, rows);
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8 text-slate-600 dark:text-slate-300">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-sm font-normal">Cargando estadísticas de Pertinencia Oficial...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8 text-center">
        <AlertTriangle className="w-10 h-10 text-amber-500" />
        <p className="text-sm font-normal text-slate-800 dark:text-slate-100">
          {error || 'Datos estadísticos no disponibles'}
        </p>
        <button
          type="button"
          onClick={loadData}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-normal flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reintentar
        </button>
      </div>
    );
  }

  const tabs: Array<{ id: TableTab; label: string; icon: React.ReactNode }> = [
    { id: 'departamento', label: 'Por Departamento', icon: <MapPin className="w-3.5 h-3.5" /> },
    { id: 'distrito', label: 'Por Distrito', icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'nivel', label: 'Nivel y Subsistema', icon: <GraduationCap className="w-3.5 h-3.5" /> },
    { id: 'area_dep', label: 'Área y Dependencia', icon: <BarChart3 className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-3 sm:p-5 space-y-4">
      {/* Encabezado y Acciones */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-stone-900 border border-[#c9a751]/45 dark:border-[#c9a751]/35 rounded-2xl p-4 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-medium uppercase tracking-wider bg-[#c9a751] text-stone-950">
              Preliminar
            </span>
            <h1 className="text-base sm:text-lg font-semibold text-stone-900 dark:text-white">
              Tablas Estadísticas de Pertinencia Docente
            </h1>
          </div>
          <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
            Fuente: <span className="font-normal text-[#8a6d1f] dark:text-[#c9a751]">{data.meta.fuente}</span> ·{' '}
            {data.meta.total_registros.toLocaleString('es-BO')} registros ·{' '}
            {data.meta.total_ues.toLocaleString('es-BO')} UEs ·{' '}
            {data.meta.total_docentes_ci.toLocaleString('es-BO')} CIs únicos
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetFilters}
            className="px-3 py-1.5 rounded-xl border border-[#c9a751]/50 dark:border-[#c9a751]/40 bg-[#faf5e8] hover:bg-[#f3e8c8] dark:bg-stone-800 dark:hover:bg-stone-700 text-xs font-normal text-stone-900 dark:text-[#f1d07c] cursor-pointer transition-colors"
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="bg-white dark:bg-slate-900 border border-[#c9a751]/35 dark:border-[#c9a751]/30 rounded-2xl p-3 flex flex-wrap items-center gap-2 shadow-2xs">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#8a6d1f] dark:text-[#c9a751] pr-1">
          <Filter className="w-3.5 h-3.5" />
          <span>Filtros:</span>
        </div>

        <select
          value={depto}
          onChange={(e) => setDepto(e.target.value)}
          className="px-2.5 py-1.5 text-xs rounded-xl border border-[#c9a751]/45 dark:border-[#c9a751]/35 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-100 font-normal focus:outline-hidden focus:border-[#c9a751]"
        >
          <option value="TODOS">Departamento: Todos</option>
          {filterOptions.deptos.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>

        <select
          value={subsistema}
          onChange={(e) => setSubsistema(e.target.value)}
          className="px-2.5 py-1.5 text-xs rounded-xl border border-[#c9a751]/45 dark:border-[#c9a751]/35 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-100 font-normal focus:outline-hidden focus:border-[#c9a751]"
        >
          <option value="TODOS">Subsistema: Todos</option>
          {filterOptions.subsistemas.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={dependencia}
          onChange={(e) => setDependencia(e.target.value)}
          disabled={activeTab === 'distrito'}
          className="px-2.5 py-1.5 text-xs rounded-xl border border-[#c9a751]/45 dark:border-[#c9a751]/35 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-100 font-normal focus:outline-hidden focus:border-[#c9a751] disabled:opacity-40"
        >
          <option value="TODOS">Dependencia: Todas</option>
          {filterOptions.dependencias.map((dp) => (
            <option key={dp} value={dp}>{dp}</option>
          ))}
        </select>

        <select
          value={nivel}
          onChange={(e) => setNivel(e.target.value)}
          className="px-2.5 py-1.5 text-xs rounded-xl border border-[#c9a751]/45 dark:border-[#c9a751]/35 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-100 font-normal focus:outline-hidden focus:border-[#c9a751]"
        >
          <option value="TODOS">Nivel: Todos</option>
          {filterOptions.niveles.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>

        <select
          value={area}
          onChange={(e) => setArea(e.target.value)}
          disabled={activeTab === 'distrito'}
          className="px-2.5 py-1.5 text-xs rounded-xl border border-[#c9a751]/45 dark:border-[#c9a751]/35 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-100 font-normal focus:outline-hidden focus:border-[#c9a751] disabled:opacity-40"
        >
          <option value="TODOS">Área: Todas</option>
          {filterOptions.areas.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setOnlyThreeYears((v) => !v)}
          className={`px-2.5 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 border cursor-pointer transition-colors ${onlyThreeYears
            ? 'bg-[#c9a751] text-stone-950 border-[#c9a751] shadow-xs'
            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#c9a751]/60'
            }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>≥3 Años en el cargo</span>
        </button>

        <div className="relative ml-auto min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filtrar fila en tabla..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-[#faf5e8]/60 dark:bg-stone-900 border-2 border-[#c9a751]/65 dark:border-[#c9a751]/50 rounded-2xl p-3.5 shadow-2xs">
          <div className="text-[11px] font-medium text-[#8a6d1f] dark:text-[#c9a751] uppercase tracking-wide">Total Registros</div>
          <div className="text-xl font-semibold text-stone-900 dark:text-white mt-0.5 tabular-nums">
            {kpis.tot.toLocaleString('es-BO')}
          </div>
          <div className="text-[10px] text-stone-600 dark:text-stone-400 mt-1">
            Fem: {kpis.fem.toLocaleString('es-BO')} · Masc: {kpis.masc.toLocaleString('es-BO')}
          </div>
        </div>

        <div className="bg-white dark:bg-stone-900 border border-[#c9a751]/45 border-t-2 border-t-emerald-600 rounded-2xl p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-[11px] font-normal text-emerald-700 dark:text-emerald-400">
            <span>Pertinencia académica (PA)</span>
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
          <div className="text-xl font-semibold text-emerald-700 dark:text-emerald-300 mt-0.5 tabular-nums">
            {kpis.pa.toLocaleString('es-BO')}
          </div>
          <div className="text-[11px] font-normal text-emerald-600 mt-1">{pct(kpis.pa, kpis.tot)}</div>
        </div>

        <div className="bg-white dark:bg-stone-900 border border-[#c9a751]/45 border-t-2 border-t-sky-600 rounded-2xl p-3.5 shadow-2xs">
          <div className="text-[11px] font-normal text-sky-700 dark:text-sky-400">Flexibilización (F)</div>
          <div className="text-xl font-semibold text-sky-700 dark:text-sky-300 mt-0.5 tabular-nums">
            {kpis.f.toLocaleString('es-BO')}
          </div>
          <div className="text-[11px] font-normal text-sky-600 mt-1">{pct(kpis.f, kpis.tot)}</div>
        </div>

        <div className="bg-white dark:bg-stone-900 border border-[#c9a751]/45 border-t-2 border-t-amber-500 rounded-2xl p-3.5 shadow-2xs">
          <div className="text-[11px] font-normal text-amber-700 dark:text-amber-400">Designación excepcional (DE)</div>
          <div className="text-xl font-semibold text-amber-700 dark:text-amber-300 mt-0.5 tabular-nums">
            {kpis.de.toLocaleString('es-BO')}
          </div>
          <div className="text-[11px] font-normal text-amber-600 mt-1">{pct(kpis.de, kpis.tot)}</div>
        </div>

        <div className="bg-white dark:bg-stone-900 border border-[#c9a751]/45 border-t-2 border-t-rose-600 rounded-2xl p-3.5 shadow-2xs">
          <div className="text-[11px] font-normal text-rose-700 dark:text-rose-400">Otros profesionales (DOP)</div>
          <div className="text-xl font-semibold text-rose-700 dark:text-rose-300 mt-0.5 tabular-nums">
            {kpis.dop.toLocaleString('es-BO')}
          </div>
          <div className="text-[11px] font-normal text-rose-600 mt-1">{pct(kpis.dop, kpis.tot)}</div>
        </div>

        <div className="bg-white dark:bg-stone-900 border border-[#c9a751]/45 border-t-2 border-t-[#c9a751] rounded-2xl p-3.5 shadow-2xs">
          <div className="text-[11px] font-normal text-stone-600 dark:text-stone-400">Prejubilación / Jubilación</div>
          <div className="text-xl font-semibold text-stone-900 dark:text-white mt-0.5 tabular-nums">
            {kpis.pj.toLocaleString('es-BO')}
          </div>
          <div className="text-[11px] text-stone-500 mt-1">
            Jub (≥60 años): {kpis.jub.toLocaleString('es-BO')}
          </div>
        </div>
      </div>

      {/* Navegación de Tablas Estadísticas */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-stone-900 border border-[#c9a751]/35 dark:border-[#c9a751]/30 rounded-2xl p-2 shadow-2xs">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 border cursor-pointer transition-all ${activeTab === t.id
                ? 'bg-[#c9a751] text-stone-950 border-[#c9a751] shadow-xs'
                : 'bg-[#faf5e8]/50 dark:bg-stone-800/70 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-[#c9a751]/60 hover:bg-[#faf5e8] dark:hover:bg-stone-800'
                }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
        <div className="text-[11px] font-medium text-[#8a6d1f] dark:text-[#c9a751] px-2">
          {visibleRows.length.toLocaleString('es-BO')} filas
        </div>
      </div>

      {/* Tabla Principal */}
      <div className="bg-white dark:bg-stone-900 border border-[#c9a751]/40 dark:border-[#c9a751]/35 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto max-h-[580px] overflow-y-auto">
          <table className="w-full text-xs text-left border-collapse tabular-nums">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#c9a751] text-stone-950 font-medium uppercase text-[11px] tracking-wide">
                <th className="py-3 px-3 w-10 text-center">#</th>
                <th className="py-3 px-3">
                  <button type="button" onClick={() => handleSort('label')} className="flex items-center gap-1 cursor-pointer hover:opacity-75">
                    <span>Categoría</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('tot')} className="inline-flex items-center gap-1 cursor-pointer hover:opacity-75">
                    <span>Total</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('pa')} className="inline-flex items-center gap-1 cursor-pointer hover:opacity-75">
                    <span>Pertinencia Acad. (PA)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('pct_pa')} className="inline-flex items-center gap-1 cursor-pointer hover:opacity-75">
                    <span>% PA</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('f')} className="inline-flex items-center gap-1 cursor-pointer hover:opacity-75">
                    <span>Flexibilización (F)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('de')} className="inline-flex items-center gap-1 cursor-pointer hover:opacity-75">
                    <span>Desig. Excep. (DE)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('dop')} className="inline-flex items-center gap-1 cursor-pointer hover:opacity-75">
                    <span>Otros Prof. (DOP)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 min-w-[150px]">Distribución</th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('pj')} className="inline-flex items-center gap-1 cursor-pointer hover:opacity-75">
                    <span>Prejub.</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => handleSort('jub')} className="inline-flex items-center gap-1 cursor-pointer hover:opacity-75">
                    <span>Jub. ≥60</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              {visibleRows.map((row, idx) => {
                const paPct = pctNum(row.pa, row.tot);
                return (
                  <tr key={row.key} className="odd:bg-white even:bg-[#faf5e8]/30 dark:odd:bg-stone-900 dark:even:bg-stone-800/30 hover:bg-[#faf5e8]/70 dark:hover:bg-stone-800/60 transition-colors">
                    <td className="py-2.5 px-3 text-center text-[11px] font-normal text-stone-400">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-normal text-stone-900 dark:text-white">{row.label}</div>
                      {row.sublabel && (
                        <div className="text-[11px] text-stone-500 dark:text-stone-400">{row.sublabel}</div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-medium text-stone-900 dark:text-stone-100">
                      {row.tot.toLocaleString('es-BO')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-normal text-emerald-700 dark:text-emerald-400">
                      {row.pa.toLocaleString('es-BO')}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${paPct >= 75
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                          : paPct >= 50
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                          }`}
                      >
                        {pct(row.pa, row.tot)}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-normal text-sky-700 dark:text-sky-400">
                      {row.f.toLocaleString('es-BO')}
                      <span className="text-[10px] text-stone-400 ml-1">({pct(row.f, row.tot)})</span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-normal text-amber-700 dark:text-amber-400">
                      {row.de.toLocaleString('es-BO')}
                      <span className="text-[10px] text-stone-400 ml-1">({pct(row.de, row.tot)})</span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-normal text-rose-700 dark:text-rose-400">
                      {row.dop.toLocaleString('es-BO')}
                      <span className="text-[10px] text-stone-400 ml-1">({pct(row.dop, row.tot)})</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="w-full h-2.5 rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden flex shadow-inner">
                        <div style={{ width: `${pctNum(row.pa, row.tot)}%` }} className="bg-emerald-600 h-full" />
                        <div style={{ width: `${pctNum(row.f, row.tot)}%` }} className="bg-sky-600 h-full" />
                        <div style={{ width: `${pctNum(row.de, row.tot)}%` }} className="bg-amber-500 h-full" />
                        <div style={{ width: `${pctNum(row.dop, row.tot)}%` }} className="bg-rose-600 h-full" />
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right text-stone-700 dark:text-stone-300">
                      {row.pj.toLocaleString('es-BO')}
                    </td>
                    <td className="py-2.5 px-3 text-right text-stone-700 dark:text-stone-300">
                      {row.jub.toLocaleString('es-BO')}
                    </td>
                  </tr>
                );
              })}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-stone-500">
                    No hay datos para los filtros seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
            {visibleRows.length > 0 && (
              <tfoot className="sticky bottom-0 z-10">
                <tr className="bg-[#c9a751] text-stone-950 font-medium text-xs">
                  <td className="py-3 px-3 text-center">Σ</td>
                  <td className="py-3 px-3 uppercase tracking-wide">
                    TOTAL ({visibleRows.length.toLocaleString('es-BO')} filas)
                  </td>
                  <td className="py-3 px-3 text-right">
                    {tableTotals.tot.toLocaleString('es-BO')}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {tableTotals.pa.toLocaleString('es-BO')}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {pct(tableTotals.pa, tableTotals.tot)}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {tableTotals.f.toLocaleString('es-BO')}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {tableTotals.de.toLocaleString('es-BO')}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {tableTotals.dop.toLocaleString('es-BO')}
                  </td>
                  <td className="py-3 px-3">
                    <div className="w-full h-2.5 rounded-full bg-white/50 overflow-hidden flex">
                      <div style={{ width: `${pctNum(tableTotals.pa, tableTotals.tot)}%` }} className="bg-emerald-700 h-full" />
                      <div style={{ width: `${pctNum(tableTotals.f, tableTotals.tot)}%` }} className="bg-sky-700 h-full" />
                      <div style={{ width: `${pctNum(tableTotals.de, tableTotals.tot)}%` }} className="bg-amber-700 h-full" />
                      <div style={{ width: `${pctNum(tableTotals.dop, tableTotals.tot)}%` }} className="bg-rose-700 h-full" />
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right">
                    {tableTotals.pj.toLocaleString('es-BO')}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {tableTotals.jub.toLocaleString('es-BO')}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Tabla Normativa de Criterios de Pertinencia */}
      <div className="bg-white dark:bg-stone-900 border border-[#c9a751]/45 rounded-2xl p-4 shadow-2xs space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-stone-900 dark:text-[#c9a751]">
              Criterios de Clasificación de Pertinencia (Códigos 1 al 4)
            </h2>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              Categorías oficiales: Pertinencia académica (PA), Flexibilización (F), Designación excepcional (DE) y Designación excepcional de otros profesionales (DOP)
            </p>
          </div>
        </div>
        <PertinenciaCriteriosTable compact />
      </div>
    </div>
  );
}
