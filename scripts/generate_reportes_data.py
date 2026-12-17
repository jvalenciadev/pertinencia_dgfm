import json
import os
from collections import defaultdict
import openpyxl

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXCEL_PATH = os.path.join(BASE_DIR, 'public', 'datos', 'Pertinencia_oficial - copia.xlsx')
OUT_PATH = os.path.join(BASE_DIR, 'src', 'data', 'reportes_pertinencia.json')


def norm_str(val, default='Sin Registro'):
    if val is None:
        return default
    s = str(val).strip()
    return s if s else default


def is_si(val):
    if val is None:
        return False
    return str(val).strip().upper() == 'SI'


def main():
    wb = openpyxl.load_workbook(EXCEL_PATH, read_only=True, data_only=True)
    ws = wb['Hoja1']
    rows = ws.iter_rows(values_only=True)
    headers = next(rows)
    idx = {h: i for i, h in enumerate(headers)}

    # Cubo principal para filtros combinados y tablas estadísticas
    # Clave: (depto, subsistema, dependencia, nivel, area, condicion, caso, detalle_caso, tres_anios)
    main_cube = defaultdict(lambda: [0, 0, 0, 0, 0, 0, 0, 0, 0])
    # [total, alta, media, baja, sin, prejubilacion, jubilacion, fem, masc]

    # Cubo territorial por Distrito y Municipio
    # Clave: (depto, distrito, subsistema, nivel, tres_anios)
    distrito_cube = defaultdict(lambda: [0, 0, 0, 0, 0, 0, 0])
    # [total, alta, media, baja, sin, prejubilacion, jubilacion]

    # Top cargos con baja o sin pertinencia (por departamento y nivel)
    cargos_deficit = defaultdict(lambda: [0, 0, 0])  # [total, baja, sin]
    especialidades_top = defaultdict(lambda: [0, 0, 0, 0, 0])  # [total, alta, media, baja, sin]

    ues_unicas = set()
    cis_unicos = set()
    total_registros = 0

    col_depto = idx['departamento']
    col_distrito = idx['distrito']
    col_id_ue = idx['ID_UE']
    col_subsistema = idx['Subsistema']
    col_dep_12 = 12  # Dependencia normalizada (Fiscal / Convenio)
    col_dep_10 = 10  # Dependencia fallback
    col_nivel = idx['nivel']
    col_area = idx['area_trabajo']
    col_ci = idx['ci']
    col_sexo = idx['sexo']
    col_anios = idx['años']
    col_cargo = idx['cargo']
    col_esp = idx['especialidad_formacion']
    col_cond = idx['condicion_formacion']
    col_caso = idx['caso_aplicado']
    col_detalle = idx['detalle_caso']
    col_pert = idx['pertinencia']
    col_jub = idx['Jubilacion']
    col_prejub = idx['PreJubilacion']
    col_3anios = idx['3ANIOS_TRABAJANDO']

    for r in rows:
        total_registros += 1
        depto = norm_str(r[col_depto])
        distrito = norm_str(r[col_distrito])
        id_ue = r[col_id_ue]
        if id_ue is not None:
            ues_unicas.add(str(id_ue).strip())
        ci = r[col_ci]
        if ci is not None:
            cis_unicos.add(str(ci).strip())

        subsistema = norm_str(r[col_subsistema])
        dep_raw = r[col_dep_12] if r[col_dep_12] is not None else r[col_dep_10]
        dependencia = norm_str(dep_raw).title()
        nivel = norm_str(r[col_nivel])
        area = norm_str(r[col_area])
        condicion = norm_str(r[col_cond])
        caso = norm_str(r[col_caso])
        detalle_caso = norm_str(r[col_detalle])
        tres_anios = 'SI' if is_si(r[col_3anios]) else 'NO'

        pert = norm_str(r[col_pert]).upper()
        alta = 1 if pert == 'ALTA PERTINENCIA' else 0
        media = 1 if pert == 'MEDIA PERTINENCIA' else 0
        baja = 1 if pert == 'BAJA PERTINENCIA' else 0
        sin_p = 1 if pert == 'SIN PERTINENCIA' else 0

        prejub = 1 if is_si(r[col_prejub]) else 0
        jub_val = r[col_jub]
        if isinstance(jub_val, str) and not jub_val.startswith('='):
            jub = 1 if is_si(jub_val) else 0
        else:
            edad = r[col_anios]
            try:
                jub = 1 if edad is not None and float(edad) >= 60 else 0
            except (TypeError, ValueError):
                jub = 0

        sexo_raw = str(r[col_sexo]).strip() if r[col_sexo] is not None else ''
        fem = 1 if sexo_raw == '2' else 0
        masc = 1 if sexo_raw == '1' else 0

        k_main = (depto, subsistema, dependencia, nivel, area, condicion, caso, detalle_caso, tres_anios)
        m = main_cube[k_main]
        m[0] += 1
        m[1] += alta
        m[2] += media
        m[3] += baja
        m[4] += sin_p
        m[5] += prejub
        m[6] += jub
        m[7] += fem
        m[8] += masc

        k_dist = (depto, distrito, subsistema, nivel, tres_anios)
        d = distrito_cube[k_dist]
        d[0] += 1
        d[1] += alta
        d[2] += media
        d[3] += baja
        d[4] += sin_p
        d[5] += prejub
        d[6] += jub

        cargo = norm_str(r[col_cargo])
        if baja or sin_p:
            c_stat = cargos_deficit[(depto, nivel, cargo)]
            c_stat[0] += 1
            c_stat[1] += baja
            c_stat[2] += sin_p

        esp = norm_str(r[col_esp])
        e_stat = especialidades_top[(subsistema, esp)]
        e_stat[0] += 1
        e_stat[1] += alta
        e_stat[2] += media
        e_stat[3] += baja
        e_stat[4] += sin_p

    # Serializar en formato compacto para minimizar tamaño en disco y red
    main_rows = [
        {
            'd': k[0],
            's': k[1],
            'dp': k[2],
            'n': k[3],
            'a': k[4],
            'cf': k[5],
            'ca': k[6],
            'dc': k[7],
            't3': k[8],
            'tot': v[0],
            'pa': v[1],
            'f': v[2],
            'de': v[3],
            'dop': v[4],
            'pj': v[5],
            'jub': v[6],
            'fem': v[7],
            'masc': v[8],
        }
        for k, v in main_cube.items()
    ]

    distrito_rows = [
        {
            'd': k[0],
            'dt': k[1],
            's': k[2],
            'n': k[3],
            't3': k[4],
            'tot': v[0],
            'pa': v[1],
            'f': v[2],
            'de': v[3],
            'dop': v[4],
            'pj': v[5],
            'jub': v[6],
        }
        for k, v in distrito_cube.items()
    ]

    # Top 150 cargos con mayor déficit (baja + sin pertinencia)
    top_cargos = sorted(
        [
            {'d': k[0], 'n': k[1], 'cargo': k[2], 'tot': v[0], 'de': v[1], 'dop': v[2]}
            for k, v in cargos_deficit.items()
        ],
        key=lambda x: x['tot'],
        reverse=True,
    )[:150]

    # Top 100 especialidades de formación por volumen
    top_especialidades = sorted(
        [
            {'s': k[0], 'esp': k[1], 'tot': v[0], 'pa': v[1], 'f': v[2], 'de': v[3], 'dop': v[4]}
            for k, v in especialidades_top.items()
        ],
        key=lambda x: x['tot'],
        reverse=True,
    )[:100]

    output = {
        'meta': {
            'fuente': 'Pertinencia_oficial - copia.xlsx',
            'total_registros': total_registros,
            'total_ues': len(ues_unicas),
            'total_docentes_ci': len(cis_unicos),
        },
        'main_cube': main_rows,
        'distrito_cube': distrito_rows,
        'top_cargos_deficit': top_cargos,
        'top_especialidades': top_especialidades,
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, 'w', encoding='utf-8') as f:
        json.dump(output, f, ensure_ascii=False, separators=(',', ':'))

    print(
        f'Generado {OUT_PATH}: {total_registros} filas -> '
        f'{len(main_rows)} main_cube, {len(distrito_rows)} distrito_cube'
    )


if __name__ == '__main__':
    main()
