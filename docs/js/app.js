// El Salvador by Numbers — aplicación principal (rutas, portada, explorador, metodología)
import { T, fmtN, fmtPct, fmtPP, fmtTasa } from "./i18n.js";
import { cargarCatalogo, cargarIndicador, cargarGeo, cargarPiramide, agregar, total, disponible, cuboCSV, aCSV, descargar } from "./datos.js";
import { barras, apiladas, mapa, piramide, SERIES } from "./graficos.js";
import { paginaMetodologia, paginaAcerca } from "./paginas.js";
import { paginaProyecciones } from "./proyecciones.js";

const MIN_N = 30;
const ACTUALIZADO = { es: "Actualizado 4 dic 2026", en: "Updated Dec 4, 2026" };

// ---------------------------------------------------------------- estado global
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } };
const leer = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };

let lang = leer("esbn-lang") || ((navigator.language || "es").startsWith("en") ? "en" : "es");
let tema = leer("esbn-tema") || "light";
let CAT;
const t = () => T[lang];
const app = document.getElementById("app");

function aplicarTema() {
  document.documentElement.setAttribute("data-theme", tema);
  document.getElementById("btn-tema").textContent = tema === "dark" ? t().tema_claro : t().tema_oscuro;
}
function aplicarIdioma() {
  document.documentElement.lang = lang;
  document.getElementById("btn-lang").textContent = lang === "es" ? "EN" : "ES";
  document.getElementById("btn-lang").setAttribute("aria-label", lang === "es" ? "English" : "Español");
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t()[el.dataset.t]; });
  document.getElementById("pie-fuente").textContent = CAT ? CAT.fuente[lang] : "";
}

document.getElementById("btn-lang").addEventListener("click", () => {
  lang = lang === "es" ? "en" : "es"; guardar("esbn-lang", lang); aplicarIdioma(); aplicarTema(); ruta();
});
document.getElementById("btn-tema").addEventListener("click", () => {
  tema = tema === "dark" ? "light" : "dark"; guardar("esbn-tema", tema); aplicarTema(); ruta();
});

// ---------------------------------------------------------------- utilidades
const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const minus = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const indMeta = (id) => CAT.indicadores.find((i) => i.id === id);
const nomDep = () => new Map(CAT.departamentos.map((d) => [d.cod, d.nombre]).concat([[15, lang === "es" ? "Sin ubicación" : "No location"]]));
const nomMun = () => new Map(CAT.municipios.map((m) => [m.cod, m[lang]]));

function etiquetaDim(dim, ind) {
  const b = ind.base;
  if (dim === "sexo") return b === "hogares" || b === "viviendas" ? t().sexo_jef : b === "mortalidad" ? t().sexo_fall : b === "emigracion" ? t().sexo_emi : t().sexo;
  if (dim === "edad") return b === "hogares" || b === "viviendas" ? t().edad_jef : b === "mortalidad" ? t().edad_fall : b === "emigracion" ? t().edad_emi : t().edad;
  return { dep: t().departamento, mun: t().municipio, area: t().area, grado: t().grado }[dim];
}
function etiquetaValor(dim, v) {
  if (dim === "dep") return nomDep().get(v) ?? v;
  if (dim === "mun") return nomMun().get(v) ?? v;
  if (dim === "area") return t()[v];
  if (dim === "grado") return CAT.grados.find((g) => g.cod === v)?.[lang] ?? v;
  if (dim === "sexo") return CAT.sexos.find((s) => s.cod === v)?.[lang] ?? v;
  if (dim === "edad") return CAT.edades.find((e) => e.cod === v)?.[lang] ?? v;
  return v;
}
const ORDEN_NATURAL = new Set(["area", "grado", "sexo", "edad"]);

