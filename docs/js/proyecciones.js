// Página de proyecciones de población (BCR 1950-2050 y Naciones Unidas WPP 2024)
import { fmtN } from "./i18n.js";
import { getJSON, aCSV, descargar } from "./datos.js";
import { lineas, piramideComp } from "./graficos.js";

const HOY = 2026;
const MENOS = "−";

const L = {
  es: {
    etq: "Proyecciones de población · BCR y Naciones Unidas",
    titular: (a) => `La población de El Salvador tocaría techo en ${a}`,
    hero_txt: (n) => `es el año en que la población llegaría a su máximo, con ${n} personas, según las proyecciones del BCR`,
    hoy: "Hoy", hoy_txt: "habitantes estimados en 2026", en2050: "en 2050",
    vs_pico: "vs. el máximo",
    g1_etq: "Población total", g1_tit: (a, b) => `El BCR proyecta un máximo en ${a} y un descenso lento hasta ${b}; la ONU, un pico más alto y más tardío`,
    g1_sub: "Población total por año. Línea sólida: estimación; punteada: proyección. Banda: intervalos de 80% y 95% de la ONU",
    horizonte: "Horizonte", bcr: "BCR", onu: "ONU (mediana)", banda80: "ONU, intervalo 80%", banda95: "ONU, intervalo 95%",
    censo: "Censo 2024",
    nota_g1: "El BCR ajustó la población de 2024 con estadísticas vitales, por eso su cifra (6,147,648) difiere del conteo del censo (6,029,976). Las proyecciones de la ONU (2024) no incorporan el censo 2024.",
    g2_etq: "Pirámide de población", g2_tit: (a) => `Así se ve la población de El Salvador en ${a}`,
    g2_sub: "Porcentaje de la población por grupo de edad y sexo. Contorno: 2024",
    anio: "Año", hombres: "Hombres", mujeres: "Mujeres", contorno: "Contorno: 2024",
    total: "Población total", mediana: "Edad mediana", p014: "Menores de 15", p65: "65 años o más", razon: "Hombres por cada 100 mujeres",
    proyectado: "proyectado", estimado: "estimado",
    g3_etq: "Grandes grupos de edad", g3_tit: (a) => `En ${a} habrá más personas de 65 años o más que menores de 15`,
    g3_tit_no: "Las personas de 65 años o más ganan peso frente a los menores de 15",
    g3_sub: "Porcentaje de la población total por grupo de edad, 1950–2050",
    g014: "0–14 años", g1564: "15–64 años", g65: "65 años o más",
    g4_etq: "Indicadores demográficos · Naciones Unidas",
    tgf_t: (v) => `Hoy cada mujer tiene ${v} hijos en promedio, por debajo del nivel de reemplazo (2.1)`, tgf_l: "Hijos por mujer",
    e0_t: (a, b) => `La esperanza de vida al nacer pasó de ${a} años en 1950 a ${b} en 2024`, e0_l: "Esperanza de vida (años)",
    em_t: (v) => `En 2050, la mitad de la población tendrá más de ${v} años`, em_l: "Edad mediana (años)",
    mig_t: "Cada año salen del país más personas de las que llegan", mig_l: "Migración neta (personas por año)",
    reemplazo: "Reemplazo 2.1",
    fuente: "Fuente", descargar: "Descargar datos (CSV)",
  },
  en: {
    etq: "Population projections · BCR and United Nations",
    titular: (a) => `El Salvador's population would peak in ${a}`,
    hero_txt: (n) => `is the year the population would reach its maximum, ${n} people, according to BCR projections`,
    hoy: "Today", hoy_txt: "estimated residents in 2026", en2050: "in 2050",
    vs_pico: "vs. the peak",
    g1_etq: "Total population", g1_tit: (a, b) => `The BCR projects a peak in ${a} and a slow decline through ${b}; the UN, a higher and later peak`,
    g1_sub: "Total population by year. Solid line: estimate; dotted: projection. Band: UN 80% and 95% intervals",
    horizonte: "Horizon", bcr: "BCR", onu: "UN (median)", banda80: "UN, 80% interval", banda95: "UN, 95% interval",
    censo: "2024 census",
    nota_g1: "The BCR adjusted the 2024 population with vital statistics, so its figure (6,147,648) differs from the census count (6,029,976). The UN projections (2024) do not include the 2024 census.",
    g2_etq: "Population pyramid", g2_tit: (a) => `El Salvador's population in ${a}`,
    g2_sub: "Share of the population by age group and sex. Outline: 2024",
    anio: "Year", hombres: "Men", mujeres: "Women", contorno: "Outline: 2024",
    total: "Total population", mediana: "Median age", p014: "Under 15", p65: "65 and over", razon: "Men per 100 women",
    proyectado: "projected", estimado: "estimated",
    g3_etq: "Broad age groups", g3_tit: (a) => `By ${a} there will be more people aged 65+ than under 15`,
    g3_tit_no: "People aged 65+ gain weight against those under 15",
    g3_sub: "Share of the total population by age group, 1950–2050",
    g014: "Ages 0–14", g1564: "Ages 15–64", g65: "65 and over",
    g4_etq: "Demographic indicators · United Nations",
    tgf_t: (v) => `Women now have ${v} children on average, below replacement (2.1)`, tgf_l: "Children per woman",
    e0_t: (a, b) => `Life expectancy at birth rose from ${a} years in 1950 to ${b} in 2024`, e0_l: "Life expectancy (years)",
    em_t: (v) => `By 2050, half the population will be older than ${v}`, em_l: "Median age (years)",
    mig_t: "Every year more people leave the country than arrive", mig_l: "Net migration (people per year)",
    reemplazo: "Replacement 2.1",
    fuente: "Source", descargar: "Download data (CSV)",
  },
};

