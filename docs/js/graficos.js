// Gráficos con D3 siguiendo la anatomía del manual: cuadrícula horizontal, barras rectas,
// valor al final de cada barra, ejes en mono, sin bordes ni sombras.
const d3 = window.d3; // cargado desde vendor/d3.min.js (D3 v7.9.2, licencia ISC)

export const SERIES = ["--azul", "--teja", "--anil", "--torogoz", "--laurel", "--maquilishuat"];
export const SEQ = ["--seq-1", "--seq-2", "--seq-3", "--seq-4", "--seq-5", "--seq-6"];
export const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

// ---------- tooltip ----------
let tip;
function tooltip() {
  if (!tip) { tip = document.createElement("div"); tip.className = "tooltip"; tip.setAttribute("role", "status"); document.body.appendChild(tip); }
  return tip;
}
export function mostrarTip(ev, titulo, lineas) {
  const t = tooltip();
  t.innerHTML = `<div class="t">${titulo}</div>` + lineas.map((l) => `<div class="v">${l}</div>`).join("");
  t.style.display = "block";
  const x = Math.min(ev.clientX + 14, window.innerWidth - t.offsetWidth - 8);
  const y = Math.min(ev.clientY + 14, window.innerHeight - t.offsetHeight - 8);
  t.style.left = x + "px"; t.style.top = y + "px";
}
export const ocultarTip = () => { if (tip) tip.style.display = "none"; };

function ancho(el) { return Math.max(320, el.clientWidth || 700); }

/**
 * Barras horizontales ordenadas.
 * items: [{label, value, n?, title?}]  (value null = suprimido)
 */
export function barras(el, items, { fmt, referencia, refLabel, color = "--azul", maxV, alto = 30, desc } = {}) {
  el.innerHTML = "";
  const W = ancho(el);
  const lblW = Math.min(230, Math.max(90, d3.max(items, (d) => d.label.length) * 7.6));
  const valW = 70;
  const M = { t: referencia != null ? 22 : 6, r: valW, b: 26, l: lblW + 10 };
  const H = M.t + items.length * alto + M.b;
  const vmax = (maxV ?? d3.max(items, (d) => d.value ?? 0) * 1.05) || 1;
  const x = d3.scaleLinear().domain([0, vmax]).nice().range([M.l, W - M.r]);
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", desc || "");
  const ticks = x.ticks(4);
  svg.append("g").attr("class", "grid").selectAll("line").data(ticks).join("line")
    .attr("x1", (d) => x(d)).attr("x2", (d) => x(d)).attr("y1", M.t - 4).attr("y2", H - M.b);
  svg.append("g").selectAll("text").data(ticks).join("text").attr("class", "eje")
    .attr("x", (d) => x(d)).attr("y", H - 8).attr("text-anchor", "middle")
    .text((d, i) => fmt.eje ? fmt.eje(d, i === ticks.length - 1) : fmt(d));
  const g = svg.append("g").selectAll("g").data(items).join("g").attr("transform", (d, i) => `translate(0,${M.t + i * alto})`);
  g.append("text").attr("class", "lbl-barra").attr("x", M.l - 10).attr("y", alto / 2 + 5).attr("text-anchor", "end").text((d) => d.label);
  g.append("rect").attr("x", x(0)).attr("y", 5).attr("height", alto - 10)
    .attr("width", (d) => (d.value == null ? 0 : Math.max(0, x(d.value) - x(0))))
    .attr("fill", (d) => css(d.color || color))
    .on("mousemove", (ev, d) => mostrarTip(ev, d.label, d.title || [d.value == null ? "—" : fmt(d.value)]))
    .on("mouseleave", ocultarTip);
  g.append("text").attr("class", "val-barra").attr("x", (d) => (d.value == null ? x(0) : x(d.value)) + 6).attr("y", alto / 2 + 5)
    .text((d) => (d.value == null ? "—" : fmt(d.value)));
  svg.append("line").attr("class", "base").attr("x1", x(0)).attr("x2", x(0)).attr("y1", M.t - 4).attr("y2", H - M.b);
  if (referencia != null) {
    const rx = x(referencia);
    svg.append("line").attr("x1", rx).attr("x2", rx).attr("y1", M.t - 6).attr("y2", H - M.b)
      .attr("stroke", css("--ink")).attr("stroke-width", 1.5).attr("stroke-dasharray", "3 3");
    svg.append("text").attr("class", "eje").attr("x", rx).attr("y", 12).attr("text-anchor", "middle")
      .style("fill", css("--ink")).text(refLabel);
  }
}

