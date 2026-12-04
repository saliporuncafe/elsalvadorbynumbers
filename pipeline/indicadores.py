"""Definición de los indicadores del explorador del Censo 2024.

Cada indicador dice de qué base sale, a quién incluye (universo), cómo se agrupan
las respuestas en categorías y qué categoría se destaca en la cifra principal y el mapa.

Las categorías se escriben como (valores originales, etiqueta ES, etiqueta EN).
Los valores "no sabe" (9 / 99) y las respuestas vacías se excluyen del cálculo.
"""

SI_NO = [(["1"], "Sí", "Yes"), (["2"], "No", "No")]

# --------------------------------------------------------------------------------------
# Temas (orden en el menú)
# --------------------------------------------------------------------------------------
TEMAS = [
    ("poblacion", "Población", "Population"),
    ("educacion", "Educación", "Education"),
    ("trabajo", "Trabajo", "Work"),
    ("tecnologia", "Tecnología", "Technology"),
    ("identidad", "Identidad y discapacidad", "Identity and disability"),
    ("migracion", "Migración y remesas", "Migration and remittances"),
    ("hogares", "Hogares", "Households"),
    ("equipamiento", "Equipamiento del hogar", "Household assets"),
    ("vivienda", "Vivienda y servicios", "Housing and services"),
    ("mortalidad", "Mortalidad", "Mortality"),
]

# Universos de uso frecuente (SQL sobre la base de población; EDAD ya es entero)
U3 = "EDAD >= 3"
U10 = "EDAD >= 10"

IND = []


def ind(**k):
    k.setdefault("dims", ["m", "g", "s", "e"])
    k.setdefault("tipo", "pct")  # pct: composición en %; conteo: solo cuentas
    IND.append(k)


# ======================================================================================
# POBLACIÓN (unidad: personas)
# ======================================================================================
ind(id="pob_total", tema="poblacion", base="poblacion", unidad="personas", tipo="conteo",
    titulo=("Población censada", "Census population"),
    universo=("Toda la población censada", "Entire census population"),
    expr="'1'", cats=[(["1"], "Personas", "People")], destacada=0)

ind(id="pob_estado_familiar", tema="poblacion", base="poblacion", unidad="personas",
    titulo=("Estado familiar", "Marital status"),
    universo=("Personas de 15 años o más", "People aged 15 and over"),
    filtro="EDAD >= 15", expr="P03_ESTADO_FAMILIAR",
    cats=[(["1"], "Casado(a)", "Married"), (["2"], "Acompañado(a)", "Cohabiting"),
          (["4"], "Separado(a)", "Separated"), (["3"], "Divorciado(a)", "Divorced"),
          (["5"], "Viudo(a)", "Widowed"), (["6"], "Soltero(a)", "Single")],
    destacada=1)

ind(id="pob_fecundidad", tema="poblacion", base="poblacion", unidad="personas",
    titulo=("Mujeres que han tenido al menos un hijo o hija", "Women who have had at least one child"),
    universo=("Mujeres de 15 a 49 años", "Women aged 15 to 49"),
    filtro="SEXO = '2' AND EDAD BETWEEN 15 AND 49", expr="P23_FECUNDIDAD",
    cats=[(["1"], "Ha tenido hijos", "Has had children"), (["2"], "No ha tenido hijos", "Has not had children")],
    destacada=0, dims=["m", "g", "e"])

# ======================================================================================
# EDUCACIÓN
# ======================================================================================
ind(id="edu_alfabetismo", tema="educacion", base="poblacion", unidad="personas",
    titulo=("Analfabetismo", "Illiteracy"),
    universo=("Personas de 10 años o más", "People aged 10 and over"),
    filtro=U10, expr="P12_ANALFABETISMO",
    cats=[(["2"], "No sabe leer y escribir", "Cannot read and write"),
          (["1"], "Sabe leer y escribir", "Can read and write")],
    destacada=0)

ind(id="edu_asistencia", tema="educacion", base="poblacion", unidad="personas",
    titulo=("Asistencia a un centro educativo", "School attendance"),
    universo=("Personas de 5 a 24 años", "People aged 5 to 24"),
    filtro="EDAD BETWEEN 5 AND 24", expr="P09_EDUCACION_FORMAL",
    cats=[(["1"], "Asiste", "Attends"), (["2"], "No asiste", "Does not attend")],
    destacada=1)

