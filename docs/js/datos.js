// Carga de datos y agregación de los cubos del censo en el navegador
const cache = new Map();

export function getJSON(ruta) {
  if (!cache.has(ruta)) {
    cache.set(ruta, fetch(ruta).then((r) => {
      if (!r.ok) throw new Error(`${ruta}: ${r.status}`);
      return r.json();
    }));
  }
  return cache.get(ruta);
}

export const cargarCatalogo = () => getJSON("data/catalogo.json");
export const cargarIndicador = (id) => getJSON(`data/indicadores/${id}.json`);
export const cargarGeo = (nivel = "dep") => getJSON(nivel === "mun" ? "data/geo/municipios.geojson" : "data/geo/departamentos.geojson");
export const cargarPiramide = () => getJSON("data/piramide.json");

// Dimensiones por las que se puede cruzar o filtrar, y la columna del cubo de la que dependen
export const DIMS = {
  dep: { col: "m", clave: (v) => Math.floor(v / 100) },
  mun: { col: "m", clave: (v) => v },
  area: { col: "g", clave: (v) => (v === 1 ? "rural" : "urbana") },
  grado: { col: "g", clave: (v) => v },
  sexo: { col: "s", clave: (v) => v },
  edad: { col: "e", clave: (v) => v },
};

export function disponible(ind, dim) {
  return ind.cols.includes(DIMS[dim].col);
}

/**
 * Agrega un cubo.
 * @param ind   indicador (con cols y rows)
 * @param filtros {dep, mun, area, sexo, edad} (null = sin filtro)
 * @param por   dimensión de cruce o null
 * @returns Map(clave -> {c: Array(n categorías), n: total})
 */
export function agregar(ind, filtros, por) {
  const idx = Object.fromEntries(ind.cols.map((c, i) => [c, i]));
  const iC = idx.c, iN = idx.n, k = ind.cats.length;
  const conds = [];
  for (const [dim, val] of Object.entries(filtros)) {
    if (val == null || val === "") continue;
    const d = DIMS[dim];
    if (!(d.col in idx)) continue;
    const i = idx[d.col];
    conds.push((r) => d.clave(r[i]) === val);
  }
  let claveDe = () => "total";
  if (por) {
    const d = DIMS[por];
    const i = idx[d.col];
    claveDe = (r) => d.clave(r[i]);
  }
  const out = new Map();
  for (const r of ind.rows) {
    let ok = true;
    for (const c of conds) if (!c(r)) { ok = false; break; }
    if (!ok) continue;
    const key = claveDe(r);
    if (key == null || key === -1) continue;
    let g = out.get(key);
    if (!g) { g = { c: new Array(k).fill(0), n: 0 }; out.set(key, g); }
    g.c[r[iC]] += r[iN];
    g.n += r[iN];
  }
  return out;
}

export function total(ind, filtros) {
  return agregar(ind, filtros, null).get("total") || { c: new Array(ind.cats.length).fill(0), n: 0 };
}

// Tabla completa del cubo con etiquetas, para descargar
export function cuboCSV(ind, cat, lang) {
  const nomMun = new Map(cat.municipios.map((m) => [m.cod, m[lang]]));
  const nomDep = new Map(cat.departamentos.map((d) => [d.cod, d.nombre]));
  const nomG = new Map(cat.grados.map((g) => [g.cod, g[lang]]));
  const nomS = new Map(cat.sexos.map((s) => [s.cod, s[lang]]));
  const nomE = new Map(cat.edades.map((e) => [e.cod, e[lang]]));
  const head = [];
  const cols = ind.cols;
  for (const c of cols) {
    if (c === "m") head.push("departamento", "municipio_cod", "municipio");
    else if (c === "g") head.push("grado_urbanizacion");
    else if (c === "s") head.push("sexo");
    else if (c === "e") head.push("grupo_edad");
    else if (c === "c") head.push("categoria");
    else if (c === "n") head.push("casos");
  }
  const filas = [head];
  for (const r of ind.rows) {
    const f = [];
    cols.forEach((c, i) => {
      const v = r[i];
      if (c === "m") f.push(nomDep.get(Math.floor(v / 100)) || "", v, nomMun.get(v) || "");
      else if (c === "g") f.push(nomG.get(v) || "");
      else if (c === "s") f.push(nomS.get(v) || "");
      else if (c === "e") f.push(nomE.get(v) || "");
      else if (c === "c") f.push(ind.cats[v][lang]);
      else f.push(v);
    });
    filas.push(f);
  }
  return aCSV(filas);
}

export function aCSV(filas) {
  return filas.map((f) => f.map((v) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(",")).join("\n");
}

export function descargar(nombre, texto) {
  const blob = new Blob(["﻿" + texto], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