/**
 * Barras apiladas al 100%. grupos: [{label, shares:[...], n}], cats: [label], colores: [var]
 */
export function apiladas(el, grupos, cats, colores, { fmt, desc, alto = 30 } = {}) {
  el.innerHTML = "";
  const W = ancho(el);
  const lblW = Math.min(230, Math.max(90, d3.max(grupos, (d) => d.label.length) * 7.6));
  const M = { t: 6, r: 12, b: 26, l: lblW + 10 };
  const H = M.t + grupos.length * alto + M.b;
  const x = d3.scaleLinear().domain([0, 1]).range([M.l, W - M.r]);
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", desc || "");
  svg.append("g").selectAll("text").data([0, .25, .5, .75, 1]).join("text").attr("class", "eje")
    .attr("x", (d) => x(d)).attr("y", H - 8).attr("text-anchor", (d) => (d === 0 ? "start" : d === 1 ? "end" : "middle"))
    .text((d) => (d === 1 ? "100%" : Math.round(d * 100)));
  const g = svg.append("g").selectAll("g").data(grupos).join("g").attr("transform", (d, i) => `translate(0,${M.t + i * alto})`);
  g.append("text").attr("class", "lbl-barra").attr("x", M.l - 10).attr("y", alto / 2 + 5).attr("text-anchor", "end").text((d) => d.label);
  g.each(function (d) {
    let acc = 0;
    const sel = d3.select(this);
    d.shares.forEach((s, i) => {
      if (s == null) return;
      const x0 = x(acc), w = x(acc + s) - x0;
      sel.append("rect").attr("x", x0).attr("y", 5).attr("width", Math.max(0, w)).attr("height", alto - 10)
        .attr("fill", css(colores[i])).attr("stroke", css("--paper")).attr("stroke-width", 1)
        .on("mousemove", (ev) => mostrarTip(ev, d.label, [`${cats[i]}: ${fmt(s)}`]))
        .on("mouseleave", ocultarTip);
      if (w > 38) {
        sel.append("text").attr("x", x0 + 5).attr("y", alto / 2 + 4).attr("class", "eje")
          .style("fill", css("--paper"))
          .style("font-weight", 500).style("pointer-events", "none").text(Math.round(s * 100) + "%");
      }
      acc += s;
    });
  });
}

/**
 * Mapa de coropletas. geo: FeatureCollection; clave: propiedad que identifica cada polígono ("depto" o "mun");
 * valores: Map(clave -> number|null). abr: etiquetas opcionales sobre cada polígono.
 */
export function mapa(el, geo, valores, { fmt, sel, onClick, abr, nombres, desc, clave = "depto" } = {}) {
  el.innerHTML = "";
  const W = ancho(el), H = Math.round(W * 0.56);
  const proj = d3.geoMercator().fitExtent([[4, 4], [W - 4, H - 4]], geo);
  const path = d3.geoPath(proj);
  const id = (d) => d.properties[clave];
  const vals = [...valores.values()].filter((v) => v != null);
  const [lo, hi] = d3.extent(vals);
  const paso = (hi - lo) / 6 || 1;
  const bin = (v) => (v == null ? -1 : Math.min(5, Math.floor((v - lo) / paso)));
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", desc || "");
  svg.append("g").selectAll("path").data(geo.features).join("path")
    .attr("class", (d) => "depto" + (sel === id(d) ? " sel" : ""))
    .attr("d", path)
    .attr("fill", (d) => { const b = bin(valores.get(id(d))); return b < 0 ? css("--paper-stripe") : css(SEQ[b]); })
    .attr("tabindex", 0).attr("role", "button")
    .attr("aria-label", (d) => `${nombres.get(id(d))}: ${fmt(valores.get(id(d)))}`)
    .on("mousemove", (ev, d) => mostrarTip(ev, nombres.get(id(d)), [fmt(valores.get(id(d)))]))
    .on("mouseleave", ocultarTip)
    .on("click", (ev, d) => onClick && onClick(id(d)))
    .on("keydown", (ev, d) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onClick && onClick(id(d)); } });
  if (sel != null) svg.select("g").selectAll("path.sel").raise();
  if (abr) {
    svg.append("g").selectAll("text").data(geo.features).join("text").attr("class", "depto-lbl")
      .attr("transform", (d) => `translate(${path.centroid(d)})`).attr("text-anchor", "middle").attr("dy", 4)
      .style("fill", (d) => (bin(valores.get(id(d))) >= 3 ? "#FFFFFF" : "#15171C"))
      .text((d) => abr.get(id(d)) ?? "");
  }
  const ley = document.createElement("div");
  ley.innerHTML = `<div class="escala">${SEQ.map((s) => `<i style="background:var(${s})"></i>`).join("")}</div>
    <div class="escala-lbl meta"><span>${fmt(lo)}</span><span>${fmt(hi)}</span></div>`;
  el.appendChild(ley);
}

