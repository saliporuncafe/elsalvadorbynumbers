# El Salvador by Numbers

Datos de El Salvador contados con cifras: cifras grandes, tablas que se leen de un vistazo y la fuente siempre a la vista.

*Data about El Salvador, told with numbers.*

**Sitio / Site: https://elsalvadorbynumbers.lat**

## Qué hay en esta primera versión

Un **explorador del Censo de Población y Vivienda 2024** (BCR / ONEC) con 60 indicadores en 10 temas: población, educación, trabajo, tecnología, identidad y discapacidad, migración y remesas, hogares, equipamiento del hogar, vivienda y servicios, y mortalidad.

También incluye **proyecciones de población** 1950–2100 (BCR y Naciones Unidas), con bandas de incertidumbre, pirámide por año y grandes grupos de edad.

Cada indicador se puede:

- **cruzar** por sexo, grupo de edad, área urbana/rural, grado de urbanización, departamento o municipio (los 44 de 2024);
- **filtrar** por cualquiera de esas mismas dimensiones;
- ver en un **mapa por departamento o municipio**, en una **tabla** y **descargar en CSV**.

## Estructura

```
docs/                 el sitio
  index.html
  css/                tokens del manual de marca y estilos
  js/                 aplicación (sin paso de compilación)
  data/               tablas agregadas que genera el pipeline
    catalogo.json     temas, indicadores y catálogos geográficos
    indicadores/      un archivo por indicador
    piramide.json     población por edad quinquenal y sexo
    proyecciones.json proyecciones del BCR y de la ONU
    geo/              límites de departamentos y municipios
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

Las proyecciones se regeneran con:

```bash
python pipeline/proyecciones.py --carpeta "ruta/a/las/proyecciones" --salida docs/data
```

## Licencias

- **Código:** MIT (ver `LICENSE`).
- **Tablas agregadas** (`docs/data/indicadores`, `catalogo.json`, `piramide.json`): CC BY 4.0. Cita "El Salvador by Numbers, con datos del BCR/ONEC".
- **Datos de origen:** BCR / ONEC, Censo de Población y Vivienda 2024.
- **Proyecciones:** BCR, Estimaciones y proyecciones de población 2025 (1950–2050); Naciones Unidas, World Population Prospects 2024 (CC BY 3.0 IGO).
- **Límites:** geoBoundaries (dominio público), agrupados en los 44 municipios de 2024.
- **D3:** licencia ISC (`docs/vendor/D3-LICENSE`).

Proyecto personal de Diego Bado.