ind(id="edu_nivel", tema="educacion", base="poblacion", unidad="personas",
    titulo=("Nivel educativo más alto aprobado", "Highest level of education completed"),
    universo=("Personas de 25 años o más", "People aged 25 and over"),
    filtro="EDAD >= 25", expr="P10_GRADO_APROBADO",
    cats=[(["1", "2", "3", "4"], "Ninguno o preescolar", "None or preschool"),
          (["5"], "Básica, 1.° a 6.° grado", "Primary, grades 1–6"),
          (["6"], "Básica, 7.° a 9.° grado", "Lower secondary, grades 7–9"),
          (["7"], "Bachillerato", "High school"),
          (["8", "9"], "Técnico", "Technical"),
          (["10"], "Universitario", "University"),
          (["11", "12"], "Posgrado", "Postgraduate")],
    destacada=5, orden_natural=True)

# ======================================================================================
# TRABAJO
# ======================================================================================
ind(id="tra_participacion", tema="trabajo", base="poblacion", unidad="personas",
    titulo=("Participación en la fuerza de trabajo", "Labor force participation"),
    universo=("Personas de 10 años o más", "People aged 10 and over"),
    filtro=U10, expr="PET",
    cats=[(["1"], "Económicamente activa", "Economically active"),
          (["2"], "Económicamente inactiva", "Economically inactive")],
    destacada=0)

ind(id="tra_desocupacion", tema="trabajo", base="poblacion", unidad="personas",
    titulo=("Desocupación", "Unemployment"),
    universo=("Población económicamente activa", "Economically active population"),
    filtro="PET = '1'", expr="PEA_OCUP",
    cats=[(["2"], "Desocupada", "Unemployed"), (["1"], "Ocupada", "Employed")],
    destacada=0)

ind(id="tra_categoria", tema="trabajo", base="poblacion", unidad="personas",
    titulo=("Posición en el trabajo", "Employment status"),
    universo=("Población ocupada", "Employed population"),
    filtro="PEA_OCUP = '1'", expr="P19_ACTIV_CAT_OCUP",
    cats=[(["2"], "Empleado sector privado", "Private-sector employee"),
          (["4"], "Cuenta propia", "Self-employed"),
          (["1"], "Empleado sector público", "Public-sector employee"),
          (["3"], "Empleador", "Employer"),
          (["5"], "Empleado doméstico", "Domestic worker"),
          (["8", "9"], "Trabajador sin sueldo", "Unpaid worker"),
          (["6", "7", "10"], "Otros", "Other")],
    destacada=1)

ind(id="tra_inactividad", tema="trabajo", base="poblacion", unidad="personas",
    titulo=("Razón de inactividad", "Reason for economic inactivity"),
    universo=("Población económicamente inactiva", "Economically inactive population"),
    filtro="PET = '2'", expr="P16_2_COND_NO_ACTIV",
    cats=[(["1"], "Tareas del hogar", "Housework"), (["2"], "Estudia", "Studying"),
          (["5"], "Cuida a familiares sin pago", "Unpaid family care"),
          (["3"], "Jubilado o pensionado", "Retired or pensioner"),
          (["4"], "Vive de rentas", "Lives on rental or investment income"),
          (["6"], "Otra situación", "Other")],
    destacada=0)

# ======================================================================================
# TECNOLOGÍA
# ======================================================================================
for vid, var, es, en in [
    ("tic_internet", "P14_6_USO_TIC_INTERNET", "Uso de internet", "Internet use"),
    ("tic_smartphone", "P14_4_USO_TIC_SMARTPHONE", "Uso de teléfono inteligente", "Smartphone use"),
    ("tic_tablet", "P14_3_USO_TIC_TABLET", "Uso de tablet", "Tablet use"),
]:
    ind(id=vid, tema="tecnologia", base="poblacion", unidad="personas",
        titulo=(es + " en los últimos tres meses", en + " in the last three months"),
        universo=("Personas de 3 años o más", "People aged 3 and over"),
        filtro=U3, expr=var,
        cats=[(["1"], "Sí usó", "Used"), (["2"], "No usó", "Did not use")], destacada=0)