/** Pirámide de población. datos: [{label, h, m}] de menor a mayor edad */
export function piramide(el, datos, { hLabel, mLabel, fmt, desc } = {}) {
  el.innerHTML = "";
  const W = ancho(el);
  const alto = 15, M = { t: 24, r: 10, b: 26, l: 10 }, cW = 54;
  const H = M.t + datos.length * alto + M.b;
  const mid = W / 2;
  const max = d3.max(datos, (d) => Math.max(d.h, d.m));
  const x = d3.scaleLinear().domain([0, max]).nice().range([0, mid - cW / 2 - M.l]);
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", desc || "");
  const filas = [...datos].reverse();
  const g = svg.append("g").selectAll("g").data(filas).join("g").attr("transform", (d, i) => `translate(0,${M.t + i * alto})`);
  g.append("rect").attr("x", (d) => mid - cW / 2 - x(d.h)).attr("width", (d) => x(d.h)).attr("y", 1).attr("height", alto - 2).attr("fill", css("--azul"))
    .on("mousemove", (ev, d) => mostrarTip(ev, d.label, [`${hLabel}: ${fmt(d.h)}`])).on("mouseleave", ocultarTip);
  g.append("rect").attr("x", mid + cW / 2).attr("width", (d) => x(d.m)).attr("y", 1).attr("height", alto - 2).attr("fill", css("--teja"))
    .on("mousemove", (ev, d) => mostrarTip(ev, d.label, [`${mLabel}: ${fmt(d.m)}`])).on("mouseleave", ocultarTip);
  g.append("text").attr("class", "eje").attr("x", mid).attr("y", alto - 4).attr("text-anchor", "middle").text((d) => d.label);
  svg.append("text").attr("class", "cifra-md").attr("x", mid - cW / 2 - 4).attr("y", 14).attr("text-anchor", "end")
    .style("font-size", "14px").style("font-weight", 700).style("fill", css("--azul")).text(hLabel);
  svg.append("text").attr("x", mid + cW / 2 + 4).attr("y", 14)
    .style("font-size", "14px").style("font-weight", 700).style("fill", css("--teja-text")).text(mLabel);
  const ticks = x.ticks(3).filter((t) => t > 0);
  const ej = svg.append("g");
  ticks.forEach((t) => {
    ej.append("text").attr("class", "eje").attr("x", mid - cW / 2 - x(t)).attr("y", H - 8).attr("text-anchor", "middle").text(fmt.eje ? fmt.eje(t) : fmt(t));
    ej.append("text").attr("class", "eje").attr("x", mid + cW / 2 + x(t)).attr("y", H - 8).attr("text-anchor", "middle").text(fmt.eje ? fmt.eje(t) : fmt(t));
  });
}

/**
 * Gráfico de líneas con bandas (estilo pronóstico).
 * series: [{id, label, color, puntos: [[x, y]], dash?, ancho?, etiquetaFinal?}]
 * bandas: [{lo: [[x, y]], hi: [[x, y]], color, opacidad}]
 * marcas: [{x, y, color, label}] puntos destacados; verticales: [{x, label}]
 */
