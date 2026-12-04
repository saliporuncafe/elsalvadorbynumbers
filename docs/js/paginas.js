// Páginas de texto: metodología y acerca de
const REPO = "https://github.com/saliporuncafe/elsalvadorbynumbers";

export function paginaMetodologia(lang, CAT) {
  if (lang === "en") {
    return `<article class="cuerpo">
      <div class="etiqueta">Methodology</div>
      <h1 class="titular-1" style="margin:8px 0 24px">How these numbers are made</h1>
      <p>All figures come from the <b>2024 Population and Housing Census</b> published by the BCR and ONEC: 6,029,976 people, 1,920,668 households and 2,270,026 dwellings.</p>
      <p>They are calculated with a public Python script (<a href="${REPO}/tree/main/pipeline">pipeline/</a>). Only aggregated tables are published.</p>
      <h2 class="titular-2" style="margin:40px 0 12px">Good to know</h2>
      <ul>
        <li>Percentages exclude "don't know" and blank answers.</li>
        <li>Groups with fewer than 30 cases are not shown.</li>
        <li>For households and dwellings, sex and age are those of the household head.</li>
        <li>Municipalities are the 44 created in 2024.</li>
      </ul>
      <div class="recuadro" style="margin-top:40px">
        <h3 class="grafico-titulo">Sources and licenses</h3>
        <p class="cuerpo-sm">Data: BCR / ONEC, 2024 Population and Housing Census. Projections: BCR, Population estimates and projections 2025 (1950–2050) and United Nations, World Population Prospects 2024. Boundaries: geoBoundaries (public domain). Code: MIT. Aggregated tables: CC BY 4.0.</p>
      </div>
    </article>`;
  }
  return `<article class="cuerpo">
    <div class="etiqueta">Metodología</div>
    <h1 class="titular-1" style="margin:8px 0 24px">Cómo se hacen estas cifras</h1>
    <p>Todas las cifras salen del <b>Censo de Población y Vivienda 2024</b> publicado por el BCR y la ONEC: 6,029,976 personas, 1,920,668 hogares y 2,270,026 viviendas.</p>
    <p>Se calculan con un script público en Python (<a href="${REPO}/tree/main/pipeline">pipeline/</a>). Solo se publican tablas agregadas.</p>
    <h2 class="titular-2" style="margin:40px 0 12px">Para tener en cuenta</h2>
    <ul>
      <li>Los porcentajes excluyen las respuestas "no sabe" y las vacías.</li>
      <li>Los grupos con menos de 30 casos no se muestran.</li>
      <li>En hogares y viviendas, el sexo y la edad son los de la jefatura del hogar.</li>
      <li>Los municipios son los 44 creados en 2024.</li>
    </ul>
    <div class="recuadro" style="margin-top:40px">
      <h3 class="grafico-titulo">Fuentes y licencias</h3>
      <p class="cuerpo-sm">Datos: BCR / ONEC, Censo de Población y Vivienda 2024. Proyecciones: BCR, Estimaciones y proyecciones de población 2025 (1950–2050) y Naciones Unidas, World Population Prospects 2024. Límites: geoBoundaries (dominio público). Código: MIT. Tablas agregadas: CC BY 4.0.</p>
    </div>
  </article>`;
}

export function paginaAcerca(lang) {
  const boton = (txt) => `<a class="btn" href="#/explorar" style="display:inline-block;text-decoration:none;margin-top:8px">${txt} →</a>`;
  if (lang === "en") {
    return `<article class="cuerpo">
      <div class="etiqueta">About</div>
      <h1 class="titular-1" style="margin:8px 0 24px">El Salvador, in numbers you can actually read</h1>
      <p>Six million people. Nearly two million households. One country that fits in a spreadsheet, if you know where to look.</p>
      <p><b>El Salvador by Numbers</b> takes the official data and turns it into clear figures, charts you get at a glance and tables you can download. No jargon, no 300-page PDFs.</p>
      <p>A project by <b>Diego Bado</b>, open data for everyone. The code and data are on <a href="${REPO}">GitHub</a>.</p>
      ${boton("Explore the census")}
    </article>`;
  }
  return `<article class="cuerpo">
    <div class="etiqueta">Acerca de</div>
    <h1 class="titular-1" style="margin:8px 0 24px">El Salvador, en cifras que sí se entienden</h1>
    <p>Seis millones de personas. Casi dos millones de hogares. Un país entero que cabe en una tabla, si sabes dónde buscar.</p>
    <p><b>El Salvador by Numbers</b> toma los datos oficiales y los convierte en cifras claras, gráficos que se entienden de un vistazo y tablas que puedes descargar. Sin tecnicismos y sin PDF de 300 páginas.</p>
    <p>Un proyecto de <b>Diego Bado</b>, datos abiertos para todos. El código y los datos están en <a href="${REPO}">GitHub</a>.</p>
    ${boton("Explorar el censo")}
  </article>`;
}