const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const mill = (v) => (v / 1e6).toFixed(2) + " M";
const pct1 = (v) => (v * 100).toFixed(1) + "%";

function edadMediana(hs, ms) {
  const tot = hs.map((v, i) => v + ms[i]);
  const mitad = tot.reduce((a, b) => a + b, 0) / 2;
  let acc = 0;
  for (let i = 0; i < tot.length; i++) {
    if (acc + tot[i] >= mitad) return i + (mitad - acc) / tot[i];
    acc += tot[i];
  }
  return null;
}
const suma = (arr, lo, hi) => arr.slice(lo, hi + 1).reduce((a, b) => a + b, 0);

export async function paginaProyecciones(app, lang, p, escribirHash) {
  const t = L[lang];
  const D = await getJSON("data/proyecciones.json");
  const b = D.bcr, ppp = D.onu_ppp, ind = D.onu_ind;
  const horiz = p.h === "2100" ? 2100 : 2050;
  let anioPir = Math.min(2050, Math.max(1950, Number(p.a) || 2050));
  const iMax = b.total.indexOf(Math.max(...b.total));
  const pico = b.anios[iMax], vPico = b.total[iMax];
  const vHoy = b.total[b.anios.indexOf(HOY)];
  const v2050 = b.total[b.total.length - 1];
  const dif2050 = (v2050 - vPico) / vPico;
  const fuentes = `${t.fuente}: ${D.fuentes.bcr[lang]}; ${D.fuentes.onu[lang]}.`;

  // grandes grupos y cruce
  const shares = b.anios.map((a, i) => {
    const tot = b.total[i];
    return { a, p014: (suma(b.h[i], 0, 14) + suma(b.m[i], 0, 14)) / tot, p1564: (suma(b.h[i], 15, 64) + suma(b.m[i], 15, 64)) / tot, p65: (suma(b.h[i], 65, 100) + suma(b.m[i], 65, 100)) / tot };
  });
  const cruce = shares.find((s) => s.a >= 2000 && s.p65 >= s.p014);

  const ii = (a) => ind.anios.indexOf(a);
  const tgfHoy = ind.tgf[ii(2024)], e01950 = ind.e0[ii(1950)], e02024 = ind.e0[ii(2024)], em2050 = ind.edad_mediana[ii(2050)];

  document.title = `${lang === "es" ? "Proyecciones" : "Projections"} · El Salvador by Numbers`;
  app.innerHTML = `
  <article>
    <div class="etiqueta">${t.etq}</div>
    <h1 class="titular-1" style="margin:8px 0 0">${t.titular(pico)}</h1>
    <div class="resumen">
      <div><div class="cifra-hero"><span class="subrayado">${pico}</span></div></div>
      <div class="que">${t.hero_txt(fmtN(vPico))}</div>
      <div class="comp sec"><span class="cifra-md">${fmtN(vHoy)}</span><span class="meta">${t.hoy_txt}</span></div>
      <div class="comp sec"><span class="cifra-md">${mill(v2050)}</span><span class="meta">${t.en2050} · <span class="baja">▼ ${MENOS}${Math.abs(dif2050 * 100).toFixed(1)}%</span> ${t.vs_pico}</span></div>
    </div>

    <section class="grafico modulo">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <div class="etiqueta">${t.g1_etq}</div>
        <div class="seg" id="c-horiz" role="group" aria-label="${t.horizonte}">
          <button type="button" data-h="2050" aria-pressed="${horiz === 2050}">1950–2050</button>
          <button type="button" data-h="2100" aria-pressed="${horiz === 2100}">1950–2100</button>
        </div>
      </div>
      <h2 class="grafico-titulo" style="margin-top:8px">${h(t.g1_tit(pico, 2050))}</h2>
      <p class="grafico-subtitulo">${h(t.g1_sub)}</p>
      <div class="leyenda">
        <span><i style="background:var(--azul)"></i>${t.bcr}</span>
        <span><i style="background:var(--teja)"></i>${t.onu}</span>
        <span><i style="background:var(--teja-soft);outline:1px solid var(--teja)"></i>${t.banda80} / 95%</span>
        <span><i style="background:var(--dorado);border-radius:50%"></i>${t.censo}</span>
      </div>
      <div id="g-total" style="margin-top:12px"></div>
      <div class="pie meta">${h(fuentes)} ${h(t.nota_g1)}</div>
    </section>

    <section class="grafico modulo">
      <div class="etiqueta">${t.g2_etq}</div>
      <h2 class="grafico-titulo" id="pir-tit"></h2>
      <p class="grafico-subtitulo">${h(t.g2_sub)}</p>
      <div class="control" style="max-width:680px;margin-top:16px">
        <label class="etiqueta" for="c-anio">${t.anio}: <b id="anio-val" style="color:var(--ink)"></b></label>
        <input id="c-anio" type="range" min="1950" max="2050" step="1" value="${anioPir}" style="width:100%;accent-color:var(--azul)">
        <div class="seg" style="margin-top:8px">${[1950, 1980, 2000, 2024, HOY, 2040, 2050].map((a) => `<button type="button" data-a="${a}">${a}</button>`).join("")}</div>
      </div>
      <div class="dos-col" style="margin-top:16px;align-items:start">
        <div id="g-pir"></div>
        <div id="pir-stats" class="kpis" style="grid-template-columns:repeat(2,minmax(0,1fr))"></div>
      </div>
      <div class="pie meta">${t.fuente}: ${h(D.fuentes.bcr[lang])}. ${lang === "es" ? "Estimaciones hasta 2024; proyecciones desde 2025." : "Estimates through 2024; projections from 2025."}</div>
    </section>

    <section class="grafico modulo">
      <div class="etiqueta">${t.g3_etq}</div>
      <h2 class="grafico-titulo">${h(cruce ? t.g3_tit(cruce.a) : t.g3_tit_no)}</h2>
      <p class="grafico-subtitulo">${h(t.g3_sub)}</p>
      <div id="g-grupos" style="margin-top:12px"></div>
      <div class="pie meta">${t.fuente}: ${h(D.fuentes.bcr[lang])}.</div>
    </section>

    <section class="grafico modulo">
      <div class="etiqueta">${t.g4_etq}</div>
      <div class="dos-col" style="margin-top:8px">
        <div><h2 class="grafico-titulo">${h(t.tgf_t(tgfHoy.toFixed(1)))}</h2><p class="grafico-subtitulo">${t.tgf_l}, 1950–2100</p><div id="g-tgf" style="margin-top:8px"></div></div>
        <div><h2 class="grafico-titulo">${h(t.e0_t(Math.round(e01950), Math.round(e02024)))}</h2><p class="grafico-subtitulo">${t.e0_l}, 1950–2100</p><div id="g-e0" style="margin-top:8px"></div></div>
        <div><h2 class="grafico-titulo">${h(t.em_t(Math.round(em2050)))}</h2><p class="grafico-subtitulo">${t.em_l}, 1950–2100</p><div id="g-em" style="margin-top:8px"></div></div>
        <div><h2 class="grafico-titulo">${h(t.mig_t)}</h2><p class="grafico-subtitulo">${t.mig_l}, 1950–2100</p><div id="g-mig" style="margin-top:8px"></div></div>
      </div>
      <div class="pie meta">${t.fuente}: ${h(D.fuentes.onu[lang])} (${lang === "es" ? "estimaciones hasta 2023, variante media desde 2024" : "estimates through 2023, medium variant from 2024"}).</div>
      <div class="acciones"><button class="btn" id="b-csv">${t.descargar}</button></div>
    </section>
  </article>`;

  // ---- gráfico 1: población total con bandas
  const xMax = horiz;
  const bcrEst = b.anios.map((a, i) => [a, b.total[i]]).filter((q) => q[0] <= b.ultimo_estimado);
  const bcrProy = b.anios.map((a, i) => [a, b.total[i]]).filter((q) => q[0] >= b.ultimo_estimado);
  const onuEst = ind.anios.map((a, i) => [a, ind.poblacion[i]]).filter((q) => q[0] <= ind.ultimo_estimado);
  const onuProy = ind.anios.map((a, i) => [a, ind.poblacion[i]]).filter((q) => q[0] >= ind.ultimo_estimado && q[0] <= xMax);
  const banda = (k) => ppp.anios.map((a, i) => [a, ppp[k][i]]).filter((q) => q[0] <= xMax);
  const fin = (arr) => arr[arr.length - 1][1];
  const fmtM = (v) => (v >= 1e6 ? (v / 1e6).toFixed(2) + " M" : fmtN(v));
  const dibujarTotal = () => lineas(document.getElementById("g-total"), {
    xDom: [1950, xMax],
    yDom: horiz === 2050 ? [0, 9e6] : [0, 19e6],
    fmtY: (v) => fmtN(v),
    fmtEjeY: (v, ultimo) => (v / 1e6).toFixed(0) + (ultimo ? " M" : ""),
    bandas: [
      { lo: banda("l95"), hi: banda("u95"), color: "--teja-soft", opacidad: 0.6, label: t.banda95 },
      { lo: banda("l80"), hi: banda("u80"), color: "--teja", opacidad: 0.22, label: t.banda80 },
    ],
    series: [
      { id: "onuE", label: t.onu, color: "--teja", ancho: 1.5, puntos: onuEst },
      { id: "onuP", label: t.onu, color: "--teja", ancho: 1.5, dash: "4 4", puntos: onuProy, etiquetaFinal: [t.onu, fmtM(fin(onuProy))] },
      { id: "bcrE", label: t.bcr, color: "--azul", puntos: bcrEst },
      { id: "bcrP", label: t.bcr, color: "--azul", dash: "6 5", puntos: bcrProy, etiquetaFinal: [t.bcr, fmtM(fin(bcrProy))] },
    ],
    marcas: [
      { x: 2024, y: D.censo_2024, color: "--dorado", label: `${t.censo}: ${fmtN(D.censo_2024)}`, dx: -10, dy: 22, anchor: "end" },
      { x: pico, y: vPico, color: "--azul", label: `${pico}: ${fmtM(vPico)}`, dx: 0, dy: -14, anchor: "middle" },
    ],
    verticales: [{ x: HOY, label: `${t.hoy} ${HOY}` }],
    desc: t.g1_tit(pico, 2050),
  });
  dibujarTotal();

  // ---- gráfico 2: pirámide interactiva
  const grupos = (arrH, arrM, tot) => {
    const out = [];
    for (let lo = 0; lo <= 95; lo += 5) {
      const hi = lo === 95 ? 100 : lo + 4;
      out.push({ label: lo === 95 ? "95+" : `${lo}–${lo + 4}`, h: suma(arrH, lo, hi) / tot, m: suma(arrM, lo, hi) / tot });
    }
    return out;
  };
  const i24 = b.anios.indexOf(2024);
  const ref = grupos(b.h[i24], b.m[i24], b.total[i24]);
  let maxPir = 0;
  b.anios.forEach((a, i) => grupos(b.h[i], b.m[i], b.total[i]).forEach((g) => { maxPir = Math.max(maxPir, g.h, g.m); }));
  const fmtP = (v) => (v * 100).toFixed(v < 0.1 ? 1 : 0) + "%";
  const dibujarPir = () => {
    const i = b.anios.indexOf(anioPir);
    const tot = b.total[i];
    piramideComp(document.getElementById("g-pir"), grupos(b.h[i], b.m[i], tot), anioPir === 2024 ? null : ref,
      { hLabel: t.hombres, mLabel: t.mujeres, refLabel: t.contorno, fmt: fmtP, max: Math.ceil(maxPir * 100) / 100, desc: t.g2_tit(anioPir) });
    const estado = anioPir <= b.ultimo_estimado ? t.estimado : t.proyectado;
    document.getElementById("anio-val").textContent = anioPir;
    document.getElementById("pir-tit").textContent = t.g2_tit(anioPir);
    const s = shares[i];
    const em = edadMediana(b.h[i], b.m[i]);
    const razon = (b.hombres[i] / b.mujeres[i]) * 100;
    const kpi = (v, l) => `<div class="kpi"><div class="cifra-lg">${v}</div><div class="kpi-txt">${l}</div></div>`;
    document.getElementById("pir-stats").innerHTML =
      kpi(mill(tot), `${t.total} (${estado})`) + kpi(em.toFixed(1), t.mediana) + kpi(pct1(s.p014), t.p014) + kpi(pct1(s.p65), t.p65) + kpi(razon.toFixed(1), t.razon);
  };
  dibujarPir();
  const slider = document.getElementById("c-anio");
  const fijarAnio = (a) => {
    anioPir = a; slider.value = a; dibujarPir();
    escribirHash("/proyecciones", { h: horiz === 2100 ? "2100" : null, a: anioPir === 2050 ? null : anioPir });
  };
  slider.oninput = (e) => fijarAnio(Number(e.target.value));
  document.querySelectorAll("[data-a]").forEach((bt) => (bt.onclick = () => fijarAnio(Number(bt.dataset.a))));

  // ---- gráfico 3: grandes grupos
  lineas(document.getElementById("g-grupos"), {
    xDom: [1950, 2050], yDom: [0, 0.8],
    fmtY: (v) => pct1(v), fmtEjeY: (v, ultimo) => Math.round(v * 100) + (ultimo ? "%" : ""),
    series: [
      { label: t.g014, color: "--azul", puntos: shares.map((s) => [s.a, s.p014]), etiquetaFinal: [t.g014, pct1(shares.at(-1).p014)] },
      { label: t.g1564, color: "--anil", puntos: shares.map((s) => [s.a, s.p1564]), etiquetaFinal: [t.g1564, pct1(shares.at(-1).p1564)] },
      { label: t.g65, color: "--teja", puntos: shares.map((s) => [s.a, s.p65]), etiquetaFinal: [t.g65, pct1(shares.at(-1).p65)] },
    ],
    marcas: cruce ? [{ x: cruce.a, y: cruce.p65, color: "--dorado", label: String(cruce.a), dx: 0, dy: -12, anchor: "middle" }] : [],
    verticales: [{ x: HOY, label: `${t.hoy} ${HOY}` }],
    alto: 320, desc: cruce ? t.g3_tit(cruce.a) : t.g3_tit_no,
  });

  // ---- gráfico 4: indicadores ONU
  const serieOnu = (clave, color, label, fmtY, extra = {}) => {
    const est = ind.anios.map((a, i) => [a, ind[clave][i]]).filter((q) => q[0] <= ind.ultimo_estimado);
    const pro = ind.anios.map((a, i) => [a, ind[clave][i]]).filter((q) => q[0] >= ind.ultimo_estimado);
    return [
      { label, color, ancho: 2.5, puntos: est },
      { label, color, ancho: 2.5, dash: "5 4", puntos: pro, etiquetaFinal: [fmtY(pro.at(-1)[1]), "2100"] },
      ...(extra.series || []),
    ];
  };
  const mini = (id, clave, fmtY, extra = {}) => lineas(document.getElementById(id), {
    xDom: [1950, 2100], yDom: extra.yDom, fmtY, fmtEjeY: extra.fmtEjeY || fmtY, alto: 220,
    series: serieOnu(clave, "--azul", extra.label, fmtY, extra),
    verticales: [{ x: HOY, label: "" }],
  });
  const dec1 = (v) => v.toFixed(1);
  const ent = (v) => Math.round(v);
  mini("g-tgf", "tgf", dec1, {
    label: t.tgf_l, yDom: [0, 7],
    series: [{ label: t.reemplazo, color: "--ink-faint", ancho: 1, dash: "2 3", puntos: [[1950, 2.1], [2100, 2.1]] }],
  });
  mini("g-e0", "e0", ent, { label: t.e0_l, yDom: [40, 90] });
  mini("g-em", "edad_mediana", ent, { label: t.em_l, yDom: [0, 60] });
  mini("g-mig", "migracion_neta", (v) => fmtN(v), {
    label: t.mig_l, fmtEjeY: (v) => (Math.abs(v) >= 1000 ? (v / 1000).toFixed(0) + (lang === "es" ? " mil" : "k") : v).toString().replace("-", MENOS),
  });

  // ---- controles y descarga
  document.querySelectorAll("#c-horiz button").forEach((bt) => (bt.onclick = () => {
    escribirHash("/proyecciones", { h: bt.dataset.h === "2100" ? "2100" : null, a: anioPir === 2050 ? null : anioPir });
    paginaProyecciones(app, lang, { h: bt.dataset.h, a: anioPir }, escribirHash);
  }));
  document.getElementById("b-csv").onclick = () => {
    const anios = [...new Set([...b.anios, ...ind.anios])].sort((x, y) => x - y);
    const head = lang === "es"
      ? ["anio", "bcr_total", "bcr_hombres", "bcr_mujeres", "onu_poblacion", "onu_p2.5", "onu_p10", "onu_p90", "onu_p97.5", "onu_hijos_por_mujer", "onu_esperanza_vida", "onu_edad_mediana", "onu_migracion_neta"]
      : ["year", "bcr_total", "bcr_men", "bcr_women", "un_population", "un_p2.5", "un_p10", "un_p90", "un_p97.5", "un_tfr", "un_life_expectancy", "un_median_age", "un_net_migration"];
    const filas = anios.map((a) => {
      const i = b.anios.indexOf(a), j = ind.anios.indexOf(a), k = ppp.anios.indexOf(a);
      const v = (arr, idx) => (idx >= 0 ? arr[idx] : "");
      return [a, v(b.total, i), v(b.hombres, i), v(b.mujeres, i), v(ind.poblacion, j), v(ppp.l95, k), v(ppp.l80, k), v(ppp.u80, k), v(ppp.u95, k), v(ind.tgf, j), v(ind.e0, j), v(ind.edad_mediana, j), v(ind.migracion_neta, j)];
    });
    descargar(`esbn_proyecciones_${lang}.csv`, aCSV([[`# ${fuentes}`], head, ...filas]));
  };
}
