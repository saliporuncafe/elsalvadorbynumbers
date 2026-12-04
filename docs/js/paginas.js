// Páginas de texto: metodología y acerca de
const REPO = "https://github.com/saliporuncafe/elsalvadorbynumbers";

export function paginaMetodologia(lang, CAT) {
  const n = CAT.indicadores.length;
  if (lang === "en") {
    return `<article class="cuerpo">
      <div class="etiqueta">Methodology</div>
      <h1 class="titular-1" style="margin:8px 0 24px">How these numbers are made</h1>
      <p>Every figure on this site is calculated from the microdata of the <b>2024 Population and Housing Census</b> (VII Population Census and VI Housing Census), published by the Central Reserve Bank of El Salvador (BCR) through the National Office of Statistics and Census (ONEC). The census counted <b>6,029,976 people</b>, 1,920,668 households and 2,270,026 dwellings.</p>
      <h2 class="titular-2" style="margin:40px 0 12px">From microdata to tables</h2>
      <p>The five official databases (population, households, dwellings, international emigration and mortality) are processed with a public Python script (<a href="${REPO}/tree/main/pipeline">pipeline/</a>). The script groups the answers into ${n} indicators and counts how many people, households or dwellings fall in each combination of municipality, degree of urbanization, sex and age group. Only these aggregated tables are published; the microdata are not stored in the repository.</p>
      <h2 class="titular-2" style="margin:40px 0 12px">Definitions</h2>
      <ul>
        <li><b>Percentages</b> are calculated over valid answers. "Don't know" and blank answers are excluded, and each chart says how many cases that leaves out.</li>
        <li><b>Urban and rural areas</b> follow the census's degree-of-urbanization classification: cities and towns or semi-dense areas are urban; rural areas are rural.</li>
        <li><b>Municipalities</b> are the 44 created by the 2024 Municipal Restructuring Law. A group of 107,055 people living in group quarters has no geographic location in the database; they are included in national totals but not in department or municipality figures.</li>
        <li>In <b>household and dwelling</b> indicators, sex and age refer to the household head (for dwellings, the head of the first household).</li>
        <li>In <b>emigration</b> indicators, sex and age refer to the person who emigrated, as reported by the household they left; the territory is the location of that household. Rates per 1,000 residents use the census population of the same territory.</li>
        <li>In the mortality database, 108 of 63,267 records have a department that does not match their municipality; the municipality is used.</li>
        <li><b>Small groups:</b> when a group has fewer than 30 cases its percentage is not shown, because a single answer would move it too much.</li>
      </ul>
      <h2 class="titular-2" style="margin:40px 0 12px">Limitations</h2>
      <p>The census is a full count, so there is no sampling error, but there are answer and coverage errors that this site cannot measure. Questions about emigration and deaths are answered by the remaining household members: households that emigrated entirely are not counted.</p>
      <div class="recuadro" style="margin-top:40px">
        <h3 class="grafico-titulo">Sources and licenses</h3>
        <p class="cuerpo-sm">Data: BCR / ONEC, 2024 Population and Housing Census. Department boundaries: geoBoundaries (OpenStreetMap, CC BY-SA 2.0). Site code: MIT license. Aggregated tables: CC BY 4.0 — reuse them freely, citing "El Salvador by Numbers, with data from BCR/ONEC".</p>
      </div>
    </article>`;
  }
  return `<article class="cuerpo">
    <div class="etiqueta">Metodología</div>
    <h1 class="titular-1" style="margin:8px 0 24px">Cómo se hacen estas cifras</h1>
    <p>Cada cifra de este sitio se calcula a partir de los microdatos del <b>Censo de Población y Vivienda 2024</b> (VII Censo de Población y VI de Vivienda), publicados por el Banco Central de Reserva de El Salvador (BCR) por medio de la Oficina Nacional de Estadística y Censos (ONEC). El censo contó <b>6,029,976 personas</b>, 1,920,668 hogares y 2,270,026 viviendas.</p>
    <h2 class="titular-2" style="margin:40px 0 12px">De los microdatos a las tablas</h2>
    <p>Las cinco bases oficiales (población, hogares, viviendas, emigración internacional y mortalidad) se procesan con un script público en Python (<a href="${REPO}/tree/main/pipeline">pipeline/</a>). El script agrupa las respuestas en ${n} indicadores y cuenta cuántas personas, hogares o viviendas hay en cada combinación de municipio, grado de urbanización, sexo y grupo de edad. Solo se publican esas tablas agregadas; los microdatos no se guardan en el repositorio.</p>
    <h2 class="titular-2" style="margin:40px 0 12px">Definiciones</h2>
    <ul>
      <li>Los <b>porcentajes</b> se calculan sobre las respuestas válidas. Se excluyen las respuestas "no sabe" y las vacías, y cada gráfico dice cuántos casos quedan fuera.</li>
      <li>El <b>área urbana y rural</b> sigue la clasificación de grado de urbanización del censo: ciudades y localidades o zonas semidensas son urbanas; las zonas rurales son rurales.</li>
      <li>Los <b>municipios</b> son los 44 creados por la Ley Especial para la Reestructuración Municipal de 2024. Un grupo de 107,055 personas en viviendas colectivas no tiene ubicación geográfica en la base; se incluye en los totales nacionales, pero no en las cifras por departamento o municipio.</li>
      <li>En los indicadores de <b>hogares y viviendas</b>, el sexo y la edad son los de la jefatura del hogar (en viviendas, la del primer hogar).</li>
      <li>En los indicadores de <b>emigración</b>, el sexo y la edad son los de la persona que emigró, según el hogar del que salió; el territorio es el de ese hogar. Las tasas por cada 1,000 habitantes usan la población censada del mismo territorio.</li>
      <li>En la base de mortalidad, 108 de 63,267 registros tienen un departamento que no coincide con su municipio; se usa el municipio.</li>
      <li><b>Grupos pequeños:</b> cuando un grupo tiene menos de 30 casos, su porcentaje no se muestra, porque una sola respuesta lo movería demasiado.</li>
    </ul>
    <h2 class="titular-2" style="margin:40px 0 12px">Limitaciones</h2>
    <p>El censo es un conteo completo, así que no tiene error de muestreo, pero sí errores de respuesta y de cobertura que este sitio no puede medir. Las preguntas de emigración y de mortalidad las responden los miembros que quedan en el hogar: los hogares que emigraron completos no se cuentan.</p>
    <div class="recuadro" style="margin-top:40px">
      <h3 class="grafico-titulo">Fuentes y licencias</h3>
      <p class="cuerpo-sm">Datos: BCR / ONEC, Censo de Población y Vivienda 2024. Límites departamentales: geoBoundaries (OpenStreetMap, CC BY-SA 2.0). Código del sitio: licencia MIT. Tablas agregadas: CC BY 4.0; puedes reutilizarlas libremente citando "El Salvador by Numbers, con datos del BCR/ONEC".</p>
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
      <p>A hobby project by <b>Diego Bado</b>, built for fun and open to everyone. Code and data on <a href="${REPO}">GitHub</a>.</p>
      ${boton("Explore the census")}
    </article>`;
  }
  return `<article class="cuerpo">
    <div class="etiqueta">Acerca de</div>
    <h1 class="titular-1" style="margin:8px 0 24px">El Salvador, en cifras que sí se entienden</h1>
    <p>Seis millones de personas. Casi dos millones de hogares. Un país entero que cabe en una tabla, si sabes dónde buscar.</p>
    <p><b>El Salvador by Numbers</b> toma los datos oficiales y los convierte en cifras claras, gráficos que se entienden de un vistazo y tablas que puedes descargar. Sin tecnicismos y sin PDF de 300 páginas.</p>
    <p>Un proyecto por gusto de <b>Diego Bado</b>, abierto para todos. El código y los datos están en <a href="${REPO}">GitHub</a>.</p>
    ${boton("Explorar el censo")}
  </article>`;
}