export function lineas(el, { series = [], bandas = [], marcas = [], verticales = [], xDom, yDom, fmtY, fmtEjeY, fmtX = (v) => v, desc, alto } = {}) {
  el.innerHTML = "";
  const W = ancho(el);
  const H = alto || Math.max(300, Math.round(W * 0.46));
  const M = { t: 16, r: 92, b: 28, l: 52 };
  const x = d3.scaleLinear().domain(xDom).range([M.l, W - M.r]);
  const todos = series.flatMap((s) => s.puntos.map((p) => p[1])).concat(bandas.flatMap((b) => b.hi.map((p) => p[1]).concat(b.lo.map((p) => p[1]))));
  const y = d3.scaleLinear().domain(yDom || d3.extent(todos)).nice().range([H - M.b, M.t]);
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", desc || "");
  const yt = y.ticks(5);
  svg.append("g").attr("class", "grid").selectAll("line").data(yt).join("line")
    .attr("x1", M.l).attr("x2", W - M.r).attr("y1", (d) => y(d)).attr("y2", (d) => y(d));
  svg.append("g").selectAll("text").data(yt).join("text").attr("class", "eje")
    .attr("x", M.l - 8).attr("y", (d) => y(d) + 4).attr("text-anchor", "end").text((d, i) => (fmtEjeY || fmtY)(d, i === yt.length - 1));
  const xt = x.ticks(Math.max(4, Math.round(W / 110))).filter(Number.isInteger);
  svg.append("g").selectAll("text").data(xt).join("text").attr("class", "eje")
    .attr("x", (d) => x(d)).attr("y", H - 8).attr("text-anchor", "middle").text(fmtX);
  svg.append("line").attr("class", "base").attr("x1", M.l).attr("x2", W - M.r).attr("y1", H - M.b).attr("y2", H - M.b);
  for (const v of verticales) {
    svg.append("line").attr("x1", x(v.x)).attr("x2", x(v.x)).attr("y1", M.t).attr("y2", H - M.b)
      .attr("stroke", css("--ink-faint")).attr("stroke-width", 1).attr("stroke-dasharray", "2 3");
    svg.append("text").attr("class", "eje").attr("x", x(v.x) + 4).attr("y", M.t + 10).text(v.label);
  }
  for (const b of bandas) {
    const hiMap = new Map(b.hi.map((p) => [p[0], p[1]]));
    const area = d3.area().x((p) => x(p[0])).y0((p) => y(p[1])).y1((p) => y(hiMap.get(p[0])));
    svg.append("path").datum(b.lo).attr("d", area).attr("fill", css(b.color)).attr("opacity", b.opacidad ?? 0.25);
  }
  const linea = d3.line().defined((p) => p[1] != null).x((p) => x(p[0])).y((p) => y(p[1]));
  for (const s of series) {
    svg.append("path").datum(s.puntos).attr("d", linea).attr("fill", "none")
      .attr("stroke", css(s.color)).attr("stroke-width", s.ancho ?? 3).attr("stroke-dasharray", s.dash || null)
      .attr("stroke-linejoin", "round").attr("stroke-linecap", "round");
  }
  // etiquetas finales (evita choques simples)
  const finales = series.filter((s) => s.etiquetaFinal).map((s) => {
    const p = [...s.puntos].reverse().find((q) => q[1] != null);
    return { s, p, yy: y(p[1]) };
  }).sort((a, b) => a.yy - b.yy);
  for (let i = 1; i < finales.length; i++) if (finales[i].yy - finales[i - 1].yy < 30) finales[i].yy = finales[i - 1].yy + 30;
  for (const f of finales) {
    svg.append("text").attr("x", x(f.p[0]) + 8).attr("y", f.yy - 2).style("font-size", "13px").style("font-weight", 700)
      .style("fill", css(f.s.color)).text(f.s.etiquetaFinal[0]);
    svg.append("text").attr("x", x(f.p[0]) + 8).attr("y", f.yy + 14).attr("class", "eje").style("fill", css(f.s.color)).text(f.s.etiquetaFinal[1]);
  }
  for (const m of marcas) {
    svg.append("circle").attr("cx", x(m.x)).attr("cy", y(m.y)).attr("r", 6).attr("fill", css(m.color || "--dorado"))
      .attr("stroke", css("--paper")).attr("stroke-width", 2);
    if (m.label) svg.append("text").attr("class", "eje").attr("x", x(m.x) + (m.dx ?? 10)).attr("y", y(m.y) + (m.dy ?? 18))
      .attr("text-anchor", m.anchor || "start").style("fill", css("--ink")).text(m.label);
  }
  // cursor con valores de todas las series en el año
  const foco = svg.append("line").attr("y1", M.t).attr("y2", H - M.b).attr("stroke", css("--ink")).attr("stroke-width", 1).style("display", "none");
  svg.append("rect").attr("x", M.l).attr("y", M.t).attr("width", W - M.l - M.r).attr("height", H - M.t - M.b).attr("fill", "transparent")
    .on("mousemove", (ev) => {
      const [mx] = d3.pointer(ev);
      const xv = Math.round(x.invert(mx));
      foco.style("display", null).attr("x1", x(xv)).attr("x2", x(xv));
      const lineasTip = series.map((s) => {
        const p = s.puntos.find((q) => q[0] === xv);
        return p && p[1] != null ? `<span style="color:var(${s.color})">■</span> ${s.label}: ${fmtY(p[1])}` : null;
      }).filter(Boolean);
      for (const b of bandas) {
        const lo = b.lo.find((q) => q[0] === xv), hi = b.hi.find((q) => q[0] === xv);
        if (lo && hi && b.label) lineasTip.push(`${b.label}: ${fmtY(lo[1])}–${fmtY(hi[1])}`);
      }
      if (lineasTip.length) mostrarTip(ev, fmtX(xv), lineasTip); else ocultarTip();
    })
    .on("mouseleave", () => { foco.style("display", "none"); ocultarTip(); });
}

