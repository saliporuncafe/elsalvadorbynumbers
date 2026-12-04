"""Genera docs/data/geo/municipios.geojson y departamentos.geojson.

Fuentes:
  - geoBoundaries SLV ADM1 y ADM2 (ADM2 = los 262 municipios anteriores a 2024; dominio público).
  - Catálogo de distritos del Ministerio de Hacienda (CAT-008 / CAT-013): a qué municipio de 2024
    pertenece cada distrito (antiguo municipio).

Cada polígono antiguo se asigna a su distrito por nombre (primero dentro de su departamento) y los
polígonos se unen por municipio. Los polígonos sin nombre (islas y franjas costeras) se asignan al
vecino con más borde compartido. Los departamentos se rehacen uniendo sus municipios.

Uso:
    python pipeline/geografia.py ADM1.geojson ADM2.geojson distritos.json docs/data/geo
distritos.json: lista de [depto, "NOMBRE MUNICIPIO 2024", cod_distrito, "Nombre distrito"].
Requiere shapely.
"""
import difflib
import json
import os
import sys
import unicodedata
from collections import defaultdict

from shapely.geometry import mapping, shape
from shapely.ops import unary_union

sys.path.insert(0, os.path.dirname(__file__))
from catalogos import MUNICIPIOS  # noqa: E402

ALIAS = {"opico": "san juan opico", "ahuachpan": "ahuachapan", "chalatenago": "chalatenango",
         "ciudad ilobasco": "ilobasco", "san ingnacio": "san ignacio",
         "san francsico chinameca": "san francisco chinameca", "delgado": "ciudad delgado",
         "san antonia los ranchos": "san antonio los ranchos", "san emigdo": "san emigdio"}


def norm(s):
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn").strip()


def main(adm1_p, adm2_p, dist_p, salida):
    adm1 = json.load(open(adm1_p))
    adm2 = json.load(open(adm2_p))
    dist = json.load(open(dist_p))
    nom1 = {"Ahuachapán": 1, "Santa Ana": 2, "Sonsonate": 3, "Chalatenango": 4, "La Libertad": 5, "San Salvador": 6,
            "Cuscatlán": 7, "La Paz": 8, "Cabañas": 9, "San Vicente": 10, "Usulután": 11, "San Miguel": 12,
            "Morazán": 13, "La Unión": 14}
    deps = [(nom1[f["properties"]["shapeName"].replace("Departamento de ", "")], shape(f["geometry"]).buffer(0)) for f in adm1["features"]]
    nombres = [(norm(x[3]), x) for x in dist]

    def buscar(n, dep):
        mismo = [(k, x) for k, x in nombres if x[0] == dep]
        for pool, corte in ((mismo, None), (mismo, 0.6), (nombres, None), (nombres, 0.8)):
            if corte is None:
                r = [x for k, x in pool if k == n]
            else:
                m = difflib.get_close_matches(n, [k for k, _ in pool], n=1, cutoff=corte)
                r = [x for k, x in pool if m and k == m[0]]
            if r:
                return r[0]
        return None

    out = []
    for f in adm2["features"]:
        g = shape(f["geometry"]).buffer(0)
        p = g.representative_point()
        dep = next((d for d, s in deps if s.contains(p)), None) or min(deps, key=lambda x: x[1].distance(p))[0]
        n = norm(f["properties"]["shapeName"])
        n = ALIAS.get(n, n)
        out.append([None if n == "null" else buscar(n, dep), g, dep])
    for o in out:
        if o[0]:
            continue
        mejor, largo = None, 0
        for y, h, _ in out:
            if y:
                l = o[1].boundary.intersection(h.boundary.buffer(2e-4)).length
                if l > largo:
                    mejor, largo = y, l
        # el polígono grande sin nombre de Sonsonate es el distrito de Sonsonate (Sonsonate Centro)
        if o[2] == 3 and o[1].area > 0.01:
            mejor = next(x for x in dist if x[0] == 3 and x[1] == "SONSONATE CENTRO")
        o[0] = mejor or min(((y, h) for y, h, _ in out if y), key=lambda t: t[1].distance(o[1]))[0]
    grupos = defaultdict(list)
    for x, g, _ in out:
        grupos[(x[0], x[1])].append(g)
    cod = {(m["depto"], norm(m["es"])): m["cod"] for m in MUNICIPIOS}

    def feat(g, props):
        g = g.simplify(0.0012, preserve_topology=True)
        m = json.loads(json.dumps(mapping(g)))

        def rnd(c):
            return [round(c[0], 4), round(c[1], 4)] if isinstance(c[0], (int, float)) else [rnd(x) for x in c]

        def area(r):
            return sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(r, r[1:])) / 2

        def orient(poly):  # D3 espera anillos exteriores en sentido horario
            return [r[::-1] if ((i == 0 and area(r) > 0) or (i > 0 and area(r) < 0)) else r for i, r in enumerate(poly)]
        c = rnd(m["coordinates"])
        c = orient(c) if m["type"] == "Polygon" else [orient(p) for p in c]
        return {"type": "Feature", "properties": props, "geometry": {"type": m["type"], "coordinates": c}}

    muns, por_dep = [], defaultdict(list)
    for (dep, nombre), gs in sorted(grupos.items()):
        g = unary_union(gs)
        muns.append(feat(g, {"mun": cod[(dep, norm(nombre))], "depto": dep}))
        por_dep[dep].append(g)
    os.makedirs(salida, exist_ok=True)
    json.dump({"type": "FeatureCollection", "features": muns}, open(os.path.join(salida, "municipios.geojson"), "w"), separators=(",", ":"))
    dfe = [feat(unary_union(v).buffer(0), {"depto": d}) for d, v in sorted(por_dep.items())]
    json.dump({"type": "FeatureCollection", "features": dfe}, open(os.path.join(salida, "departamentos.geojson"), "w"), separators=(",", ":"))
    print(len(muns), "municipios,", len(dfe), "departamentos")


if __name__ == "__main__":
    main(*sys.argv[1:5])
