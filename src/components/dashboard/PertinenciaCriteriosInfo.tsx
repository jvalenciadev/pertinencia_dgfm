'use client';

import React from 'react';

export interface PertinenciaCriterioItem {
  codigo: number;
  sigla: string;
  categoria: string;
  criterio: string;
  equivalencia: string;
  badgeClass: string;
  dotClass: string;
}

export const PERTINENCIA_CRITERIOS: PertinenciaCriterioItem[] = [
  {
    codigo: 1,
    sigla: 'PA',
    categoria: 'Pertinencia académica',
    criterio:
      'La formación acreditada de la maestra o el maestro corresponde al nivel y a la especialidad requeridos para el cargo. Se consideran maestras y maestros cuya formación se acredita mediante títulos de formación inicial docente, formación complementaria (PROFOCOM) o programas de profesionalización desarrollados por el Ministerio de Educación.',
    equivalencia: 'Alta pertinencia',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
    dotClass: 'bg-emerald-600',
  },
  {
    codigo: 2,
    sigla: 'F',
    categoria: 'Flexibilización',
    criterio:
      'La formación acreditada de la maestra o el maestro no corresponde al nivel o a la especialidad requeridos para el cargo. Se consideran maestras y maestros con formación inicial docente, cuya designación se realiza de manera excepcional tras declararse desierta la primera convocatoria, conforme al orden de prioridad establecido.',
    equivalencia: 'Media pertinencia',
    badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
    dotClass: 'bg-sky-600',
  },
  {
    codigo: 3,
    sigla: 'DE',
    categoria: 'Designación excepcional',
    criterio:
      'La formación acreditada de la maestra o el maestro no corresponde a la especialidad requerida para el cargo, pero se complementa con estudios vinculados a dicha especialidad. Se consideran maestras y maestros titulados o egresados de las Escuelas Superiores de Formación de Maestros que acreditan formación complementaria de técnico superior, licenciatura o posgrado, cuya designación se realiza de manera excepcional ante la inexistencia de postulantes con la pertinencia requerida.',
    equivalencia: 'Sin pertenencia al cargo (Baja pertinencia)',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    dotClass: 'bg-amber-500',
  },
  {
    codigo: 4,
    sigla: 'DOP',
    categoria: 'Designación excepcional de otros profesionales',
    criterio:
      'La formación acreditada de la o el profesional corresponde a la especialidad técnica requerida para el cargo, aunque no cuenta con formación inicial docente. Se consideran profesionales con formación mínima de Técnico Medio y dos años de experiencia laboral certificada en la especialidad requerida, cuya designación se realiza de manera excepcional en la tercera convocatoria, previo informe distrital y tras declararse desiertas dos convocatorias consecutivas.',
    equivalencia: 'Sin pertinencia (Otros profesionales)',
    badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
    dotClass: 'bg-rose-600',
  },
];

interface PertinenciaCriteriosTableProps {
  compact?: boolean;
}

export default function PertinenciaCriteriosTable({ compact = false }: PertinenciaCriteriosTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#c9a751]/45 bg-white dark:bg-stone-900">
      <table className={`w-full text-left border-collapse ${compact ? 'text-[11px]' : 'text-xs'}`}>
        <thead>
          <tr className="bg-[#c9a751] text-stone-950 font-medium uppercase text-[10px] tracking-wide">
            <th className="py-2 px-2.5 text-center w-12">Código</th>
            <th className="py-2 px-2.5 min-w-[160px]">Categoría</th>
            <th className="py-2 px-2.5 min-w-[300px]">Criterio de clasificación</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
          {PERTINENCIA_CRITERIOS.map((item) => (
            <tr
              key={item.codigo}
              className="odd:bg-white even:bg-[#faf5e8]/30 dark:odd:bg-stone-900 dark:even:bg-stone-800/30"
            >
              <td className="py-2.5 px-2.5 text-center align-top">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#c9a751]/25 text-stone-900 dark:text-[#f1d07c] font-semibold">
                  {item.codigo}
                </span>
              </td>
              <td className="py-2.5 px-2.5 align-top">
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotClass}`} />
                  <span className="font-medium text-stone-900 dark:text-stone-100">{item.categoria}</span>
                </div>
                <span className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${item.badgeClass}`}>
                  Sigla: {item.sigla}
                </span>
              </td>
              <td className="py-2.5 px-2.5 text-stone-700 dark:text-stone-300 leading-relaxed text-justify align-top">
                {item.criterio}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