ind(id="tic_computadora", tema="tecnologia", base="poblacion", unidad="personas",
    titulo=("Uso de computadora en los últimos tres meses", "Computer use in the last three months"),
    universo=("Personas de 3 años o más", "People aged 3 and over"),
    filtro=U3,
    expr="CASE WHEN P14_1_USO_TIC_PC = '1' OR P14_2_USO_TIC_LAPTOP = '1' THEN '1' "
         "WHEN P14_1_USO_TIC_PC = '2' AND P14_2_USO_TIC_LAPTOP = '2' THEN '2' END",
    cats=[(["1"], "Sí usó (escritorio o laptop)", "Used (desktop or laptop)"), (["2"], "No usó", "Did not use")],
    destacada=0)

ind(id="tic_ingles", tema="tecnologia", base="poblacion", unidad="personas",
    titulo=("Habla inglés", "Speaks English"),
    universo=("Personas de 3 años o más", "People aged 3 and over"),
    filtro=U3,
    expr="CASE WHEN P12_3_A_ENG = '1' OR P12_A_PRIMER_IDIOMA = '2' THEN '1' "
         "WHEN P12_1_SEGUNDO_IDIOMA IN ('1','2') THEN '2' END",
    cats=[(["1"], "Habla inglés", "Speaks English"), (["2"], "No habla inglés", "Does not speak English")],
    destacada=0)

# ======================================================================================
# IDENTIDAD Y DISCAPACIDAD
# ======================================================================================
ind(id="id_indigena", tema="identidad", base="poblacion", unidad="personas",
    titulo=("Población que se considera de un pueblo indígena", "People who identify with an Indigenous people"),
    universo=("Toda la población con información", "Entire population with data"),
    expr="P06_INDIGENA",
    cats=[(["1"], "Se considera indígena", "Identifies as Indigenous"), (["2"], "No", "No")], destacada=0)

ind(id="id_pueblo", tema="identidad", base="poblacion", unidad="personas",
    titulo=("Pueblo indígena de pertenencia", "Indigenous people of belonging"),
    universo=("Personas que se consideran de un pueblo indígena", "People who identify as Indigenous"),
    filtro="P06_INDIGENA = '1'", expr="P07_PUEBLO_INDIG",
    cats=[(["2"], "Nahua Pipil", "Nahua Pipil"), (["1"], "Lenca", "Lenca"),
          (["3"], "Kakawira (Cacaopera)", "Kakawira (Cacaopera)"),
          (["4", "5"], "Maya (Chortí o Pocomam)", "Maya (Ch'orti' or Poqomam)"),
          (["6", "7", "8", "9", "10"], "Otro pueblo", "Other people")],
    destacada=0)

ind(id="id_afro", tema="identidad", base="poblacion", unidad="personas",
    titulo=("Población afrodescendiente", "Afro-descendant population"),
    universo=("Toda la población con información", "Entire population with data"),
    expr="P08_AFRODESCENDIENTE",
    cats=[(["1"], "Se reconoce afrodescendiente", "Identifies as Afro-descendant"), (["2"], "No", "No")],
    destacada=0)

ind(id="id_discapacidad", tema="identidad", base="poblacion", unidad="personas",
    titulo=("Personas con discapacidad", "People with disabilities"),
    universo=("Personas de 3 años o más", "People aged 3 and over"),
    filtro=U3, expr="P13A_DISCAPACIDAD",
    cats=[(["1"], "Con al menos una limitación severa", "At least one severe limitation"),
          (["2"], "Sin limitación severa", "No severe limitation")],
    destacada=0)

