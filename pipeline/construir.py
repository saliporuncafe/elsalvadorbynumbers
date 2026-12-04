"""Genera las tablas agregadas del sitio a partir de los microdatos del CPV 2024.

Uso:
    python pipeline/construir.py --bases RUTA_A_LOS_CSV --salida docs/data

RUTA_A_LOS_CSV debe contener los cinco CSV oficiales del BCR/ONEC con estos nombres:
    poblacion.csv, hogares.csv, viviendas.csv, emigracion.csv, mortalidad.csv
(o los nombres originales "Base de Datos de ... - CPV 2024 SV.csv").

Los microdatos NO se suben al repositorio; solo las tablas agregadas que produce este script.
"""
import argparse
import json
import os
import time

import duckdb

from catalogos import DEPARTAMENTOS, MUNICIPIOS, GRADOS, SEXOS, EDADES, edad_sql
from indicadores import IND, TEMAS

NOMBRES = {
    "poblacion": "Base de Datos de Población - CPV 2024 SV.csv",
    "hogares": "Base de Datos de Hogares - CPV 2024 SV.csv",
    "viviendas": "Base de Datos de Viviendas - CPV 2024 SV.csv",
    "emigracion": "Base de Datos de Emigración Internacional - CPV 2024 SV.csv",
    "mortalidad": "Base de Datos de Mortalidad - CPV 2024 SV.csv",
}


def ruta(bases, t):
    for nombre in (f"{t}.csv", NOMBRES[t]):
        p = os.path.join(bases, nombre)
        if os.path.exists(p):
            return p
    raise FileNotFoundError(f"No encuentro la base de {t} en {bases}")


def cargar(con, bases, db_existente):
    if db_existente:
        return
    for t in NOMBRES:
        p = ruta(bases, t).replace("'", "''")
        print(f"  cargando {t}…", flush=True)
        con.execute(f"CREATE OR REPLACE TABLE {t} AS SELECT * FROM read_csv('{p}', all_varchar=true, header=true)")


def vistas(con):
    """Vistas normalizadas: M (municipio), G (grado de urbanización), S (sexo), E (grupo de edad)."""
    muni = "CAST(lpad(trim(MUNICDESC), 4, '0') AS INT)"
    con.execute(f"""
        CREATE OR REPLACE TEMP TABLE v_poblacion AS
        SELECT trim(COLUMNS(* EXCLUDE (P02_3_EDAD))),
               CAST(trim(P02_3_EDAD) AS INT) AS EDAD, trim(P02_2_SEXO) AS SEXO,
               {muni} AS M, CAST(trim(GHS_DUG_L1) AS INT) AS G, CAST(trim(P02_2_SEXO) AS INT) AS S,
               {edad_sql('CAST(trim(P02_3_EDAD) AS INT)')} AS E
        FROM poblacion""")
    # jefatura del hogar
    con.execute("""
        CREATE OR REPLACE TEMP TABLE jefes AS
        SELECT COD_HOG, S, E FROM v_poblacion WHERE P02_1_PARENTESCO = '1'""")
    con.execute("CREATE OR REPLACE TEMP VIEW t_hogares AS SELECT trim(COLUMNS(*)) FROM hogares")
    con.execute(f"""
        CREATE OR REPLACE TEMP VIEW v_hogares AS
        SELECT h.*, {muni.replace('MUNICDESC', 'h.MUNICDESC')} AS M,
               CAST(h.GHS_DUG_L1 AS INT) AS G, j.S, j.E
        FROM t_hogares h LEFT JOIN jefes j ON h.COD_HOG = j.COD_HOG""")
    con.execute("""
        CREATE OR REPLACE TEMP TABLE jefes_viv AS
        SELECT substr(COD_HOG, 1, 14) AS COD_VIV, arg_min(S, COD_HOG) AS S, arg_min(E, COD_HOG) AS E
        FROM jefes GROUP BY 1""")
    con.execute("CREATE OR REPLACE TEMP VIEW t_viviendas AS SELECT trim(COLUMNS(*)) FROM viviendas")
    con.execute(f"""
        CREATE OR REPLACE TEMP VIEW v_viviendas AS
        SELECT v.*, {muni.replace('MUNICDESC', 'v.MUNICDESC')} AS M,
               CAST(v.GHS_DUG_L1 AS INT) AS G, j.S, j.E
        FROM t_viviendas v LEFT JOIN jefes_viv j ON v.COD_VIV = j.COD_VIV""")
    con.execute(f"""
        CREATE OR REPLACE TEMP VIEW v_emigracion AS
        SELECT trim(COLUMNS(*)), {muni} AS M, CAST(trim(GHS_DUG_L1) AS INT) AS G,
               CAST(trim(E01_3_EMI_SEXO) AS INT) AS S,
               {edad_sql('CAST(trim(E01_4_EMI_EDAD) AS INT)')} AS E
        FROM emigracion""")
    con.execute(f"""
        CREATE OR REPLACE TEMP VIEW v_mortalidad AS
        SELECT trim(COLUMNS(*)), {muni} AS M, CAST(trim(GHS_DUG_L1) AS INT) AS G,
               CAST(trim(M01_3_MORT_SEXO_FALLECIDOS) AS INT) AS S,
               {edad_sql('CAST(trim(M01_4_MORT_EDAD_FALLECIDOS) AS INT)')} AS E
        FROM mortalidad""")