/** Pirámide con contorno de comparación. datos/ref: [{label, h, m}] de menor a mayor edad (en %) */
export function piramideComp(el, datos, ref, { hLabel, mLabel, refLabel, fmt, max, desc } = {}) {
  el.innerHTML = "";
  const W = ancho(el);
  const alto = 14, M = { t: 26, b: 26, l: 8 }, cW = 50;
  const H = M.t + datos.length * alto + M.b;
  const mid = W / 2;
  const x = d3.scaleLinear().domain([0, max]).range([0, mid - cW / 2 - M.l]);
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", desc || "");
  const n = datos.length;
  const yy = (i) => M.t + (n - 1 - i) * alto;
  datos.forEach((d, i) => {
    const g = svg.append("g").attr("transform", `translate(0,${yy(i)})`);
    g.append("rect").attr("x", mid - cW / 2 - x(d.h)).attr("width", x(d.h)).attr("y", 1).attr("height", alto - 2).attr("fill", css("--azul"))
      .on("mousemove", (ev) => mostrarTip(ev, d.label, [`${hLabel}: ${fmt(d.h)}`])).on("mouseleave", ocultarTip);
    g.append("rect").attr("x", mid + cW / 2).attr("width", x(d.m)).attr("y", 1).attr("height", alto - 2).attr("fill", css("--teja"))
      .on("mousemove", (ev) => mostrarTip(ev, d.label, [`${mLabel}: ${fmt(d.m)}`])).on("mouseleave", ocultarTip);
    g.append("text").attr("class", "eje").attr("x", mid).attr("y", alto - 3).attr("text-anchor", "middle").text(d.label);
  });
  if (ref) {
    const pathH = [], pathM = [];
    ref.forEach((d, i) => {
      const y0 = yy(i), y1 = y0 + alto;
      pathH.push([mid - cW / 2 - x(d.h), y1], [mid - cW / 2 - x(d.h), y0]);
      pathM.push([mid + cW / 2 + x(d.m), y1], [mid + cW / 2 + x(d.m), y0]);
    });
    const l = d3.line();
    for (const p of [pathH, pathM]) svg.append("path").attr("d", l(p)).attr("fill", "none").attr("stroke", css("--ink")).attr("stroke-width", 1.5);
  }
  svg.append("text").attr("x", mid - cW / 2 - 4).attr("y", 14).attr("text-anchor", "end").style("font-size", "14px").style("font-weight", 700).style("fill", css("--azul")).text(hLabel);
  svg.append("text").attr("x", mid + cW / 2 + 4).attr("y", 14).style("font-size", "14px").style("font-weight", 700).style("fill", css("--teja-text")).text(mLabel);
  if (ref && refLabel) svg.append("text").attr("class", "eje").attr("x", W - 4).attr("y", 14).attr("text-anchor", "end").style("fill", css("--ink")).text(refLabel);
  const ticks = x.ticks(3).filter((t) => t > 0);
  ticks.forEach((t) => {
    svg.append("text").attr("class", "eje").attr("x", mid - cW / 2 - x(t)).attr("y", H - 8).attr("text-anchor", "middle").text(fmt(t));
    svg.append("text").attr("class", "eje").attr("x", mid + cW / 2 + x(t)).attr("y", H - 8).attr("text-anchor", "middle").text(fmt(t));
  });
}