for vid, var, es, en in [
    ("dis_caminar", "P13_1_DISCAP_CAMINAR", "caminar o subir gradas", "walking or climbing steps"),
    ("dis_ver", "P13_6_DISCAP_VISUAL", "ver", "seeing"),
    ("dis_oir", "P13_7_DISCAP_OIR", "oír", "hearing"),
    ("dis_recordar", "P13_3_DISCAP_RECORDAR", "recordar o concentrarse", "remembering or concentrating"),
]:
    ind(id=vid, tema="identidad", base="poblacion", unidad="personas",
        titulo=("Dificultad para " + es, "Difficulty " + en),
        universo=("Personas de 3 años o más", "People aged 3 and over"),
        filtro=U3, expr=var,
        cats=[(["1"], "Ninguna dificultad", "No difficulty"), (["2"], "Alguna dificultad", "Some difficulty"),
              (["3"], "Mucha dificultad", "A lot of difficulty"), (["4"], "No puede hacerlo", "Cannot do it at all")],
        destacada=1, orden_natural=True)

# ======================================================================================
# MIGRACIÓN
# ======================================================================================
ind(id="mig_nacimiento", tema="migracion", base="poblacion", unidad="personas",
    titulo=("Lugar de nacimiento", "Place of birth"),
    universo=("Toda la población con información", "Entire population with data"),
    expr="P04_RESI_MADRE",
    cats=[(["1"], "En el mismo municipio", "Same municipality"),
          (["2"], "En otro municipio del país", "Another municipality"),
          (["3"], "En otro país", "Another country")],
    destacada=1, orden_natural=True)

ind(id="mig_2019", tema="migracion", base="poblacion", unidad="personas",
    titulo=("Lugar de residencia en mayo de 2019", "Place of residence in May 2019"),
    universo=("Personas de 5 años o más", "People aged 5 and over"),
    filtro="EDAD >= 5", expr="P05_RESI_LUGAR",
    cats=[(["1"], "En el mismo municipio", "Same municipality"),
          (["2"], "En otro municipio del país", "Another municipality"),
          (["3"], "En otro país", "Another country")],
    destacada=1, orden_natural=True)

ind(id="hog_remesas", tema="migracion", base="hogares", unidad="hogares",
    titulo=("Hogares que reciben remesas", "Households that receive remittances"),
    universo=("Hogares particulares", "Private households"),
    expr="E02_EMI_AYUDA",
    cats=[(["1"], "Recibe remesas", "Receives remittances"), (["2"], "No recibe", "Does not receive")],
    destacada=0)

ind(id="hog_emigrante", tema="migracion", base="hogares", unidad="hogares",
    titulo=("Hogares con al menos un emigrante desde 2014", "Households with at least one emigrant since 2014"),
    universo=("Hogares particulares", "Private households"),
    expr="E01_EMI_EMIGRACION",
    cats=[(["1"], "Con emigrante", "With an emigrant"), (["2"], "Sin emigrante", "Without an emigrant")],
    destacada=0)

ind(id="emi_destino", tema="migracion", base="emigracion", unidad="emigrantes",
    titulo=("País de residencia de quienes emigraron", "Country of residence of emigrants"),
    universo=("Personas que emigraron entre 2014 y 2024", "People who emigrated between 2014 and 2024"),
    expr="E01_6_EMI_PAIS",
    cats=[(["1"], "Estados Unidos", "United States"), (["4"], "España", "Spain"),
          (["5"], "Italia", "Italy"), (["6"], "México", "Mexico"), (["2"], "Canadá", "Canada"),
          (["7", "8", "9", "10"], "Centroamérica", "Central America"),
          (["3", "11"], "Otro país", "Other country")],
    destacada=0, tasa=True)

ind(id="emi_causa", tema="migracion", base="emigracion", unidad="emigrantes",
    titulo=("Razón para emigrar", "Reason for emigrating"),
    universo=("Personas que emigraron entre 2014 y 2024", "People who emigrated between 2014 and 2024"),
    expr="E01_7_EMI_CAUSA",
    cats=[(["1"], "Buscar trabajo", "Looking for work"), (["3"], "Reunirse con la familia", "Family reunification"),
          (["6"], "Inseguridad o violencia", "Insecurity or violence"), (["5"], "Estudio", "Study"),
          (["4"], "Oferta de trabajo", "Job offer"), (["2"], "Se casó o acompañó", "Marriage or partnership"),
          (["7"], "Desastres naturales", "Natural disasters"), (["8"], "Deportación", "Deportation"),
          (["9"], "Otra causa", "Other reason")],
    destacada=0, tasa=True)

