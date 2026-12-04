# El Salvador by Numbers

Datos de El Salvador contados con cifras. Un sitio de periodismo de datos al estilo de FiveThirtyEight: cifras grandes, tablas densas y la fuente siempre a la vista.

*Data about El Salvador, told with numbers. A FiveThirtyEight-style data journalism site, in Spanish and English.*

## Qué hay en esta primera versión

Un **explorador del Censo de Población y Vivienda 2024** (BCR / ONEC) con 60 indicadores en 10 temas: población, educación, trabajo, tecnología, identidad y discapacidad, migración y remesas, hogares, equipamiento del hogar, vivienda y servicios, y mortalidad.

Cada indicador se puede:

- **cruzar** por sexo, grupo de edad, área urbana/rural, grado de urbanización, departamento o municipio (los 44 de 2024);
- **filtrar** por cualquiera de esas mismas dimensiones;
- ver en un **mapa por departamento**, en una **tabla** y **descargar en CSV**.

## Estructura

```
docs/                 el sitio (se publica con GitHub Pages)
  index.html
  css/                tokens del manual de marca y estilos
  js/                 aplicación (sin paso de compilación)
  data/               tablas agregadas que genera el pipeline
    catalogo.json     temas, indicadores y catálogos geográficos
    indicadores/      un archivo por indicador
    piramide.json     población por edad quinquenal y sexo
    geo/              límites departamentales
  vendor/             D3 v7 (licencia ISC)
pipeline/             scripts en Python que producen docs/data
```

## Regenerar los datos

Los microdatos del censo **no** se guardan en este repositorio (pesan más de 2 GB). Para regenerar las tablas:

1. Descarga las bases en CSV del censo desde el BCR / ONEC y ponlas en una carpeta.
2. Instala las dependencias: `pip install -r requirements.txt`
3. Ejecuta:

```bash
python pipeline/construir.py --bases "ruta/a/la/carpeta/del/censo" --salida docs/data
```

Para agregar o cambiar un indicador, edita `pipeline/indicadores.py` y vuelve a ejecutar el script.

## Ver el sitio en tu computadora

```bash
cd docs
python -m http.server 8000
```

y abre http://localhost:8000

## Publicar con GitHub Pages

En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / carpeta `/docs` → Save**. El sitio queda en `https://saliporuncafe.github.io/elsalvadorbynumbers/`.

## Licencias

- **Código:** MIT (ver `LICENSE`).
- **Tablas agregadas** (`docs/data/indicadores`, `catalogo.json`, `piramide.json`): CC BY 4.0. Cita "El Salvador by Numbers, con datos del BCR/ONEC".
- **Datos de origen:** BCR / ONEC, Censo de Población y Vivienda 2024.
- **Límites departamentales:** geoBoundaries, a partir de OpenStreetMap (CC BY-SA 2.0).
- **D3:** licencia ISC (`docs/vendor/D3-LICENSE`).

Proyecto personal de Diego Bado.