function leerHash() {
  const [path, qs] = location.hash.replace(/^#/, "").split("?");
  const p = Object.fromEntries(new URLSearchParams(qs || ""));
  return { path: path || "/", p };
}
function escribirHash(path, p) {
  const qs = new URLSearchParams(Object.entries(p).filter(([, v]) => v !== null && v !== undefined && v !== "")).toString();
  const nuevo = "#" + path + (qs ? "?" + qs : "");
  if (location.hash !== nuevo) history.replaceState(null, "", nuevo);
}

function marcarNav(path) {
  document.querySelectorAll(".nav a").forEach((a) => {
    const on = a.getAttribute("href") === "#" + path || (path === "/" && a.getAttribute("href") === "#/");
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
}

// ---------------------------------------------------------------- rutas
let ultimaRuta = null;
async function ruta() {
  const { path, p } = leerHash();
  const cambio = path !== ultimaRuta;
  ultimaRuta = path;
  marcarNav(path);
  try {
    if (path.startsWith("/explorar")) await paginaExplorar(p);
    else if (path.startsWith("/proyecciones")) await paginaProyecciones(app, lang, p, escribirHash);
    else if (path.startsWith("/metodologia")) { app.innerHTML = paginaMetodologia(lang, CAT); document.title = `${t().metodologia} · El Salvador by Numbers`; }
    else if (path.startsWith("/acerca")) { app.innerHTML = paginaAcerca(lang); document.title = `${t().acerca} · El Salvador by Numbers`; }
    else await paginaInicio();
  } catch (e) {
    console.error(e);
    app.innerHTML = `<p class="aviso">${t().error}</p>`;
  }
  if (cambio) window.scrollTo?.(0, 0);
}
window.addEventListener("hashchange", ruta);

// ---------------------------------------------------------------- portada
async function paginaInicio() {
  document.title = "El Salvador by Numbers";
  const [pob, pir] = await Promise.all([cargarIndicador("pob_total"), cargarPiramide()]);
  const kpiIds = ["hog_remesas", "tic_internet", "edu_alfabetismo", "emi_destino", "viv_desocupadas", "tra_desocupacion"];
  const kinds = await Promise.all(kpiIds.map(cargarIndicador));
  const totalPob = total(pob, {}).n;
  const kpis = kinds.map((ind) => {
    const tt = total(ind, {});
    return `<a class="kpi" href="#/explorar?i=${ind.id}">
      <div class="etiqueta">${h(CAT.temas.find((x) => x.id === ind.tema)[lang])}</div>
      <div class="cifra-lg">${fmtPct(tt.c[ind.destacada] / tt.n)}</div>
      <div class="kpi-txt">${h(t().kpi[ind.id])}</div></a>`;
  }).join("");
  const temas = CAT.temas.map((tm) => {
    const n = CAT.indicadores.filter((i) => i.tema === tm.id);
    return `<a href="#/explorar?i=${n[0].id}">${h(tm[lang])}<span class="meta">${n.length} ${lang === "es" ? "indicadores" : "indicators"}</span></a>`;
  }).join("");
  app.innerHTML = `
  <div class="portada">
    <section class="hero">
      <div class="etiqueta">${t().portada_etq} · ${ACTUALIZADO[lang]}</div>
      <div class="cifra-hero" style="margin-top:16px"><span class="subrayado">${fmtN(totalPob)}</span></div>
      <h1 class="titular-2" style="margin-top:12px">${t().portada_t}</h1>
      <p class="cuerpo" style="color:var(--ink-muted)">${t().portada_txt}</p>
      <a class="btn" href="#/explorar?i=hog_remesas" style="display:inline-block;text-decoration:none;margin-top:8px">${t().ver_todo} →</a>
    </section>
    <section class="kpis">${kpis}</section>
    <section class="dos-col seccion">
      <div>
        <div class="etiqueta">${t().piramide}</div>
        <h2 class="grafico-titulo" style="margin-top:8px">${t().piramide_t}</h2>
        <p class="grafico-subtitulo" style="margin:8px 0 0">${t().piramide_s}</p>
        <div id="g-piramide" class="grafico" style="margin-top:16px"></div>
        <div class="pie meta">${t().fuente}: ${CAT.fuente[lang]} · ${ACTUALIZADO[lang]}</div>
      </div>
      <div>
        <div class="etiqueta">${t().temas_t}</div>
        <div class="temas" style="margin-top:8px">${temas}</div>
      </div>
    </section>
  </div>`;
  const porQ = new Map();
  const iQ = pir.cols.indexOf("q"), iS = pir.cols.indexOf("s"), iN = pir.cols.indexOf("n");
  for (const r of pir.rows) {
    const o = porQ.get(r[iQ]) || { h: 0, m: 0 };
    if (r[iS] === 1) o.h += r[iN]; else o.m += r[iN];
    porQ.set(r[iQ], o);
  }
  const datos = [...porQ.entries()].sort((a, b) => a[0] - b[0]).map(([q, o]) => ({ label: q === 18 ? "90+" : `${q * 5}–${q * 5 + 4}`, ...o }));
  const fmtEje = Object.assign((v) => fmtN(v), { eje: (v) => (v >= 1000 ? Math.round(v / 1000) + (lang === "es" ? " mil" : "k") : v) });
  piramide(document.getElementById("g-piramide"), datos, { hLabel: t().hombres, mLabel: t().mujeres, fmt: fmtEje, desc: t().piramide_t });
}

// ---------------------------------------------------------------- explorador
async function paginaExplorar(p) {
  const id = indMeta(p.i) ? p.i : "hog_remesas";
  const meta = indMeta(id);
  const nivel = p.nivel === "mun" ? "mun" : "dep";
  const [ind, geoTodo] = await Promise.all([cargarIndicador(id), cargarGeo(nivel)]);
  const esConteo = ind.tipo === "conteo";
  const pob = ind.tasa ? await cargarIndicador("pob_total") : null;
  const num = (v) => (v === undefined || v === "" ? null : Number(v));
  const st = {
    i: id,
    x: p.x ?? (esConteo ? "dep" : ""),
    c: Math.min(num(p.c) ?? ind.destacada, ind.cats.length - 1),
    dep: num(p.dep), mun: num(p.mun), area: p.area || null, sexo: num(p.sexo), edad: num(p.edad),
    nivel: nivel === "mun" ? "mun" : null,
  };
  if (st.x && !disponible(ind, st.x)) st.x = "";
  for (const d of ["sexo", "edad", "area"]) if (!disponible(ind, d)) st[d] = null;
  if (st.mun && Math.floor(st.mun / 100) !== st.dep) st.mun = null;
  escribirHash("/explorar", st);
  document.title = `${meta.titulo[lang]} · El Salvador by Numbers`;

  const filtros = { dep: st.dep, mun: st.mun, area: st.area, sexo: st.sexo, edad: st.edad };
  const hayFiltro = Object.values(filtros).some((v) => v != null);
  const catLbl = ind.cats[st.c][lang];
  const temaLbl = CAT.temas.find((x) => x.id === ind.tema)[lang];

  // valores
  const valorGrupo = (g, gPob) => {
    if (!g || !g.n) return null;
    if (esConteo) return ind.tasa ? (gPob && gPob.n ? (g.n / gPob.n) * 1000 : null) : g.n;
    return g.n < MIN_N ? null : g.c[st.c] / g.n;
  };
  const fmtV = esConteo ? (ind.tasa ? fmtTasa : fmtN) : (v) => fmtPct(v);
  const fmtVEje = esConteo
    ? Object.assign((v) => fmtV(v), { eje: (v) => (ind.tasa ? v : v >= 1e6 ? (v / 1e6).toFixed(1) + " M" : v >= 1000 ? Math.round(v / 1000) + (lang === "es" ? " mil" : "k") : v) })
    : Object.assign((v) => fmtPct(v), { eje: (v, ultimo) => Math.round(v * 100) + (ultimo ? "%" : "") });

  const tot = total(ind, filtros);
  const totPais = total(ind, {});
  const pobTot = pob ? total(pob, filtros) : null;
  const vTot = valorGrupo(tot, pobTot);
  const vPais = valorGrupo(totPais, pob ? total(pob, {}) : null);

  // ubicación / filtros como texto
  const partes = [];
  if (st.mun) partes.push(etiquetaValor("mun", st.mun)); else if (st.dep) partes.push(etiquetaValor("dep", st.dep));
  if (st.area) partes.push(etiquetaValor("area", st.area));
  if (st.sexo) partes.push(etiquetaValor("sexo", st.sexo));
  if (st.edad != null) partes.push(etiquetaDim("edad", ind) + " " + etiquetaValor("edad", st.edad));
  const lugar = partes.length ? partes.join(" · ") : t().pais;

  // cifra principal
  let comparacion = "";
  if (hayFiltro && vTot != null && vPais != null && !esConteo) {
    const d = vTot - vPais;
    const cls = d > 0.0005 ? "sube" : d < -0.0005 ? "baja" : "";
    const fl = d > 0.0005 ? "▲" : d < -0.0005 ? "▼" : "";
    comparacion = `<div class="comp"><span class="cifra-md ${cls}">${fl} ${fmtPP(d)}</span><span class="meta">${t().vs_pais} (${fmtPct(vPais)})</span></div>`;
  }
  let secundaria = "";
  if (ind.tasa && !esConteo) {
    const tasa = pobTot && pobTot.n ? (tot.n / pobTot.n) * 1000 : null;
    secundaria = `<div class="comp sec"><span class="cifra-md">${fmtN(tot.n)}</span><span class="meta">${t()[ind.unidad]}</span></div>
      <div class="comp sec"><span class="cifra-md">${fmtTasa(tasa)}</span><span class="meta">${t().emigrantes} ${t().por_mil}</span></div>`;
  }
  const queTxt = esConteo
    ? (ind.tasa ? `${t()[ind.unidad]} ${t().por_mil} · ${fmtN(tot.n)} ${t()[ind.unidad]}` : t()[ind.unidad])
    : `${h(minus(catLbl))} · ${h(minus(ind.universo[lang]))}`;

  // grupos del cruce
  let grupos = [];
  if (st.x) {
    const ag = agregar(ind, filtros, st.x);
    const agP = pob ? agregar(pob, filtros, st.x) : null;
    grupos = [...ag.entries()].map(([k, g]) => ({ k, g, label: String(etiquetaValor(st.x, k)), value: valorGrupo(g, agP?.get(k)) }));
    if (st.x === "dep" || st.x === "mun") grupos = grupos.filter((g) => g.k !== 15 && g.k !== 1501);
    if (ORDEN_NATURAL.has(st.x)) grupos.sort((a, b) => (a.k < b.k ? -1 : 1));
    else grupos.sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  }
  // conclusión
  let conclusion = meta.titulo[lang];
  const validos = grupos.filter((g) => g.value != null);
  if (validos.length === 2) {
    const [a, b] = validos;
    const d = esConteo ? null : a.value - b.value;
    conclusion = esConteo ? `${a.label}: ${fmtV(a.value)}; ${b.label}: ${fmtV(b.value)}`
      : t().dos(a.label, fmtPct(a.value), b.label, fmtPct(b.value), fmtPP(Math.abs(d)).replace("+", ""));
  } else if (validos.length > 2) {
    const ord = [...validos].sort((a, b) => b.value - a.value);
    const mx = ord[0], mn = ord[ord.length - 1];
    const s = t().mayor(mx.label, fmtV(mx.value)) + "; " + t().menor(mn.label, fmtV(mn.value));
    conclusion = s.charAt(0).toUpperCase() + s.slice(1);
  } else if (!esConteo && vTot != null) {
    conclusion = lang === "es"
      ? `${fmtPct(vTot)} de ${minus(ind.universo[lang])}: ${minus(catLbl)}`
      : `${fmtPct(vTot)} of ${minus(ind.universo[lang])}: ${minus(catLbl)}`;
  }
  const subtitulo = esConteo
    ? `${ind.universo[lang]}. ${lugar}, 2024`
    : `${lang === "es" ? "Porcentaje" : "Share"}: ${minus(catLbl)}. ${ind.universo[lang]}. ${lugar}, 2024`;

  // --- controles
  const opt = (v, l, sel) => `<option value="${v}"${sel ? " selected" : ""}>${h(l)}</option>`;
  const temasOpts = CAT.temas.map((tm) => opt(tm.id, tm[lang], tm.id === ind.tema)).join("");
  const indsOpts = CAT.indicadores.filter((i) => i.tema === ind.tema).map((i) => opt(i.id, i.titulo[lang], i.id === id)).join("");
  const catOpts = ind.cats.map((c, i) => opt(i, c[lang], i === st.c)).join("");
  const cruces = [["", t().ninguno], ["sexo", etiquetaDim("sexo", ind)], ["edad", etiquetaDim("edad", ind)], ["area", t().area], ["grado", t().grado], ["dep", t().departamento], ["mun", t().municipio]];
  const segBtns = cruces.map(([k, l]) => {
    const dis = k && !disponible(ind, k);
    return `<button type="button" data-x="${k}" aria-pressed="${st.x === k}"${dis ? " disabled title=\"" + h(t().no_disp) + "\"" : ""}>${h(l)}</button>`;
  }).join("");
  const depOpts = opt("", t().todos, !st.dep) + CAT.departamentos.map((d) => opt(d.cod, d.nombre, d.cod === st.dep)).join("");
  const munOpts = opt("", t().todos, !st.mun) + (st.dep ? CAT.municipios.filter((m) => m.depto === st.dep).map((m) => opt(m.cod, m[lang], m.cod === st.mun)).join("") : "");
  const areaOpts = opt("", t().todas, !st.area) + opt("urbana", t().urbana, st.area === "urbana") + opt("rural", t().rural, st.area === "rural");
  const sexoOpts = opt("", t().todos, !st.sexo) + CAT.sexos.map((s) => opt(s.cod, s[lang], s.cod === st.sexo)).join("");
  const edadOpts = opt("", t().todas, st.edad == null) + CAT.edades.map((e) => opt(e.cod, e[lang], e.cod === st.edad)).join("");
  const dis = (d) => (disponible(ind, d) ? "" : " disabled");

  const pieTxt = `${t().fuente}: ${CAT.fuente[lang]}. ${t().universo}: ${minus(ind.universo[lang])}.` +
    (ind.n_excluidos ? " " + t().excluidos(fmtN(ind.n_excluidos)) : "") + (esConteo ? "" : " " + t().n_bajo) + ` · ${ACTUALIZADO[lang]}`;

  const mostrarMapa = disponible(ind, "dep");
  const composicion = st.x && !esConteo && ind.cats.length > 2;

  app.innerHTML = `
  <div class="explorador">
    <aside class="controles" aria-label="${t().filtros}">
      <div class="control"><label class="etiqueta" for="c-tema">${t().tema}</label><select id="c-tema">${temasOpts}</select></div>
      <div class="control"><label class="etiqueta" for="c-ind">${t().indicador}</label><select id="c-ind">${indsOpts}</select></div>
      ${esConteo ? "" : `<div class="control"><label class="etiqueta" for="c-cat">${t().mostrar}</label><select id="c-cat">${catOpts}</select></div>`}
      <div class="control"><span class="etiqueta lbl">${t().cruzar}</span><div class="seg" id="c-x">${segBtns}</div></div>
      <div class="etiqueta" style="margin:20px 0 8px;color:var(--ink)">${t().filtros}</div>
      <div class="control"><label class="etiqueta" for="f-dep">${t().departamento}</label><select id="f-dep">${depOpts}</select></div>
      <div class="control"><label class="etiqueta" for="f-mun">${t().municipio}</label><select id="f-mun"${st.dep ? "" : " disabled"}>${munOpts}</select></div>
      <div class="control"><label class="etiqueta" for="f-area">${t().area}</label><select id="f-area"${dis("area")}>${areaOpts}</select></div>
      <div class="control"><label class="etiqueta" for="f-sexo">${etiquetaDim("sexo", ind)}</label><select id="f-sexo"${dis("sexo")}>${sexoOpts}</select></div>
      <div class="control"><label class="etiqueta" for="f-edad">${etiquetaDim("edad", ind)}</label><select id="f-edad"${dis("edad")}>${edadOpts}</select></div>
      ${!disponible(ind, "sexo") || !disponible(ind, "edad") ? `<p class="nota-ctrl">${t().no_disp}: ${[!disponible(ind, "sexo") && etiquetaDim("sexo", ind), !disponible(ind, "edad") && etiquetaDim("edad", ind)].filter(Boolean).join(", ")}</p>` : ""}
    </aside>
    <div>
      <header class="cabeza-ind">
        <div class="etiqueta">${h(temaLbl)} · ${h(lugar)}</div>
        <h1 class="titular-1">${h(meta.titulo[lang])}</h1>
      </header>
      <div class="resumen">
        <div><div class="cifra-hero">${esConteo ? (ind.tasa ? fmtTasa(vTot) : fmtN(vTot)) : fmtPct(vTot)}</div></div>
        <div class="que">${queTxt}</div>
        ${comparacion}${secundaria}
      </div>

      <section class="grafico modulo">
        <div class="etiqueta">${st.x ? h(etiquetaDim(st.x, ind)) : t().composicion}</div>
        <h2 class="grafico-titulo">${h(st.x ? conclusion : (esConteo ? meta.titulo[lang] : conclusion))}</h2>
        <p class="grafico-subtitulo">${h(st.x ? subtitulo : (esConteo ? subtitulo : t().composicion_sub + ". " + ind.universo[lang] + ". " + lugar + ", 2024"))}</p>
        <div id="g-main" style="margin-top:16px"></div>
        <div class="pie meta">${h(pieTxt)}</div>
      </section>

      ${composicion ? `<section class="grafico modulo">
        <div class="etiqueta">${t().composicion}</div>
        <h2 class="grafico-titulo">${h(meta.titulo[lang])} · ${h(etiquetaDim(st.x, ind))}</h2>
        <p class="grafico-subtitulo">${h(t().composicion_sub)}. ${h(ind.universo[lang])}. ${h(lugar)}, 2024</p>
        <div id="g-ley" class="leyenda"></div>
        <div id="g-comp" style="margin-top:12px"></div>
        <div class="pie meta">${h(pieTxt)}</div></section>` : ""}

      ${mostrarMapa ? `<section class="grafico modulo">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <div class="etiqueta">${nivel === "mun" ? t().mapa_titulo_mun : t().mapa_titulo}</div>
          <div class="seg" id="c-nivel" role="group" aria-label="${t().nivel_mapa}">
            <button type="button" data-n="dep" aria-pressed="${nivel === "dep"}">${t().departamento}</button>
            <button type="button" data-n="mun" aria-pressed="${nivel === "mun"}">${t().municipio}</button>
          </div>
        </div>
        <h2 class="grafico-titulo" id="mapa-tit" style="margin-top:8px"></h2>
        <p class="grafico-subtitulo">${h(esConteo ? (ind.tasa ? t().mapa_sub_tasa : t().mapa_sub_conteo) : t().mapa_sub(minus(catLbl)))}</p>
        <div class="${st.x === nivel ? "" : "mapa-y-barras"}" style="margin-top:16px">
          <div id="g-mapa"></div>${st.x === nivel ? "" : `<div id="g-deps"></div>`}
        </div>
        <div class="pie meta">${h(pieTxt)} · ${lang === "es" ? "Límites: geoBoundaries (dominio público), agrupados en los 44 municipios de 2024" : "Boundaries: geoBoundaries (public domain), grouped into the 44 municipalities of 2024"}</div>
      </section>` : ""}

      <section class="grafico modulo">
        <div class="etiqueta">${t().tabla}</div>
        <div class="tabla-wrap" id="g-tabla"></div>
        <div class="acciones">
          <button class="btn" id="b-vista">${t().descargar_vista}</button>
          <button class="btn" id="b-cubo">${t().descargar_cubo}</button>
          <button class="btn" id="b-link">${t().copiar_enlace}</button>
        </div>
      </section>
    </div>
  </div>`;

  // --- gráfico principal
  const elMain = document.getElementById("g-main");
  if (st.x) {
    barras(elMain, grupos.map((g) => ({
      label: g.label, value: g.value,
      title: [fmtV(g.value), `${fmtN(g.g.n)} ${t()[ind.unidad]}`],
    })), { fmt: fmtVEje, referencia: vTot, refLabel: `${lugar === t().pais ? t().pais : t().total} ${fmtV(vTot)}`, desc: conclusion });
  } else if (!esConteo) {
    const shares = ind.cats.map((c, i) => ({ i, label: c[lang], value: tot.n >= MIN_N ? tot.c[i] / tot.n : null, n: tot.c[i] }));
    if (!ind.orden_natural) shares.sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
    barras(elMain, shares.map((s) => ({ label: s.label, value: s.value, color: s.i === st.c ? "--azul" : "--seq-3", title: [fmtPct(s.value), `${fmtN(s.n)} ${t()[ind.unidad]}`] })),
      { fmt: fmtVEje, desc: conclusion });
  }

  // --- composición apilada
  if (composicion) {
    let orden = ind.cats.map((_, i) => i);
    const colores = [];
    let etiquetas;
    let mapear;
    if (ind.cats.length <= 6) {
      orden.forEach((i, j) => (colores[j] = SERIES[j]));
      etiquetas = orden.map((i) => ind.cats[i][lang]);
      mapear = (g) => orden.map((i) => g.c[i] / g.n);
    } else {
      const top = [...orden].sort((a, b) => totPais.c[b] - totPais.c[a]).slice(0, 5);
      if (ind.orden_natural) top.sort((a, b) => a - b);
      top.forEach((i, j) => (colores[j] = SERIES[j]));
      colores.push("--ink-faint");
      etiquetas = top.map((i) => ind.cats[i][lang]).concat([lang === "es" ? "Otros" : "Other"]);
      mapear = (g) => { const v = top.map((i) => g.c[i] / g.n); v.push(1 - v.reduce((a, b) => a + b, 0)); return v; };
    }
    document.getElementById("g-ley").innerHTML = etiquetas.map((e, j) => `<span><i style="background:var(${colores[j]})"></i>${h(e)}</span>`).join("");
    apiladas(document.getElementById("g-comp"), grupos.filter((g) => g.g.n >= MIN_N).map((g) => ({ label: g.label, shares: mapear(g.g), n: g.g.n })), etiquetas, colores,
      { fmt: (v) => fmtPct(v), desc: meta.titulo[lang] });
  }

  // --- mapa por departamento o municipio (todos los filtros menos el territorial)
  if (mostrarMapa) {
    const fSinTerr = { ...filtros, dep: null, mun: null };
    const agT = agregar(ind, fSinTerr, nivel);
    const agTP = pob ? agregar(pob, fSinTerr, nivel) : null;
    const nd = nomDep(), nm = nomMun();
    const nombres = nivel === "mun" ? nm : nd;
    let unidades = nivel === "mun" ? CAT.municipios.filter((m) => m.depto !== 15).map((m) => m.cod) : CAT.departamentos.map((d) => d.cod);
    let geo = geoTodo;
    if (nivel === "mun" && st.dep) {
      unidades = unidades.filter((c) => Math.floor(c / 100) === st.dep);
      geo = { type: "FeatureCollection", features: geoTodo.features.filter((f) => f.properties.depto === st.dep) };
    }
    const vals = new Map();
    for (const c of unidades) vals.set(c, valorGrupo(agT.get(c), agTP?.get(c)));
    const orden = [...vals.entries()].filter(([, v]) => v != null).sort((a, b) => b[1] - a[1]);
    if (orden.length) {
      const [mx, mn] = [orden[0], orden[orden.length - 1]];
      document.getElementById("mapa-tit").textContent = lang === "es"
        ? `${nombres.get(mx[0])} está arriba con ${fmtV(mx[1])}; ${nombres.get(mn[0])}, abajo con ${fmtV(mn[1])}`
        : `${nombres.get(mx[0])} is highest at ${fmtV(mx[1])}; ${nombres.get(mn[0])} is lowest at ${fmtV(mn[1])}`;
    }
    const sel = nivel === "mun" ? st.mun : st.dep;
    const clic = (cod) => {
      const nuevo = nivel === "mun"
        ? { ...st, dep: Math.floor(cod / 100), mun: st.mun === cod ? null : cod }
        : { ...st, dep: st.dep === cod ? null : cod, mun: null };
      escribirHash("/explorar", nuevo); ruta();
    };
    mapa(document.getElementById("g-mapa"), geo, vals, {
      fmt: fmtV, sel, onClick: clic, nombres, clave: nivel === "mun" ? "mun" : "depto",
      abr: nivel === "mun" ? (st.dep ? new Map(unidades.map((c) => [c, nm.get(c).replace(nd.get(st.dep) + " ", "")])) : null)
        : new Map(CAT.departamentos.map((d) => [d.cod, d.abr])),
      desc: document.getElementById("mapa-tit").textContent,
    });
    if (st.x !== nivel) {
      barras(document.getElementById("g-deps"), orden.map(([k, v]) => ({ label: nombres.get(k), value: v, color: k === sel ? "--dorado" : "--azul" })),
        { fmt: fmtVEje, alto: 24, referencia: vPais != null && !hayFiltro ? vPais : null, refLabel: `${t().pais} ${fmtV(vPais)}` });
    }
    document.querySelectorAll("#c-nivel button").forEach((bt) => (bt.onclick = () => { escribirHash("/explorar", { ...st, nivel: bt.dataset.n === "mun" ? "mun" : null }); ruta(); }));
  }

  // --- tabla
  const filasT = st.x ? grupos.map((g) => ({ label: g.label, g: g.g, value: g.value })) : [];
  filasT.push({ label: st.x ? t().total : lugar, g: tot, value: vTot, total: true });
  const thead = `<tr><th>${st.x ? h(etiquetaDim(st.x, ind)) : ""}</th>${esConteo ? "" : ind.cats.map((c, i) => `<th>${h(c[lang])}</th>`).join("")}${ind.tasa && esConteo ? `<th>${t().por_mil}</th>` : ""}<th>${t().casos}</th></tr>`;
  const tbody = filasT.map((f) => {
    const ok = f.g.n >= MIN_N || esConteo;
    const celdas = esConteo ? "" : ind.cats.map((c, i) => `<td class="${i === st.c ? "dest" : ""}">${ok ? fmtPct(f.g.c[i] / f.g.n) : "—"}</td>`).join("");
    const tasa = ind.tasa && esConteo ? `<td>${fmtTasa(f.value)}</td>` : "";
    return `<tr class="${f.total ? "total" : ""}"><td>${h(f.label)}</td>${celdas}${tasa}<td class="n">${fmtN(f.g.n)}</td></tr>`;
  }).join("");
  document.getElementById("g-tabla").innerHTML = `<table class="datos"><thead>${thead}</thead><tbody>${tbody}</tbody></table>`;

  // --- descargas
  document.getElementById("b-vista").onclick = () => {
    const head = [st.x ? etiquetaDim(st.x, ind) : (lang === "es" ? "Grupo" : "Group")].concat(esConteo ? [] : ind.cats.map((c) => c[lang] + " (%)")).concat([t().casos]);
    const filas = filasT.map((f) => [f.label].concat(esConteo ? [] : ind.cats.map((_, i) => (f.g.n >= MIN_N ? ((100 * f.g.c[i]) / f.g.n).toFixed(1) : ""))).concat([f.g.n]));
    const nota = [[`# ${meta.titulo[lang]} — ${lugar}`], [`# ${t().fuente}: ${CAT.fuente[lang]}`]];
    descargar(`esbn_${id}_${lang}.csv`, aCSV(nota.concat([head], filas)));
  };
  document.getElementById("b-cubo").onclick = () => descargar(`esbn_${id}_completo_${lang}.csv`, cuboCSV(ind, CAT, lang));
  document.getElementById("b-link").onclick = async (ev) => {
    try { await navigator.clipboard.writeText(location.href); ev.target.textContent = t().copiado; } catch (e) { /* sin portapapeles */ }
  };

  // --- eventos de controles
  const ir = (cambios) => { escribirHash("/explorar", { ...st, ...cambios }); ruta(); };
  document.getElementById("c-tema").onchange = (e) => {
    const primero = CAT.indicadores.find((i) => i.tema === e.target.value);
    ir({ i: primero.id, c: null, x: null });
  };
  document.getElementById("c-ind").onchange = (e) => ir({ i: e.target.value, c: null, x: st.x });
  const cc = document.getElementById("c-cat"); if (cc) cc.onchange = (e) => ir({ c: e.target.value });
  document.querySelectorAll("#c-x button").forEach((b) => (b.onclick = () => ir({ x: b.dataset.x })));
  document.getElementById("f-dep").onchange = (e) => ir({ dep: e.target.value || null, mun: null });
  document.getElementById("f-mun").onchange = (e) => ir({ mun: e.target.value || null });
  document.getElementById("f-area").onchange = (e) => ir({ area: e.target.value || null });
  document.getElementById("f-sexo").onchange = (e) => ir({ sexo: e.target.value || null });
  document.getElementById("f-edad").onchange = (e) => ir({ edad: e.target.value === "" ? null : e.target.value });
}

// ---------------------------------------------------------------- arranque
(async function () {
  aplicarTema();
  try {
    CAT = await cargarCatalogo();
  } catch (e) {
    app.innerHTML = `<p class="aviso">${T[lang].error}</p>`;
    return;
  }
  aplicarIdioma();
  aplicarTema();
  let timer;
  window.addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(ruta, 250); });
  ruta();
})();