ind(id="emi_anio", tema="migracion", base="emigracion", unidad="emigrantes",
    titulo=("Año en que emigraron", "Year of emigration"),
    universo=("Personas que emigraron entre 2014 y 2024", "People who emigrated between 2014 and 2024"),
    expr="E01_5_EMI_ANO",
    cats=[([str(y)], str(y), str(y)) for y in range(2014, 2025)],
    destacada=8, orden_natural=True, tasa=True)

# ======================================================================================
# HOGARES (sexo y edad = de la jefatura del hogar)
# ======================================================================================
ind(id="hog_tipo", tema="hogares", base="hogares", unidad="hogares",
    titulo=("Tipo de hogar", "Household type"),
    universo=("Hogares particulares", "Private households"),
    expr="HOGAR_TIPO",
    cats=[(["4"], "Nuclear", "Nuclear"), (["5"], "Extenso", "Extended"),
          (["1"], "Unipersonal", "One person"), (["3"], "Monoparental", "Single parent"),
          (["2"], "Pareja sola", "Couple only")],
    destacada=3)

ind(id="hog_tamano", tema="hogares", base="hogares", unidad="hogares",
    titulo=("Número de personas en el hogar", "Household size"),
    universo=("Hogares particulares", "Private households"),
    expr="CASE WHEN try_cast(P01_PERSONAS AS INT) >= 6 THEN '6' ELSE P01_PERSONAS END",
    cats=[(["1"], "1 persona", "1 person"), (["2"], "2", "2"), (["3"], "3", "3"), (["4"], "4", "4"),
          (["5"], "5", "5"), (["6"], "6 o más", "6 or more")],
    destacada=0, orden_natural=True)

ind(id="hog_fallecido", tema="mortalidad", base="hogares", unidad="hogares",
    titulo=("Hogares con un fallecido en los últimos 12 meses", "Households with a death in the last 12 months"),
    universo=("Hogares particulares", "Private households"),
    expr="M01_MORT_MORTALIDAD",
    cats=[(["1"], "Con fallecido", "With a death"), (["2"], "Sin fallecido", "Without a death")],
    destacada=0)

EQUIPOS = [
    ("eq_internet", "H02_11_HOG_INTERNET", "internet residencial", "home internet"),
    ("eq_computadora", "H02_8_HOG_COMPU", "computadora o laptop", "a computer or laptop"),
    ("eq_celular", "H02_7_HOG_CEL", "teléfono celular", "a mobile phone"),
    ("eq_refri", "H02_1_HOG_REFRI", "refrigeradora", "a refrigerator"),
    ("eq_lavadora", "H02_2_HOG_LAVADORA", "lavadora de ropa", "a washing machine"),
    ("eq_microondas", "H02_3_HOG_MICRO", "horno microondas", "a microwave"),
    ("eq_ac", "H02_5_HOG_AC", "aire acondicionado", "air conditioning"),
    ("eq_tv", "H02_6_HOG_TV", "televisor", "a TV"),
    ("eq_cable", "H02_10_HOG_CABLETV", "TV por cable o satelital", "cable or satellite TV"),
    ("eq_streaming", "H02_12_HOG_PLATAFORMAS", "suscripción a plataformas de entretenimiento", "a streaming subscription"),
    ("eq_auto", "H02_13_HOG_AUTO", "automóvil", "a car"),
    ("eq_moto", "H02_15_HOG_MOTOCICLETA", "motocicleta", "a motorcycle"),
    ("eq_bici", "H02_14_HOG_BICICLETA", "bicicleta como transporte", "a bicycle for transport"),
]
for vid, var, es, en in EQUIPOS:
    ind(id=vid, tema="equipamiento", base="hogares", unidad="hogares",
        titulo=("Hogares con " + es, "Households with " + en),
        universo=("Hogares particulares", "Private households"),
        expr=var, cats=[(["1"], "Tiene", "Has it"), (["2"], "No tiene", "Does not have it")], destacada=0)