def cubo(con, d):
    """Devuelve (filas, total_universo, excluidos) de un indicador."""
    mapa = {}
    for i, (vals, _, _) in enumerate(d["cats"]):
        for v in vals:
            mapa[v] = i
    case = "CASE " + " ".join(f"WHEN X = '{v}' THEN {i}" for v, i in mapa.items()) + " END"
    dims = d["dims"]
    cols = {"m": "M", "g": "G", "s": "S", "e": "E"}
    sel = ", ".join(cols[k] for k in dims)
    filtro = d.get("filtro", "TRUE")
    sql = f"""
        WITH u AS (SELECT *, ({d['expr']}) AS X FROM v_{d['base']} WHERE {filtro}),
             c AS (SELECT {sel}, {case} AS C FROM u)
        SELECT {sel}, C, count(*) AS N FROM c WHERE C IS NOT NULL
        GROUP BY ALL ORDER BY ALL"""
    filas = [list(r) for r in con.execute(sql).fetchall()]
    total = con.execute(f"SELECT count(*) FROM v_{d['base']} WHERE {filtro}").fetchone()[0]
    incluidos = sum(r[-1] for r in filas)
    # Filas con dimensiones nulas (p. ej. viviendas sin jefatura identificada) se quedan como -1
    filas = [[(-1 if v is None else v) for v in r] for r in filas]
    return filas, total, total - incluidos


def piramide(con):
    sql = """SELECT M, G, S, least(EDAD // 5, 18) AS Q, count(*) FROM v_poblacion GROUP BY ALL ORDER BY ALL"""
    return [list(r) for r in con.execute(sql).fetchall()]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--bases", required=True, help="Carpeta con los CSV del censo")
    ap.add_argument("--salida", default="docs/data")
    ap.add_argument("--db", default=None, help="Base DuckDB ya cargada (opcional, acelera)")
    a = ap.parse_args()

    os.makedirs(os.path.join(a.salida, "indicadores"), exist_ok=True)
    con = duckdb.connect(a.db or ":memory:")
    con.execute("SET memory_limit='5GB'")
    t0 = time.time()
    cargar(con, a.bases, bool(a.db))
    vistas(con)

    meta = []
    for d in IND:
        filas, total, excl = cubo(con, d)
        cats = [{"es": es, "en": en} for _, es, en in d["cats"]]
        info = {
            "id": d["id"], "tema": d["tema"], "base": d["base"], "unidad": d["unidad"], "tipo": d["tipo"],
            "titulo": {"es": d["titulo"][0], "en": d["titulo"][1]},
            "universo": {"es": d["universo"][0], "en": d["universo"][1]},
            "cats": cats, "destacada": d["destacada"], "dims": d["dims"],
            "orden_natural": d.get("orden_natural", False), "tasa": d.get("tasa", False),
            "n_universo": total, "n_excluidos": excl,
        }
        out = dict(info, cols=d["dims"] + ["c", "n"], rows=filas)
        with open(os.path.join(a.salida, "indicadores", f"{d['id']}.json"), "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
        meta.append(info)
        print(f"  {d['id']:<22} {len(filas):>6} filas · universo {total:>9,} · excluidos {excl:>8,}", flush=True)

    with open(os.path.join(a.salida, "piramide.json"), "w", encoding="utf-8") as f:
        json.dump({"cols": ["m", "g", "s", "q"] + ["n"], "rows": piramide(con)}, f, separators=(",", ":"))

    catalogo = {
        "fuente": {
            "es": "BCR / ONEC, Censo de Población y Vivienda 2024",
            "en": "BCR / ONEC, 2024 Population and Housing Census",
        },
        "temas": [{"id": t, "es": es, "en": en} for t, es, en in TEMAS],
        "indicadores": meta,
        "departamentos": DEPARTAMENTOS,
        "municipios": MUNICIPIOS,
        "grados": GRADOS, "sexos": SEXOS, "edades": EDADES,
    }
    with open(os.path.join(a.salida, "catalogo.json"), "w", encoding="utf-8") as f:
        json.dump(catalogo, f, ensure_ascii=False, indent=1)
    print(f"Listo en {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main()
