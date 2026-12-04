"""Genera docs/data/proyecciones.json a partir de:

  - BCR, Estimaciones y proyecciones de población 2025, El Salvador 1950-2050
    (Estimaciones-y-Proyecciones-de-Población-Nacional.xlsx): población por edad simple y sexo.
    Estimaciones 1950-2024, proyecciones 2025-2050.
  - ONU, World Population Prospects 2024, proyecciones probabilísticas de población total
    (UN_PPP2024_Output_PopTot.xlsx): mediana e intervalos de 80% y 95%, 2024-2100.
  - ONU, World Population Prospects 2024, indicadores demográficos
    (WPP2024_GEN_F01_DEMOGRAPHIC_INDICATORS_COMPACT.xlsx): estimaciones 1950-2023 y variante media 2024-2100.

Uso:
    python pipeline/proyecciones.py --carpeta "ruta/a/Proyecciones a usar" --salida docs/data
"""
import argparse
import json
import os

import openpyxl

BCR = "Estimaciones-y-Proyecciones-de-Población-Nacional.xlsx"
PPP = "UN_PPP2024_Output_PopTot.xlsx"
WPP = "WPP2024_GEN_F01_DEMOGRAPHIC_INDICATORS_COMPACT.xlsx"
CENSO_2024 = 6029976


def leer_bcr(ruta):
    wb = openpyxl.load_workbook(ruta, read_only=True, data_only=True)
    out = {}
    for hoja, clave in [("Población Total", "t"), ("Población Total Mujeres", "m"), ("Población Total Hombres", "h")]:
        ws = wb[hoja]
        ws.reset_dimensions()
        filas = [list(r) for r in ws.iter_rows(values_only=True) if r and any(v is not None for v in r)]
        enc = next(r for r in filas if r[0] == "Edad")
        anios = [a for a in enc[1:] if isinstance(a, int)]
        n = len(anios)
        edades, total = {}, None
        for r in filas:
            r = r + [None] * (n + 1 - len(r))
            if r[0] == "Total":
                total = r[1:1 + n]
            elif isinstance(r[0], (int, float)):
                edades[int(r[0])] = r[1:1 + n]
        out[clave] = {"anios": anios, "total": total, "edades": edades}
    anios = out["t"]["anios"]
    edades = sorted(out["h"]["edades"])
    return {
        "anios": anios, "ultimo_estimado": 2024,
        "total": out["t"]["total"], "hombres": out["h"]["total"], "mujeres": out["m"]["total"],
        # por año, lista de población por edad simple (0 a 100+)
        "h": [[out["h"]["edades"][e][i] for e in edades] for i in range(len(anios))],
        "m": [[out["m"]["edades"][e][i] for e in edades] for i in range(len(anios))],
    }


def leer_ppp(ruta):
    wb = openpyxl.load_workbook(ruta, read_only=True, data_only=True)
    nombres = {"Median": "mediana", "Lower 80": "l80", "Upper 80": "u80", "Lower 95": "l95", "Upper 95": "u95"}
    out = {}
    for hoja, clave in nombres.items():
        ws = wb[hoja]
        ws.reset_dimensions()
        enc = None
        for r in ws.iter_rows(values_only=True):
            if r and r[0] == "Index":
                enc = r
            elif enc and len(r) > 5 and r[5] == "SLV":
                anios = [a for a in enc[10:] if isinstance(a, int)]
                out["anios"] = anios
                out[clave] = [round(v * 1000) for v in r[10:10 + len(anios)]]
                break
    return out


IND = {
    "poblacion": ("Total Population, as of 1 July (thousands)", 1000),
    "tgf": ("Total Fertility Rate (live births per woman)", 1),
    "e0": ("Life Expectancy at Birth, both sexes (years)", 1),
    "e0_h": ("Male Life Expectancy at Birth (years)", 1),
    "e0_m": ("Female Life Expectancy at Birth (years)", 1),
    "edad_mediana": ("Median Age, as of 1 July (years)", 1),
    "migracion_neta": ("Net Number of Migrants (thousands)", 1000),
    "nacimientos": ("Births (thousands)", 1000),
    "defunciones": ("Total Deaths (thousands)", 1000),
    "mortalidad_infantil": ("Infant Mortality Rate (infant deaths per 1,000 live births)", 1),
}


def leer_wpp(ruta):
    wb = openpyxl.load_workbook(ruta, read_only=True, data_only=True)
    filas = []
    for hoja in ("Estimates", "Medium variant"):
        ws = wb[hoja]
        ws.reset_dimensions()
        enc = None
        for r in ws.iter_rows(values_only=True):
            if r and r[0] == "Index":
                enc = list(r)
            elif enc and len(r) > 5 and r[5] == "SLV":
                filas.append(dict(zip(enc, r)))
    filas.sort(key=lambda f: f["Year"])
    out = {"anios": [int(f["Year"]) for f in filas], "ultimo_estimado": 2023}
    for clave, (col, mult) in IND.items():
        out[clave] = [None if f[col] in (None, "", "...") else round(float(f[col]) * mult, 3 if mult == 1 else 0) for f in filas]
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--carpeta", required=True)
    ap.add_argument("--salida", default="docs/data")
    a = ap.parse_args()
    datos = {
        "fuentes": {
            "bcr": {"es": "BCR, Estimaciones y proyecciones de población 2025 (El Salvador 1950-2050)",
                    "en": "BCR, Population estimates and projections 2025 (El Salvador 1950-2050)"},
            "onu": {"es": "Naciones Unidas, World Population Prospects 2024",
                    "en": "United Nations, World Population Prospects 2024"},
        },
        "censo_2024": CENSO_2024,
        "bcr": leer_bcr(os.path.join(a.carpeta, BCR)),
        "onu_ppp": leer_ppp(os.path.join(a.carpeta, PPP)),
        "onu_ind": leer_wpp(os.path.join(a.carpeta, WPP)),
    }
    os.makedirs(a.salida, exist_ok=True)
    with open(os.path.join(a.salida, "proyecciones.json"), "w", encoding="utf-8") as f:
        json.dump(datos, f, ensure_ascii=False, separators=(",", ":"))
    b = datos["bcr"]
    i = max(range(len(b["total"])), key=lambda k: b["total"][k])
    print(f"BCR: pico en {b['anios'][i]} con {b['total'][i]:,}; 2050: {b['total'][-1]:,}")


if __name__ == "__main__":
    main()