# ======================================================================================
# VIVIENDA (viviendas particulares ocupadas con información; sexo y edad = jefatura)
# ======================================================================================
VIV_OCUP = "V2_1_VIV_OCUPADA = '1'"
UV = ("Viviendas particulares ocupadas", "Occupied private dwellings")

ind(id="viv_desocupadas", tema="vivienda", base="viviendas", unidad="viviendas",
    titulo=("Viviendas desocupadas", "Unoccupied dwellings"),
    universo=("Todas las viviendas particulares", "All private dwellings"),
    filtro="V01_VIV = '1'", expr="V02_VIV_OCUPACION",
    cats=[(["2"], "Desocupada", "Unoccupied"), (["1"], "Ocupada", "Occupied")],
    destacada=0, dims=["m", "g"])

ind(id="viv_agua", tema="vivienda", base="viviendas", unidad="viviendas",
    titulo=("Agua por tubería", "Piped water"), universo=UV, filtro=VIV_OCUP, expr="V11_VIV_AGUA",
    cats=[(["1"], "Dentro de la vivienda", "Inside the dwelling"), (["2"], "Solo en el patio o terreno", "In the yard only"),
          (["3"], "No tiene", "None")],
    destacada=2, orden_natural=True)

ind(id="viv_fuente_agua", tema="vivienda", base="viviendas", unidad="viviendas",
    titulo=("Principal fuente de agua", "Main water source"), universo=UV, filtro=VIV_OCUP, expr="V12_VIV_PROVIENE_AGUA",
    cats=[(["1"], "ANDA", "ANDA (public utility)"), (["2"], "Sistema comunal", "Community system"),
          (["3"], "Empresa privada", "Private company"), (["4", "5"], "Pozo", "Well"),
          (["6", "7"], "Chorro público o vecino", "Public tap or neighbor"),
          (["8"], "Ojo de agua, río o quebrada", "Spring, river or stream"),
          (["9"], "Camión o pipa", "Water truck"), (["10", "11"], "Lluvia u otra", "Rain or other")],
    destacada=0)

ind(id="viv_sanitario", tema="vivienda", base="viviendas", unidad="viviendas",
    titulo=("Servicio sanitario", "Toilet facility"), universo=UV, filtro=VIV_OCUP, expr="V08_VIV_TIPO_SANIT",
    cats=[(["1"], "Inodoro a alcantarillado", "Toilet to sewer"), (["2"], "Inodoro a fosa séptica", "Toilet to septic tank"),
          (["3"], "Inodoro a biodigestor", "Toilet to biodigester"), (["4"], "Letrina", "Latrine"),
          (["5"], "No dispone", "None")],
    destacada=0)

ind(id="viv_energia", tema="vivienda", base="viviendas", unidad="viviendas",
    titulo=("Fuente de energía eléctrica", "Source of electricity"), universo=UV, filtro=VIV_OCUP, expr="V13_VIV_FUENTE_ENERGIA",
    cats=[(["1"], "Red pública", "Public grid"), (["2"], "Paneles solares", "Solar panels"),
          (["5"], "Conexión del vecino", "Neighbor's connection"), (["3", "4", "6"], "Otra fuente", "Other source"),
          (["7"], "No dispone", "None")],
    destacada=1)

ind(id="viv_cocina", tema="vivienda", base="viviendas", unidad="viviendas",
    titulo=("Combustible para cocinar", "Cooking fuel"), universo=UV, filtro=VIV_OCUP, expr="V14_VIV_COMBUSTIBLE_COCINA",
    cats=[(["1"], "Gas LP", "LPG"), (["3"], "Leña", "Firewood"), (["2"], "Electricidad", "Electricity"),
          (["4"], "Carbón", "Charcoal")],
    destacada=1)

ind(id="viv_basura", tema="vivienda", base="viviendas", unidad="viviendas",
    titulo=("Eliminación de la basura", "Garbage disposal"), universo=UV, filtro=VIV_OCUP, expr="V15_VIV_ELIM_BASURA",
    cats=[(["1"], "Recolección municipal", "Municipal collection"), (["2"], "Contenedores", "Containers"),
          (["3"], "La queman", "Burned"), (["4"], "La entierran", "Buried"),
          (["5", "6"], "Calle, barranca, río o mar", "Street, ravine, river or sea"), (["7"], "Otra forma", "Other")],
    destacada=2)

