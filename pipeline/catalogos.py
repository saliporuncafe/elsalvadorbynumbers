"""Catálogos geográficos y de dimensiones.

Los códigos de municipio del CPV 2024 son DEPTO (2 dígitos) + número de municipio (2 dígitos).
Dentro de cada departamento, los municipios están numerados en orden alfabético
(Centro, Costa, Este, Norte, Oeste, Sur), de acuerdo con la Ley Especial para la
Reestructuración Municipal vigente desde el 1 de mayo de 2024.
El código 1501 agrupa a la población en viviendas colectivas sin ubicación geográfica.
"""

DEPARTAMENTOS = [
    {"cod": 1, "nombre": "Ahuachapán", "abr": "AH"},
    {"cod": 2, "nombre": "Santa Ana", "abr": "SA"},
    {"cod": 3, "nombre": "Sonsonate", "abr": "SO"},
    {"cod": 4, "nombre": "Chalatenango", "abr": "CH"},
    {"cod": 5, "nombre": "La Libertad", "abr": "LI"},
    {"cod": 6, "nombre": "San Salvador", "abr": "SS"},
    {"cod": 7, "nombre": "Cuscatlán", "abr": "CU"},
    {"cod": 8, "nombre": "La Paz", "abr": "PA"},
    {"cod": 9, "nombre": "Cabañas", "abr": "CA"},
    {"cod": 10, "nombre": "San Vicente", "abr": "SV"},
    {"cod": 11, "nombre": "Usulután", "abr": "US"},
    {"cod": 12, "nombre": "San Miguel", "abr": "SM"},
    {"cod": 13, "nombre": "Morazán", "abr": "MO"},
    {"cod": 14, "nombre": "La Unión", "abr": "UN"},
]

_SUF = {
    1: ["Centro", "Norte", "Sur"],
    2: ["Centro", "Este", "Norte", "Oeste"],
    3: ["Centro", "Este", "Norte", "Oeste"],
    4: ["Centro", "Norte", "Sur"],
    5: ["Centro", "Costa", "Este", "Norte", "Oeste", "Sur"],
    6: ["Centro", "Este", "Norte", "Oeste", "Sur"],
    7: ["Norte", "Sur"],
    8: ["Centro", "Este", "Oeste"],
    9: ["Este", "Oeste"],
    10: ["Norte", "Sur"],
    11: ["Este", "Norte", "Oeste"],
    12: ["Centro", "Norte", "Oeste"],
    13: ["Norte", "Sur"],
    14: ["Norte", "Sur"],
}
_EN = {"Centro": "Central", "Costa": "Coast", "Este": "East", "Norte": "North", "Oeste": "West", "Sur": "South"}

MUNICIPIOS = []
for d in DEPARTAMENTOS:
    for i, suf in enumerate(_SUF[d["cod"]], start=1):
        MUNICIPIOS.append({
            "cod": d["cod"] * 100 + i, "depto": d["cod"],
            "es": f"{d['nombre']} {suf}", "en": f"{d['nombre']} {_EN[suf]}",
        })
MUNICIPIOS.append({"cod": 1501, "depto": 15, "es": "Viviendas colectivas sin ubicación",
                   "en": "Group quarters without location"})
assert len(MUNICIPIOS) == 45

GRADOS = [
    {"cod": 1, "es": "Zonas rurales", "en": "Rural areas", "area": "rural"},
    {"cod": 2, "es": "Localidades y zonas semidensas", "en": "Towns and semi-dense areas", "area": "urbana"},
    {"cod": 3, "es": "Ciudades", "en": "Cities", "area": "urbana"},
]
SEXOS = [{"cod": 1, "es": "Hombres", "en": "Men"}, {"cod": 2, "es": "Mujeres", "en": "Women"}]

# Grupos de edad (cortes inferiores)
_CORTES = [0, 10, 18, 30, 45, 65]
EDADES = [
    {"cod": 0, "es": "0–9", "en": "0–9"},
    {"cod": 1, "es": "10–17", "en": "10–17"},
    {"cod": 2, "es": "18–29", "en": "18–29"},
    {"cod": 3, "es": "30–44", "en": "30–44"},
    {"cod": 4, "es": "45–64", "en": "45–64"},
    {"cod": 5, "es": "65 y más", "en": "65+"},
]


def edad_sql(col):
    partes = " ".join(f"WHEN {col} < {_CORTES[i + 1]} THEN {i}" for i in range(len(_CORTES) - 1))
    return f"(CASE WHEN {col} IS NULL THEN NULL {partes} ELSE {len(_CORTES) - 1} END)"