ind(id="viv_pared", tema="vivienda", base="viviendas", unidad="viviendas",
    titulo=("Material de las paredes", "Wall material"), universo=UV, filtro=VIV_OCUP, expr="V03_VIV_PARED",
    cats=[(["1"], "Bloque, ladrillo o concreto", "Block, brick or concrete"), (["2"], "Adobe", "Adobe"),
          (["4"], "Bahareque", "Wattle and daub"), (["5"], "Lámina metálica", "Metal sheet"),
          (["6"], "Madera", "Wood"), (["3", "7", "8", "9"], "Otros materiales", "Other materials")],
    destacada=0)

ind(id="viv_piso", tema="vivienda", base="viviendas", unidad="viviendas",
    titulo=("Material del piso", "Floor material"), universo=UV, filtro=VIV_OCUP, expr="V05_VIV_PISO",
    cats=[(["2"], "Cerámica", "Ceramic tile"), (["1", "4", "6"], "Cemento o ladrillo de cemento", "Cement or cement tile"),
          (["3"], "Ladrillo de barro", "Clay tile"), (["5"], "Madera", "Wood"), (["7"], "Tierra", "Dirt"),
          (["8"], "Otro", "Other")],
    destacada=4)

ind(id="viv_techo", tema="vivienda", base="viviendas", unidad="viviendas",
    titulo=("Material del techo", "Roof material"), universo=UV, filtro=VIV_OCUP, expr="V04_VIV_TECHO",
    cats=[(["2"], "Lámina metálica", "Metal sheet"), (["1"], "Duralita (fibrocemento)", "Fiber cement"),
          (["3"], "Teja", "Clay tile"), (["4"], "Losa de concreto", "Concrete slab"),
          (["5", "6", "7", "8"], "Otros materiales", "Other materials")],
    destacada=0)

ind(id="viv_tenencia", tema="vivienda", base="viviendas", unidad="viviendas",
    titulo=("Tenencia de la vivienda", "Housing tenure"), universo=UV, filtro=VIV_OCUP, expr="V07_VIV_TENENCIA",
    cats=[(["1"], "Propia, pagada", "Owned outright"), (["2"], "Propia, pagándose", "Owned with mortgage"),
          (["3"], "Alquilada", "Rented"), (["4", "5"], "Prestada o cedida", "Lent or provided"),
          (["6"], "Otra", "Other")],
    destacada=2)

ind(id="viv_tipo", tema="vivienda", base="viviendas", unidad="viviendas",
    titulo=("Tipo de vivienda", "Dwelling type"), universo=UV, filtro=VIV_OCUP, expr="V01_1_VIV_PARTICULAR",
    cats=[(["1"], "Casa independiente", "Detached house"), (["2"], "Apartamento", "Apartment"),
          (["3", "4"], "Cuarto en casa o mesón", "Room in a house or tenement"),
          (["5", "6", "7", "8"], "Rancho, champa u otra precaria", "Hut, shack or other makeshift")],
    destacada=3)

# ======================================================================================
# MORTALIDAD (sexo y edad = de la persona fallecida)
# ======================================================================================
ind(id="mor_total", tema="mortalidad", base="mortalidad", unidad="fallecidos", tipo="conteo",
    titulo=("Personas fallecidas en los 12 meses previos al censo", "Deaths in the 12 months before the census"),
    universo=("Miembros de hogares particulares fallecidos", "Deceased members of private households"),
    expr="'1'", cats=[(["1"], "Fallecidos", "Deaths")], destacada=0, tasa=True)

ind(id="mor_externa", tema="mortalidad", base="mortalidad", unidad="fallecidos",
    titulo=("Muertes por accidente, homicidio o suicidio", "Deaths from accidents, homicide or suicide"),
    universo=("Personas fallecidas en los 12 meses previos", "Deaths in the previous 12 months"),
    expr="M01_5_MORT_CAUSA_FALL",
    cats=[(["1"], "Accidente, homicidio o suicidio", "Accident, homicide or suicide"), (["2"], "Otra causa", "Other cause")],
    destacada=0)
