# Fichas Médicas por Especialidad
## Dra. Ossa Telemedicina - Planejamento de Historia Clínica

> **Nota**: Este documento define la estructura de campos para cada ficha médica según la especialidad del médico. Cada ficha contiene campos específicos, obligatorios y opcionales, diseñados para la recolección de datos clínicos relevantes por especialidad.

---

## Especialidades Disponibles

1. Medicina General
2. Medicina Familiar
3. Pediatría
4. Ginecología y Obstetricia
5. Cardiología
6. Dermatología
7. Psiquiatría
8. Psicología
9. Ortopedia y Traumatología
10. Otorrinolaringología
11. Oftalmología
12. Urología
13. Gastroenterología
14. Endocrinología
15. Neurología
16. Nutrición y Dietética
17. Fisiatría y Rehabilitación
18. Medicina Interna
19. Neumología
20. Reumatología
21. Infectología
22. Hematología
23. Oncología
24. Nefrología
25. Geriatría

---

## 📋 FICHA 01: MEDICINA GENERAL

**Descripción**: Ficha básica para consulta de medicina general. Adecuada también como plantilla base para otras especialidades no cubiertas específicamente.

### Sección 1: Datos de Identificación (Automático)
- Fecha y hora de la consulta
- Nombre del paciente
- Edad
- Número de historia clínica
- Nombre del médico
- Especialidad del médico

### Sección 2: Signos Vitales (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| tension_arterial | texto | Presión arterial sistólica/diastólica (ej: 120/80) |
| frecuencia_cardiaca | número | Latidos por minuto |
| frecuencia_respiratoria | número | Respiraciones por minuto |
| temperatura | número | Temperatura corporal en °C |
| saturacion_oxigeno | número | SpO2 en porcentaje |
| peso | número | Peso en kg |
| talla | número | Estatura en cm |
| imc | calculado | Índice de masa corporal |

### Sección 3: Motivo de Consulta (Obligatorio)
- **motivo_principal**: Texto libre describiendo el motivo principal
- **tiempo_evolucion**: Tiempo desde que iniciaron los síntomas

### Sección 4: História del Padecimiento Actual (Obligatorio)
- **sintomas_principales**: Texto descriptivo de síntomas
- **caracteristicas_sintomas**: Descripción de características (inicio, duración, intensidad)
- **factores_agravantes**: Factores que empeoran los síntomas
- **factores_alivio**: Factores que mejoran los síntomas

### Sección 5: Antecedentes (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| antecedentes_patologicos | texto | Enfermedades previas |
| antecedentes_quirurgicos | texto | Cirugías previas |
| antecedentes_familiares | texto | Enfermedades familiares |
| antecedentes_alergicos | texto | Alergias conocidas |
| medicamentos_actuales | texto | Medicación en uso |
| habitos_toxicos | texto | Tabaquismo, alcohol, otras sustancias |

### Sección 6: Examen Físico General (Obligatorio)
- **hallazgos_generales**: Estado general, conciencia, hidratación
- **examen_cabeza_cuello**: Cabeza, cuello, adenopatías
- **examen_torax**: Corazón y pulmones
- **examen_abdomen**: Abdomen y anexos
- **examen_extremidades**: Miembros superiores e inferiores
- **examen_neurologico**: Estado neurológico básico

### Sección 7: Diagnóstico (Obligatorio)
- **diagnostico_presuntivo**: Diagnóstico principal
- **diagnostico_diferencial**: Diagnósticos diferenciales
- **codigo_cie10**: Código CIE-10 del diagnóstico

### Sección 8: Plan de Manejo (Obligatorio)
- **tratamiento_farmacologico**: Medications prescribed
- **tratamiento_no_farmacologico**: Recomendaciones no farmacológicas
- **procedimientos**: Procedimientos realizados
- **exámenes_solicitados**: Exámenes de laboratorio o imagen solicitados

### Sección 9: Recomendaciones (Obligatorio)
- **recomendaciones**: Instrucciones al paciente
- **signos_alarma**: Signos de alarma que deben motivar consulta urgente
- **seguimiento**: Tiempo estimado para control

### Sección 10: Observaciones (Opcional)
- **observaciones_adicionales**: Notas adicionales del médico

---

## 📋 FICHA 02: MEDICINA FAMILIAR

**Descripción**: Consulta de medicina familiar con enfoque integral familiar y comunitario.

### Incluir todos los campos de Medicina General +:

### Sección 11: Contexto Familiar (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| estructura_familiar | selección | Nuclear, extendida, monoparental, otro |
| num_integrantes | número | Número de convivientes |
| vivienda | selección | Propia,租ada, familiar |
| servicios_basicos | selección multiple | Agua, electricidad, gas, internet |

### Sección 12: Dinámica Familiar (Opcional)
- **funcionalidad_familiar**: Evaluación de dinámica familiar (APGAR familiar)
- **cuidador_principal**: Identificación del cuidador
- **red_apoyo**: Redes de apoyo disponibles

### Sección 13: Abordaje Comunitario (Opcional)
- **factores_riesgo_comunitario**: Factores de riesgo del entorno
- **recursos_comunitarios**: Recursos comunitarios disponibles
- **visita_domiciliaria**: Indicación de visita domiciliaria

### Sección 14: Salud Familiar (Opcional)
- **carnet_vacunacion**: Verificación de esquema de vacunación
- **control_nutricional**: Evaluación nutricional familiar

---

## 📋 FICHA 03: PEDIATRÍA

**Descripción**: Consulta pediátrica para pacientes desde recién nacidos hasta adolescents.

### Incluir todos los campos de Medicina General +:

### Sección 11: Datos Perinatales (Obligatorio para < 5 años)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| edad_gestacional | número | Semanas de gestación al nacimiento |
| peso_nacimiento | número | Peso al nacer en gramos |
| tipo_parto | selección | Normal, cesárea, instrumental |
| complicaciones_perinatales | texto | Complicaciones del perinatal |
| alimentacion_lactancia | selección | Materna exclusiva, mixta, artificial |
| destete | número | Meses de edad al destete |

### Sección 12: Desarrollo Psicomotor (Obligatorio para < 12 años)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| sostiene_cabeza | sí/no | Control cefálico |
| se_sienta | sí/no | Sentarse sin apoyo |
| gatea | sí/no | Gateo |
| camina | sí/no | Marcha autónoma |
| primeras_palabras | sí/no | Inicio del lenguaje |
| primeras_frases | sí/no | Lenguaje de frases |
| esquema_vacunacion | texto | Vacunas recibidas según edad |

### Sección 13: antropometría Pediátrica (Obligatorio)
- **percentil_peso**: Percentil de peso según edad
- **percentil_talla**: Percentil de talla según edad
- **percentil_imc**: Percentil de IMC según edad
- **curva_crecimiento**: Observaciones sobre curva de crecimiento

### Sección 14: Examen Físico Pediátrico (Obligatorio)
- **fontanela**: Estado de fontanelas (en lactantes)
- **denticion**: Estado de dentición
- **piel_tegumentos**: Evaluación de piel
- **organos_sentidos**: Evaluación de visión y audición
- **examen_cardiopulmonar_pediatrico**: Hallazgos específicos

### Sección 15: Evaluación del Vínculo (Opcional)
- **interaccion_padre_hijo**: Evaluación de vínculo
- **señales_alarma_desarrollo**: Señales de alerta en desarrollo

---

## 📋 FICHA 04: GINECOLOGÍA Y OBSTETRICIA

**Descripción**: Consulta especializada en salud femenina, obstetricia y planificación familiar.

### Incluir todos los campos de Medicina General +:

### Sección 11: Historia Ginecológica (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| menarquia | número | Edad de primera менструación |
| menopausia | sí/no | Si ya cursa menopausia |
| fecha_ultima_menstruacion | fecha | Fecha de última menstruación |
| duracion_ciclo | número | Días del ciclo menstrual |
| regularidad_ciclo | selección | Regular, irregular |
| flujo_menstrual | selección | Normal, abundante, escaso |
| dismenorrea | sí/no | Dolor menstrual |
| fecha_ultimo_pap | fecha | Fecha de último Papanicolaou |
| resultado_pap | texto | Resultado del último PAP |

### Sección 12: Historia Obstétrica (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| gestas | número | Número de gestaciones |
| partos | número | Número de partos |
| abortos | número | Número de abortos |
| cesareas | número | Número de cesáreas |
| hijos_vivos | número | Hijos vivos |
| complicembarazos_previos | texto | Complicaciones en embarazos previos |

### Sección 13: Anticoncepción (Opcional)
- **metodo_anticonceptivo_actual**: Método anticonceptivo en uso
- **anticonceptivos_hormonales**: Uso actual de hormonales
- **dispositivo_intrauterino**: Si usa DIU
- **fecha_insercion_diu**: Fecha de inserción del DIU

### Sección 14: Embarazo Actual (Si aplica)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| edad_gestacional | número | Semanas de embarazo |
| fecha_probable_parto | fecha | FPP calculada |
| movimientos_fetales | número | Movimientos fetales por hora |
| altura_uterina | número | Altura uterina en cm |
| presentacion_fetal | selección | Céfalico, podálico, transverso |
| frecuencia_cardiaca_fetal | número | FC fetal |

### Sección 15: Examen Ginecológico (Obligatorio)
- **examen_mamas**: Hallazgos en'examen de mamas
- **examen_pelvico**: Hallazgos del examen pélvico
- **especulo**: Hallazgos en speculum

### Sección 16: Ecografía Obstétrica (Si aplica)
- **semanas_eco**: Semanas en la ecografía
- **saco_gestacional**: Presencia de saco gestacional
- **actividad_cardiaca**: Presencia de actividad cardíaca
- **lcr**: Longitud craneorraquis
- **localizacion_placentaria**: Localización de placenta

---

## 📋 FICHA 05: CARDIOLOGÍA

**Descripción**: Consulta cardiológica especializada en enfermedades del corazón y sistema circulatorio.

### Incluir todos los campos de Medicina General +:

### Sección 11: Historia Cardiovascular (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| dolor_precordial | sí/no | Dolor en pecho |
| caracteristicas_dolor | texto | Tipo, irradiación, duración |
| disnea | sí/no | Dificultad respiratoria |
| clases_funcional | selección | I, II, III, IV (NYHA) |
| palpitaciones | sí/no | Sensación de Latidos irregulares |
| mareo | sí/no | Mareo o inestabilidad |
| sincope | sí/no | Pérdida de conciencia |
| edema_mmii | sí/no | Hinchazón de piernas |
| syncopes_previos | texto | Detalles de síncopes previos |

### Sección 12: Factores de Riesgo Cardiovascular (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| hipertension_arterial | sí/no | Diagnóstico de hipertensión |
| diabetes | sí/no | Diagnóstico de diabetes |
| dislipidemia | sí/no | Colesterol o triglicéridos elevados |
| tabaquismo | selección | Nunca, exfumador, fumador activo |
| sedentarismo | sí/no | Falta de ejercicio |
| obesidad | sí/no | Obesidad diagnosticada |
| historial_familiar_cv | texto | Historia familiar de enfermedades cardiacas |

### Sección 13: Examen Cardiovascular (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| ritmo_cardiaco | selección | Ritmo regular, irregular |
| soplos | texto | Presencia de soplos cardíacos |
| ruidos_adicionales | texto | Chasquidos, frotes |
| ingurgitacion_yugular | sí/no | Ingurgitación yugular |
| hepatomegalia | sí/no | Hígado agrandado |
| edema_mmii | sí/no | Edema en miembros inferiores |
| varices | sí/no | Presencia de várices |

### Sección 14: Exámenes Cardiológicos (Opcional)
- **ecocardiograma**: Hallazgos del ecocardiograma
- **electrocardiograma**: Interpretación del ECG
- **holter**: Resultados del Holter
- **test_esfuerzo**: Resultados de prueba de esfuerzo

### Sección 15: Clasificación y Estadificación (Obligatorio)
- **fraccion_eyeccion**: Fracción de eyección del ventrículo izquierdo
- **clase_nyha**: Clase funcional NYHA
- **score_fracción': Score de riesgo cardiovascular

---

## 📋 FICHA 06: DERMATOLOGÍA

**Descripción**: Consulta dermatológica para enfermedades de la piel, cabello y uñas.

### Incluir todos los campos de Medicina General +:

### Sección 11: Lesión Cutánea Principal (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| tipo_lesion | selección multiple | Mácula, pápula, vesícula, ampolla, nódulo, tumor, úlcera,的其他 |
| localizacion_anatomica | texto | Ubicación de la lesión |
| numero_lesiones | selección | Única, pocas (2-10), muchas (>10), múltiples |
| distribucion | selección | Localizada, diseminada, generalizada, acral, lineal, anular |
| tamaño_cm | número | Tamaño en centímetros |
| forma | selección | Redonda, oval, lineal, irregular, anular |
| bordes | selección | Bien definidos, mal definidos, elevados, depressed |
| color | selección | Rosado, rojo, morado, marrón, negro, azul, amarillo, blanco |
| superficie | selección | Lisa, rugosa, descamativa, costrosa, ulcerada |
| contenido | texto | Si contiene líquido: seroso, sanguineo, purulento |
| sintomas_asociados | texto | Prurito, dolor, ardor |

### Sección 12: Evolución de la Lesión (Obligatorio)
- **tiempo_evolucion**: Tiempo desde la aparición
- **curso_clinico**: Progresivo, estable, intermitente, regresivo
- **tratamientos_previos**: Tratamientos dermatológicos previos
- **factores_precipitantes**: Factores que iniciaron o empeoraron

### Sección 13: Examen Dermatológico Completo (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| region_cabeza_cuello | texto | Hallazgos en cabeza y cuello |
| region_torax | texto | Hallazgos en tórax |
| region_abdomen | texto | Hallazgos en abdomen |
| region_extremidades | texto | Hallazgos en extremidades |
| region_espalda | texto | Hallazgos en espalda |
| region_genital | texto | Hallazgos en región genital |
| mucosas | texto | Evaluación de mucosas |
| uñas | texto | Estado de las uñas |
| cabello | texto | Estado del cabello |

### Sección 14: Exploración Especial (Opcional)
- **dermatoscopia**: Hallazgos en dermatoscopia
- **biopsia**: Se realizó biopsia
- **cultivo**: Resultado de cultivo si se realizó
- **frotis**: Resultado de frotis

### Sección 15: Clasificación Diagnóstica (Obligatorio)
- **patologia_primaria**: Diagnóstico principal
- **patologia_secundaria**: Diagnósticos secundarios
- **gravedad**: Leve, moderada, severa
- **impacto_calidad_vida**: Impacto en calidad de vida

---

## 📋 FICHA 07: PSIQUIATRÍA

**Descripción**: Consulta psiquiátrica para evaluación de salud mental y trastornos psiquiátricos.

### Incluir todos los campos de Medicina General +:

### Sección 11: Estado Mental (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| apariencia_general | texto | Apariencia y higiene |
| comportamiento | texto | Conducta y relación con examinador |
| humor | texto | Estado de ánimo reportado |
| afectividad | texto | Expresión emocional |
| pensamiento_forma | texto | Forma del pensamiento |
| pensamiento_contenido | texto | Contenido del pensamiento |
| percepcion | texto | Alteraciones perceptuales |
| cognicion | texto | Funciones cognitivas |
| juicio | texto | Capacidad de juicio |
| introspeccion | texto | Nivel de introspección |

### Sección 12: Síntomas Psiquiátricos (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| sintomas_depresivos | sí/no | Síntomas de depresión |
| sintomas_ansiosos | sí/no | Síntomas de ansiedad |
| sintomas_psicoticos | sí/no | Síntomas psicóticos |
| sintomas_obsesivos | sí/no | Síntomas obsesivos |
| sintomas_fobicos | sí/no | Síntomas fóbicos |
| sintomas_disociativos | sí/no | Síntomas disociativos |
| sintomas_somaticos | sí/no | Síntomas somáticos |
| sintomas_alimentarios | sí/no | Síntomas alimentarios |
| sintomas_sueño | texto | Alteraciones del sueño |
| sintomas_sexuales | texto | Alteraciones de la sexualidad |

### Sección 13: Historia Psiquiátrica (Obligatorio)
- **trastornos_previos**: Trastornos psiquiátricos previos
- **tratamientos_previos**: Tratamientos psiquiátricos previos
- **hospitalizaciones**: Hospitalizaciones previas
- **intentos_suicidio**: Antecedentes de autolesión o suicidio
- **historia_familiar_psiquiatrica**: Antecedentes familiares psiquiátricos

### Sección 14: Escalas de Evaluación (Opcional)
| Campo | Tipo |Descripción |
|-------|------|-------------|
| escala_depresion | número | Puntuación en escala de depresión (ej: PHQ-9) |
| escala_ansiedad | número | Puntuación en escala de ansiedad (ej: GAD-7) |
| escala_funcional | número | Escala de funcionamiento (ej: GAF) |
| escala_riesgo_suicidio | número | Evaluación de riesgo suicida |

### Sección 15: Plan de Tratamiento Psiquiátrico (Obligatorio)
- **intervenciones_farmacologicas**: Psicofármacos prescritos
- **intervenciones_psicologicas**: Psicoterapia recomendada
- **intervenciones_sociales**: Intervenciones sociales o comunitarias
- **plan_seguimiento**: Plan de seguimiento
- **riesgo_suicidio**: Nivel de riesgo suicida (bajo, medio, alto)

---

## 📋 FICHA 08: PSICOLOGÍA

**Descripción**: Consulta psicológica para evaluación y tratamiento de aspectos emocionales y conductuales.

### Incluir todos los campos de Medicina General +:

### Sección 11: Motivo de Consulta (Obligatorio)
- **motivo_consulta_texto**: Descripción del motivo de consulta
- **expectativas_terapia**: Expectativas del paciente
- **tiempo_problema**: Tiempo que lleva con el problema

### Sección 12: Historia de Vida (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| infancia | texto | Observaciones sobre infancia |
| adolescencia | texto | Observaciones sobre adolescencia |
| vida_adulta | texto | Observaciones sobre vida adulta |
| relaciones_familiares | texto | Dinámica familiar |
| relaciones_interpersonales | texto | Relaciones interpersonales |
| historia_laboral | texto | Historia laboral |
| historia_academica | texto | Historia académica |

### Sección 13: Evaluación Psicológica (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| estado_emocional | texto | Estado emocional actual |
| patrones_pensamiento | texto | Patrones de pensamiento identificados |
| patrones_conducta | texto | Patrones de conducta |
| mecanismos_defensa | texto | Mecanismos de defensa observados |
| fortalezas | texto | Fortalezas del paciente |
| Areas_debilidad | texto | Áreas de mejora |

### Sección 14: Pruebas Psicológicas (Opcional)
- **pruebas_aplicadas**: Pruebas aplicadas
- **resultados_interpretacion**: Interpretación de resultados
- **perfil_psicologico**: Perfil psicológico resultante

### Sección 15: Plan de Intervención (Obligatorio)
- **modelo_terapeutico**: Modelo terapéutico utilizado
- **tecnicas_terapeuticas**: Técnicas a emplear
- **objetivos_terapia**: Objetivos de la terapia
- **frecuencia_sesiones**: Frecuencia de sesiones recomendada
- **pronostico**: Pronóstico

---

## 📋 FICHA 09: ORTOPEDIA Y TRAUMATOLOGÍA

**Descripción**: Consulta ortopédica para enfermedades del sistema musculoesquelético.

### Incluir todos los campos de Medicina General +:

### Sección 11: motivo de Consulta Ortopédico (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| tipo_consulta | selección | Primera vez, control, postquirúrgico |
| mecanismo_lesion | texto | Cómo occurred la lesión (trauma) |
| tiempo_evolucion | texto | Tiempo de evolución |
| tratamiento_previos | texto | Tratamientos previos realizados |

### Sección 12: Examen del Sistema Locomotor (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| inspeccion | texto | Inspección (deformidades, edema, atrofia) |
| palpacion | texto | Puntos dolorosos |
| movilidad_activa | texto | Movimiento activo |
| movilidad_pasiva | texto | Movimiento pasivo |
| fuerza_muscular | texto | Fuerza muscular (0-5) |
| sensibilidad | texto | Sensibilidad |
| pulsos | texto | Pulsos distales |
| status_articular | texto | Estado de la articulación afectada |

### Sección 13: Exam Specific según Región (Obligatorio)
- **columna_vertebral**: Evaluación de columna (cervical, dorsal, lumbar)
- **miembro_superior**: Evaluación de hombro, codo, muñeca, mano
- **miembro_inferior**: Evaluación de cadera, rodilla, tobillo, pie
- **cintura_escapular**: Evaluación de cinturón escapular
- **cintura_pelvica**: Evaluación de cinturón pélvico

### Sección 14: Estudios de Imagen (Opcional)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| radiografias | texto | Hallazgos radiográficos |
| tomografia | texto | Hallazgos de TC |
| resonancia | texto | Hallazgos de RMN |
| densitometria | texto | Resultados de densitometría |

### Sección 15: Clasificación y Tratamiento (Obligatorio)
- **diagnostico_ortopedico**: Diagnóstico específico
- **clasificación_lesión**: Clasificación de la lesión si aplica
- **inmovilización': Tipo de inmovilización recomendada
- **cirugia_indicada': Indicación quirúrgica
- **fisioterapia_indicada': Indicación de fisioterapia
- **pronostico': Prognosis

---

## 📋 FICHA 10: OTORRINOLARINGOLOGÍA

**Descripción**: Consulta ORL para enfermedades de oído, nariz y garganta.

### Incluir todos los campos de Medicina General +:

### Sección 11: Síntomas ORL (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| hipoacusia | sí/no | Disminución de la audición |
| tinnitus | sí/no | Zumbidos en los oídos |
| otalgia | sí/no | Dolor de oído |
| otorrea | sí/no | Secreción del oído |
| vertigo | sí/no | Vértigo |
| rinorrea | sí/no | Secreción nasal |
| congestion_nasal | sí/no | Nariz tapada |
| epistaxis | sí/no | Sangrado nasal |
| dolor_nasal | sí/no | Dolor nasal |
| disfonia | sí/no | Cambio en la voz |
| odinofagia | sí/no | Dolor al tragar |
| disfagia | sí/no | Dificultad para tragar |
| otorragia | sí/no | Sangrado del oído |

### Sección 12: Examen Otorrinolaringológico (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| oido_derecho | texto | Hallazgos en oído derecho |
| oido_izquierdo | texto | Hallazgos en oído izquierdo |
| nariz | texto | Hallazgos en examen nasal |
| senos_paranasales | texto | Estado de senos paranasales |
| faringe | texto | Estado de faringe |
| laringe | texto | Estado de laringe |
| cuello | texto | Evaluación de cuello y adenopatías |

### Sección 13: Pruebas Específicas (Opcional)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| audiometria | texto | Resultados de audiometría |
| impedanciometria | texto | Resultados de impedanciometría |
| nasofibrolaringoscopia | texto | Hallazgos de nasofibrolaringoscopia |
| prueba_vestibular | texto | Pruebas vestibulares |

### Sección 14: Imagen (Opcional)
- **radiografia_senos**: Hallazgos radiográficos de senos
- **tomografia_senos': Hallazgos de TC de senos
- **resonancia_cabeza': Hallazgos de RMN de cabeza

---

## 📋 FICHA 11: OFTALMOLOGÍA

**Descripción**: Consulta oftalmológica para enfermedades de los ojos y sistema visual.

### Incluir todos los campos de Medicina General +:

### Sección 11: Síntomas Oftalmológicos (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| baja_agudeza_visual | sí/no | Disminución de la visión |
| dolor_ocular | sí/no | Dolor en el ojo |
| enrojecimiento | sí/no | Ojo rojo |
| secrecion | sí/no | Secreción ocular |
| lagrimeo | sí/no | Lagrimeo excesivo |
| fotofobia | sí/no | Sensibilidad a la luz |
| moscas_volantes | sí/no | Moscas volantes |
| halos | sí/no | Halos alrededor de luces |
| diplopia | sí/no | Visión doble |
| quemazon | sí/no | Ardor ocular |
| prurito | sí/no | Picazón ocular |

### Sección 12: Agudeza Visual (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| av_sc_od | texto | Agudeza visual sin corrección OD |
| av_sc_oi | texto | Agudeza visual sin corrección OI |
| av_cc_od | texto | Agudeza visual con corrección OD |
| av_cc_oi | texto | Agudeza visual con corrección OI |
| av_pin_od | texto | Agudeza con pinhole OD |
| av_pin_oi | texto | Agudeza con pinhole OI |

### Sección 13: Examen Biomicroscópico (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| segmento_anterior_od | texto | Hallazgos en segmento anterior OD |
| segmento_anterior_oi | texto | Hallazgos en segmento anterior OI |
| cornea_od | texto | Estado de córnea OD |
| cornea_oi | texto | Estado de córnea OI |
| Cristalino_od | texto | Estado del cristalino OD |
| cristalino_oi | texto | Estado del cristalino OI |

### Sección 14: Examen de Fondo de Ojo (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| fondo_od | texto | Hallazgos fondo de ojo OD |
| fondo_oi | texto | Hallazgos fondo de ojo OI |
| papila_od | texto | Estado de papila OD |
| papila_oi | texto | Estado de papila OI |
| macula_od | texto | Estado de mácula OD |
| macula_oi | texto | Estado de mácula OI |
| retina_od | texto | Estado de retina OD |
| retina_oi | texto | Estado de retina OI |

### Sección 15: Pruebas Específicas (Opcional)
- **tonometria**: Resultados de tonometría
- **paquimetria**: Resultados de paquimetría
- **topografia': Resultados de topografía corneal
- **oct': Resultados de OCT

---

## 📋 FICHA 12: UROLOGÍA

**Descripción**: Consulta urológica para enfermedades del sistema urinario y genital masculino.

### Incluir todos los campos de Medicina General +:

### Sección 11: Síntomas Urinarios (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| disuria | sí/no | Dolor al orinar |
| polaquiuria | sí/no | Orinar frecuentemente |
| nocturia | sí/no | Orinar por la noche |
| urgencia_miccional | sí/no | Urgencia miccional |
| hematuria | sí/no | Sangre en la orina |
| piuria | sí/no | Pus en la orina |
| retencion_urinaria | sí/no | Incapacidad para orinar |
| goteo_postmiccional | sí/no | Goteo después de orinar |
| flujo_urinario_debil | sí/no | Chorro urinario débil |
| prostatismo | sí/no | Síntomas prostáticos |

### Sección 12: Síntomas Genitales (Obligatorio)
- **masa_escrotal**: Masa en escroto
- **dolor_escrotal**: Dolor en escroto
- **secrecion_uretral': Secreción uretral
- **lesiones_genitales': Lesiones en genitales
- **disfuncion_erectil': Disfunción eréctil
- **eyaculacion_precoz': Eyaculación temprana
- **infertilidad': Problemas de fertilidad

### Sección 13: Examen Físico Urológico (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| pene | texto | Hallazgos en pene |
| testiculos | texto | Hallazgos en testículos |
| epididimo | texto | Estado de epidídimo |
| escroto | texto | Estado de escroto |
| prostata | texto | Hallazgos de tacto rectal |
| region_inguinal | texto | Evaluación de ingles |

### Sección 14: Exámenes Especiales (Opcional)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| ecografia_renal | texto | Hallazgos de ecografía renal |
| ecografia_prostatica | texto | Hallazgos de ecografía prostática |
| uroflujometria | texto | Resultados de uroflujometría |
| psa | número | Antígeno prostático específico |

---

## 📋 FICHA 13: GASTROENTEROLOGÍA

**Descripción**: Consulta gastroenterológica para enfermedades del sistema digestivo.

### Incluir todos los campos de Medicina General +:

### Sección 11: Síntomas Digestivos (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| dolor_abdominal | sí/no | Dolor en el abdomen |
| localizacion_dolor | texto | Localización del dolor |
| caracteristicas_dolor | texto | Tipo de dolor |
| nauseas | sí/no | Náuseas |
| vomitos | sí/no | Vómitos |
| distension_abdominal | sí/no | Hinchazón abdominal |
| flatulencia | sí/no | Gases excesivos |
| pirosis | sí/no | Acidez |
| regurgitacion | sí/no | Regurgitación |
| disfagia | sí/no | Dificultad para tragar |
| saciedad_precoz | sí/no | Sensación de lleno rápido |
| melena | sí/no | Sangre digerida en heces |
| hematemesis | sí/no | Vómito con sangre |
| rectorragia | sí/no | Sangre fresca en heces |
| cambio_habito_intestinal | sí/no | Cambio en patrón de evacuación |
| sintomas_ano_rectales | texto | Síntomas ano-rectales |

### Sección 12: Hábitos Intestinales (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| frecuencia_deposiciones | número | Veces por día/semana |
| consistencia_heces | texto | Consistencia de las heces |
| esfuerzo_defecacion | texto | Esfuerzo para defecar |
| tenesmo | sí/no | Sensación de evacuación incompleta |

### Sección 13: Examen Físico Digestivo (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| abdomen_inspeccion | texto | Inspección del abdomen |
| abdomen_palpacion | texto | Hallazgos a la palpación |
| abdomen_percusion | texto | Hallazgos a la percusión |
| hepatomegalia | sí/no | Hígado agrandado |
| esplenomegalia | sí/no | Bazo agrandado |
| masas_abdominales | texto | Masas identificadas |
| ruidos_intestinales | texto | Ruidos intestinales |
| tacto_rectal | texto | Hallazgos del tacto rectal |

### Sección 14: Estudios Digestivos (Opcional)
- **endoscopia': Hallazgos endoscópicos
- **colonoscopia': Hallazgos de colonoscopia
- **ecografia_abdominal': Hallazgos de ecografía abdominal
- **tomografia': Hallazgos de TC abdominal

---

## 📋 FICHA 14: ENDOCRINOLOGÍA

**Descripción**: Consulta endocrinológica para enfermedades del sistema endocrino.

### Incluir todos los campos de Medicina General +:

### Sección 11: Síntomas Endocrinos (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| poliuria | sí/no | Orinar mucho |
| polidipsia | sí/no | Beber mucho |
| polifagia | sí/no | Comer mucho |
| perdida_peso | sí/no | Pérdida de peso inexplicada |
| ganancia_peso | sí/no | Aumento de peso inexplicado |
| fatiga | sí/no | Cansancio excesivo |
| somnolencia | sí/no | Sueño excesivo |
| intolerancia_frio | sí/no | Intolerancia al frío |
| intolerancia_calor | sí/no | Intolerancia al calor |
| cambios_piel | sí/no | Cambios en la piel |
| cambios_pelo | sí/no | Cambios en el cabello |
| cambios_unas | sí/no | Cambios en las uñas |

### Sección 12: Síntomas Tiroideos (Obligatorio)
- **bocio**: Bocio palpable
- **exoftalmos': Exoftalmos
- **temblor': Temblor de manos
- **taquicardia': Taquicardia
- **bradicardia': Bradicardia

### Sección 13: Síntomas Diabetes (Obligatorio)
- **sintomas_hiperglucemia': Síntomas de hiperglucemia
- **sintomas_hipoglucemia': Síntomas de hipoglucemia
- **complicaciones_diabetes': Complicaciones de diabetes previas

### Sección 14: Examen Endocrino (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| thyroid | texto | Hallazgos en tiroides |
| piel | texto | Estado de la piel |
|脂肪_distribucion': Distribución de grasa corporal |
| tejido_conectivo': Estado de tejido conectivo |
| signos_cushing': Signos de síndrome de Cushing |
| signos_acromegalia': Signos de acromegalia |

### Sección 15: Datos de Laboratorio (Opcional)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| glucosa_sanguinea | número | Glucosa en sangre |
| hemoglobina_glicosilada | número | HbA1c |
| perfil_lipidico | texto | Perfil lipídico |
| hormono_tiroideo | texto | Hormonas tiroideas |
| cortisol | número | Cortisol sérico |
| insulina | número | Insulina sérica |

---

## 📋 FICHA 15: NEUROLOGÍA

**Descripción**: Consulta neurológica para enfermedades del sistema nervioso.

### Incluir todos los campos de Medicina General +:

### Sección 11: Síntomas Neurológicos (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| cefalea | sí/no | Dolor de cabeza |
| tipo_cefalea | texto | Tipo de cefalea |
| mareo | sí/no | Mareo |
| tipo_mareo | texto | Tipo de mareo |
| debilidad | sí/no | Debilidad muscular |
| localizacion_debilidad | texto | Localización de la debilidad |
| sensibilidad_anormal | sí/no | Sensibilidad anormal |
| localizacion_sensibilidad | texto | Localización de alteración sensitiva |
| Alteraciones_marcha | sí/no | Alteraciones al caminar |
| convulsiones | sí/no | Convulsiones |
| alteracion_conciencia | sí/no | Alteración de la conciencia |
| alteracion_lenguaje | sí/no | Alteración del lenguaje |
| alteracion_memoria | sí/no | Problemas de memoria |
| alteracion_suenio | sí/no | Alteraciones del sueño |

### Sección 12: Examen Neurológico (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| estado_conciencia | texto | Nivel de conciencia |
| orientacion | texto | Orientación (tiempo, espacio, persona) |
| lenguaje | texto | Lenguaje (espontáneo, comprensión, repetición) |
| memoria | texto | Memoria (inmediata, reciente, remota) |
| craneales_1_12 | texto | Pares craneales I-XII |
| fuerza_muscular | texto | Fuerza muscular (0-5) por grupos |
| tono_muscular | texto | Tono muscular |
| sensibilidad | texto | Sensibilidad (superficial, profunda) |
| coordinacion | texto | Coordinación (dedo-nariz, talón-rodilla) |
| reflejos | texto | Reflejos osteotendinosos |
| reflejos_patologicos | texto | Reflejos patológicos |
| marcha | texto | Patrón de marcha |
| equilibrio | texto | Equilibrio |

### Sección 13: Examen de Señales de Localización (Obligatorio)
- **signos_meningeos': Signos de irritación meníngea
- **signos_focales': Signos neurológicos focales
- **sindromes': Síndromes neurológicos identificados

### Sección 14: Estudios Neurológicos (Opcional)
- **electroencefalograma': Resultados de EEG
- **electromiografia': Resultados de EMG
- **tomografia': Hallazgos de TC craneal
- **resonancia': Hallazgos de RMN craneal

---

## 📋 FICHA 16: NUTRICIÓN Y DIETÉTICA

**Descripción**: Consulta nutricional para evaluación y manejo de la nutrición.

### Incluir todos los campos de Medicina General +:

### Sección 11: Historia Alimentaria (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| numero_comidas_dia | número | Número de comidas al día |
| horario_comidas | texto | Horarios de comidas |
| lugar_comidas | texto | Dónde come обычно |
| apetito | selección | Normal, aumentado, disminuido |
| preferencias_alimentarias | texto | Preferencias alimentarias |
| restricciones_alimentarias | texto | Restricciones alimentarias (religiosas, allergies, etc.) |
| consumo_agua | número | Consumo de agua en ml/día |
| consumo_azucares | texto | Consumo de azúcares y carbohidratos refinados |
| consumo_grasas | texto | Consumo de grasas |
| consumo_sodio | texto | Consumo de sodio |
| consumo_alcohol | texto | Consumo de alcohol |

### Sección 12: Evaluación del Estado Nutricional (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| peso_actual | número | Peso actual en kg |
| peso_usual | número | Peso usual en kg |
| peso_deseado | número | Peso deseado en kg |
| talla | número | Talla en cm |
| imc | número | Índice de masa corporal |
| clasificacion_imc | texto | Clasificación del IMC |
| circunferencia_cintura | número | Circunferencia de cintura en cm |
| circunferencia_cadera | número | Circunferencia de cadera en cm |
| ratio_cintura_cadera | número | Ratio cintura/cadera |
| pliegues_cutaneos | texto | Pliegues cutáneos |
| masa_muscular | texto | Evaluación de masa muscular |

### Sección 13: Bioquímica Nutricional (Opcional)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| hemoglobina | número | Hemoglobina |
| albumina | número | Albúmina |
| hierro_serico | número | Hierro sérico |
| ferritina | número | Ferritina |
| vitamina_d | número | Vitamina D |
| vitamina_b12 | número | Vitamina B12 |
| folato | número | Folato |
|锌 | número | Zinc |
| calcio | número | Calcio |

### Sección 14: Diagnóstico Nutricional (Obligatorio)
- **diagnostico_nutricional': Diagnóstico nutricional
- **factor_riesgo_nutricional': Factores de riesgo nutricional
- **enfermedad_nutricion': Estado nutricional relacionado con enfermedad

### Sección 15: Plan Nutricional (Obligatorio)
- **plan_alimentario': Plan alimentario recomendado
- **suplementacion': Suplementos nutricionales recomendados
- **objetivos_peso': Objetivos de peso
- **tiempo_seguimiento': Tiempo de seguimiento

---

## 📋 FICHA 17: FISIATRÍA Y REHABILITACIÓN

**Descripción**: Consulta de medicina física y rehabilitación.

### Incluir todos los campos de Medicina General +:

### Sección 11: Limitación Funcional (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| movilidad_cama | sí/no | Capacidad de moverse en la cama |
| transferencia | sí/no | Capacidad de transferencia (cama-silla, etc.) |
| deambulacion | sí/no | Capacidad de caminar |
| tipo_deambulacion | texto | Tipo de deambulación (independiente, con ayuda, etc.) |
| escaleras | sí/no | Capacidad de subir/bajar escaleras |
| alimentacion | sí/no | Capacidad de alimentarse autonomously |
| aseo | sí/no | Capacidad de realizar higiene personal |
| vestimenta | sí/no | Capacidad de vestirse/desvestirse |
| control_esfinteres | sí/no | Control de esfínteres |

### Sección 12: Evaluación Musculoesquelética (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| tono_muscular | texto | Tono muscular |
| fuerza_muscular | texto | Fuerza muscular (escala 0-5) |
| rango_movimiento | texto | Rango de movimiento articular |
| dolor | sí/no | Presencia de dolor |
| intensidad_dolor | número | Intensidad del dolor (escala 0-10) |
| tipo_dolor | texto | Tipo de dolor |
| postura | texto | Evaluación postural |

### Sección 13: Evaluación Neuromuscular (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| sensibilidad | texto | Sensibilidad (táctil, propioceptiva, etc.) |
| equilibrios | texto | Equilibrio (estático, dinámico) |
| coordinacion | texto | Coordinación |
| reflejos | texto | Reflejos |

### Sección 14: Escalas Funcionales (Opcional)
- **indice_barthel**: Índice de Barthel (actividades básicas)
- **indice_katz**: Índice de Katz
- **escala_fim': Escala de Independencia Funcional (FIM)

### Sección 15: Plan de Rehabilitación (Obligatorio)
- **modalidades_tratamiento': Modalidades de tratamiento recomendadas
- **ejercicios': Ejercicios prescritos
- **ayudas_tecnicas': Ayudas técnicas recomendadas
- **objetivos_rehabilitacion': Objetivos de la rehabilitación
- **pronostico_funcional': Pronóstico funcional

---

## 📋 FICHA 18: MEDICINA INTERNA

**Descripción**: Consulta de medicina interna para pacientes adultos con enfermedades múltiples.

### Incluir todos los campos de Medicina General +:

### Sección 11: Problemas de Salud Activos (Obligatorio)
- **lista_problemas**: Lista de problemas de salud activos
- **problema_principal': Problema por el que consulta actualmente
- **problemas_secundarios': Otros problemas de salud

### Sección 12: Comorbilidades (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| enfermedades_cronicas | texto | Enfermedades crónicas existentes |
| tratamiento_actual | texto | Tratamientos actuales |
| interacciones_medicamentosas | texto | Posibles interacciones medicamentosas |
| adherence_tratamiento | texto | Adherencia al tratamiento |

### Sección 13: Evaluación Geriátrica (Si paciente > 65 años) (Opcional)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| funcional_baseline | texto | Línea base funcional |
| cognitivo | texto | Función cognitiva |
| emocional | texto | Estado emocional |
| riesgo_caidas | texto | Riesgo de caídas |
| estado_nutricional | texto | Estado nutricional |
| soporte_social | texto | Soporte social disponible |

### Sección 14: Medicina Basada en Evidencia (Opcional)
- **guia_clinica_referencia': Guías clínicas de referencia aplicadas
- **nivel_evidencia': Nivel de evidencia para decisiones terapéuticas
- **medicina_personalizada': Consideraciones de medicina personalizada

---

## 📋 FICHA 19: NEUMOLOGÍA

**Descripción**: Consulta neumológica para enfermedades del sistema respiratorio.

### Incluir todos los campos de Medicina General +:

### Sección 11: Síntomas Respiratorios (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| tos | sí/no | Tos persistente |
| caracteristicas_tos | texto | Características de la tos |
| expectoracion | sí/no | Expectoración |
| caracteristicas_expectoracion | texto | Características del esputo |
| disnea | sí/no | Dificultad respiratoria |
| grado_disnea | selección | Grado de disnea (escala MRC) |
| sibilancias | sí/no | Sibilancias |
| dolor_toracico | sí/no | Dolor torácico |
| hemoptisis | sí/no | Tos con sangre |
| apneas | sí/no | Pausas respiratorias durante el sueño |

### Sección 12: Función Respiratoria (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| frecuencia_respiratoria | número | Respiraciones por minuto |
| uso_musculos_accesorios | sí/no | Uso de músculos accessory |
| cianosis | sí/no | Cianosis |
| clubbing | sí/no | Dedos en palillo de tambor |
| tirage | sí/no | Tiraje intercostal |

### Sección 13: Examen Pulmonar (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| inspection_toracica | texto | Inspección del tórax |
| palpacion | texto | Hallazgos a la palpación |
| percusion | texto | Hallazgos a la percusión |
| auscultacion_pulmonar | texto | Hallazgos auscultatorios |
| auscultacion_cardiaca | texto | Hallazgos cardíacos |

### Sección 14: Pruebas de Función Pulmonar (Opcional)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| espirometria | texto | Resultados de espirometría |
| capacidad_pulmonar | texto | Capacidad pulmonar total |
| diffusion_co | texto | Factor de transferencia de CO |

### Sección 15: Estudios de Imagen (Opcional)
- **radiografia_torax': Hallazgos radiográficos
- **tomografia_torax': Hallazgos de TC de tórax
- **resonancia_torax': Hallazgos de RMN

---

## 📋 FICHA 20: REUMATOLOGÍA

**Descripción**: Consulta reumatológica para enfermedades del sistema musculoesquelético y autoinmunes.

### Incluir todos los campos de Medicina General +:

### Sección 11: Síntomas Reumatológicos (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| artralgia | sí/no | Dolor articular |
| Artritis | sí/no | Inflamación articular |
| rigidez_matinal | sí/no | Rigidez matinal |
| tiempo_rigidez | número | Duración de la rigidez en minutos |
| tumefaccion | sí/no | Tumefacción articular |
| deformidades | sí/no | Deformidades articulares |
| debilidad_muscular | sí/no | Debilidad muscular |
| fatiga | sí/no | Fatiga excesiva |

### Sección 12: Distribución Articular (Obligatorio)
- **articulaciones_afectadas': Articulaciones afectadas
- **patron_afectacion': Patrón de afectación (simétrico, asimétrico)
- **axial_periferica': Afectación axial o periférica

### Sección 13: Síntomas Extraarticulares (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| sintomas_piel | texto | Síntomas en piel |
| sintomas_ojos | texto | Síntomas oculares |
| sintomas_corazon | texto | Síntomas cardíacos |
| sintomas_pulmon | texto | Síntomas pulmonares |
| sintomas_renal | texto | Síntomas renales |
| sintomas_snc | texto | Síntomas del sistema nervioso |
| sintomas_gi | texto | Síntomas gastrointestinales |

### Sección 14: Examen Musculoesquelético (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| articulaciones_examen | texto | Articulaciones a la exploración |
| signofy_edema | sí/no | Signo de edema |
| dolor_palpitacion | sí/no | Dolor a la palpación |
| rango_movimiento | texto | Rango de movimiento |
| deformidades | texto | Deformidades identificadas |
| nodulos | texto | Nódulos articulares |

### Sección 15: Pruebas Reumatológicas (Opcional)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| factor_reumatoideo | texto | Factor reumatoideo |
| anti_ccp | texto | Anticuerpos anti-CCP |
| ana | texto | Anticuerpos antinucleares |
| vsg | número | Velocidad de eritrosedimentación |
| proteinac_reactiva | número | Proteína C reactiva |
| acido_urico | número | Ácido úrico |

---

## 📋 FICHA 21: INFECTOLOGÍA

**Descripción**: Consulta infectológica para enfermedades infecciosas y tropicales.

### Incluir todos los campos de Medicina General +:

### Sección 11: Síntomas Infecciosos (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| fiebre | sí/no | Presencia de fiebre |
| tipo_fiebre | texto | Tipo de fiebre (continua, intermitente, etc.) |
| duracion_fiebre | número | Duración de la fiebre en días |
| sudoracions | sí/no | Sudoración profusa |
| escalofrios | sí/no | Escalofríos |
| perdida_apetito | sí/no | Pérdida de apetito |
| perdida_peso | sí/no | Pérdida de peso |
| fatiga_intensa | sí/no | Fatiga intensa |

### Sección 12: Síntomas por Sistema (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| respiratorios | texto | Síntomas respiratorios |
| gi | texto | Síntomas gastrointestinales |
| urinarios | texto | Síntomas urinarios |
| neurologicos | texto | Síntomas neurológicos |
| piel | texto | Lesiones en la piel |
| articulatorio_muscular | texto | Síntomas articulares/musculares |

### Sección 13: Factores de Riesgo Infeccioso (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| viajes_recientes | texto | Viajes recientes |
| exposicion_animales | texto | Exposición a animales |
| exposicion_vectores | texto | Exposición a vectores (mosquitos, garrapatas) |
| contacto_enfermos | texto | Contacto con personas enfermas |
| hospitalizacion_reciente | texto | Hospitalización reciente |
| cirugia_reciente | texto | Cirugía reciente |
| antibiotic_previo | texto | Antibioticoterapia previa |

### Sección 14: Examen Físico Infectológico (Obligatorio)
- **estado_general': Estado general del paciente
- **hidratacion': Estado de hidratación
- **lesiones_piel': Lesiones en la piel
- **adenopatias': Adenopatías
- **organomegalias': Hepatomegalia/esplenomegalia

### Sección 15: Laboratorio Infeccioso (Opcional)
- **hemograma': Hallazgos del hemograma
- **bioquimica': Hallazgos bioquímicos relevantes
- **cultivos': Resultados de cultivos
- **serologias': Resultados de serologías

---

## 📋 FICHA 22: HEMATOLOGÍA

**Descripción**: Consulta hematológica para enfermedades de la sangre y órganos hematopoyéticos.

### Incluir todos los campos de Medicina General +:

### Sección 11: Síntomas Hematológicos (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| fatiga | sí/no | Fatiga excesiva |
| debilidad | sí/no | Debilidad |
| mareo | sí/no | Mareo |
| palpitaciones | sí/no | Palpitaciones |
| disnea_esfuerzo | sí/no | Disnea al esfuerzo |
| palidez | sí/no | Palidez |
| ictericia | sí/no | Coloración amarillenta |
| fiebrerecurrente | sí/no | Fiebre recurrente |
| sudores_nocturnos | sí/no | Sudores nocturnos |
| perdida_peso | sí/no | Pérdida de peso |
| adenopatias | sí/no | Ganglios linfáticos agrandados |

### Sección 12: Síntomas de Sangrado (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| petéquias | sí/no | Petéquias |
| equimosis | sí/no | Equimosis o moretones |
| epistaxis | sí/no | Sangrado nasal |
| gengivorragia | sí/no | Sangrado de encías |
| hematemesis | sí/no | Vómito con sangre |
| melena | sí/no | Sangre en heces |
| hematoquezia | sí/no | Sangre fresca en heces |
| menorragia | sí/no | Sangrado menstrual abundante |
| hemartrosis | sí/no | Sangrado en articulaciones |

### Sección 13: Examen Hematológico (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| estado_general | texto | Estado general |
| piel_tegumentos | texto | Piel y tegumentos |
| adenopatias | texto | Ganglios linfáticos |
| corazon | texto | Examen cardíaco |
| pulmon | texto | Examen pulmonar |
| abdomen | texto | Abdomen (hígado, bazo) |

### Sección 14: Pruebas de Laboratorio Hematológico (Opcional)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| hemograma | texto | Resultados del hemograma |
| extendido_sanguineo | texto | Extendido de sangre periférica |
| coagulacion | texto | Pruebas de coagulación |
| ferromentina | texto | Ferritina, hierro sérico |
| vit_b12_folato | texto | Vit B12 y folato |
| ecocardiograma | texto | Ecocardiograma (si hay alteraciones cardíacas) |

### Sección 15: Estudios Especiales (Opcional)
- **biopsia_medula': Biopsia de médula ósea
- **citometria_flow': Citometría de flujo
- **cariotipo': Cariotipo
- **test_coombs': Test de Coombs

---

## 📋 FICHA 23: ONCOLOGÍA

**Descripción**: Consulta oncológica para diagnóstico, tratamiento y seguimiento del cáncer.

### Incluir todos los campos de Medicina General +:

### Sección 11: Historia del Tumor (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| tipo_cancer | texto | Tipo de cáncer/diagnóstico histopatológico |
| localizacion | texto | Localización del tumor primario |
| fecha_diagnostico | fecha | Fecha del diagnóstico |
| estadiaje | texto | Estadio del cáncer (TNM u otro) |
| grado_diferenciacion | texto | Grado de diferenciación |
| mutaciones | texto | Mutaciones o marcadores moleculares |

### Sección 12: Tratamiento oncológico Previo (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| cirugia | texto | Cirugía realizada |
| quimio | texto | Quimioterapia recibida |
| radioterapia | texto | Radioterapia recibida |
| terapiadirigida | texto | Terapia dirigida |
| immunotherapy | texto | Inmunoterapia |
| hormonoterapia | texto | Hormonoterapia |

### Sección 13: Síntomas Actuales (Obligatorio)
- **sintomas_tumor**: Síntomas relacionados con el tumor
- **sintomas_tratamiento**: Síntomas relacionados con el tratamiento
- **dolor': Dolor (intensidad, localización)
- **sintomas_constitucionales': Síntomas constitucionales

### Sección 14: Evaluación del Estado (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| performancestatus | selección | Estado funcional (ECOG/Karnofsky) |
| peso | número | Peso actual |
| perdida_peso_reciente | número | Pérdida de peso reciente (%) |
| apetito | texto | Apetito |
| sintomas_nutricionales | texto | Síntomas nutricionales |

### Sección 15: Plan de Tratamiento Oncológico (Obligatorio)
- **tratamiento_planificado': Tratamiento oncológico planificado
- **objetivo_tratamiento': Objetivo del tratamiento (curativo, paliativo)
- **pronostico': Pronóstico estimado
- **cuidados_paliativos': Necesidad de cuidados paliativos

---

## 📋 FICHA 24: NEFROLOGÍA

**Descripción**: Consulta nefrológica para enfermedades del riñón y sistema urinario.

### Incluir todos los campos de Medicina General +:

### Sección 11: Síntomas Renales (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| oliguria | sí/no | Baja producción de orina |
| poliuria | sí/no | Alta producción de orina |
| anuria | sí/no | Ausencia de producción de orina |
| hematuria | sí/no | Sangre en la orina |
| proteinuria | sí/no | Proteína en la orina |
| espuma_orina | sí/no | Espuma en la orina |
| dolor_flanco | sí/no | Dolor en el flanco |
| edema | sí/no | Edema |
| localizacion_edema | texto | Localización del edema |

### Sección 12: Función Renal (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| creatinina_serica | número | Creatinina sérica en mg/dL |
| fg_calculado | número | Filtrado glomerular calculado |
| nitrogeno_urea | número | Nitrógeno de urea en sangre |
| sodio_serico | número | Sodio sérico |
| potasio_serico | número | Potasio sérico |
| cloretos | número | Cloruro |
| bicarbonate | número | Bicarbonato |

### Sección 13: Análisis de Orina (Opcional)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| densidad | número | Densidad de la orina |
| ph | número | pH urinario |
| proteinuria_cuantitativa | número | Proteinuria en 24 horas |
| hematuria_microscopica | sí/no | Hematuria microscópica |
| cilindruria | texto | Cilindros en la orina |
| leucocituria | sí/no | Leucocitos en la orina |

### Sección 14: Examen Físico Nefrológico (Obligatorio)
- **estado_hidratacion': Estado de hidratación
- **edema': Presencia y distribución del edema
- **presion_arterial': Presión arterial
- **ruidos_cardiacos': Ruidos cardíacos (soplos)
- **pulmones': Examen pulmonar

### Sección 15: Estudios de Imagen (Opcional)
- **ecografia_renal': Hallazgos de ecografía renal
- **tomografia': Hallazgos de TC
- **resonancia': Hallazgos de RMN

---

## 📋 FICHA 25: GERIATRÍA

**Descripción**: Consulta geriátrica para pacientes de edad avanzada con enfoque integral.

### Incluir todos los campos de Medicina General +:

### Sección 11: Valoración Geriátrica Integral (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| estado_funcional_baseline | texto | Estado funcional basal |
| estado_funcional_actual | texto | Estado funcional actual |
| dependencia_actividades_basicas | texto | Dependencia en ABVD |
| dependencia_actividades_instrumentales | texto | Dependencia en AIVD |

### Sección 12: Estado Cognitivo (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| orientacion | texto | Orientación (tiempo, espacio, persona) |
| memoria_inmediata | texto | Memoria inmediata |
| memoria_reciente | texto | Memoria reciente |
| memoria_remota | texto | Memoria remota |
| atencion | texto | Atención |
| lenguaje | texto | Lenguaje |
| funciones_ejecutivas | texto | Funciones ejecutivas |
| prueba_cognitiva | texto | Prueba cognitiva aplicada y resultado |

### Sección 13: Estado Emocional (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| sintomas_depresivos | sí/no | Síntomas depresivos |
| sintomas_ansiosos | sí/no | Síntomas ansiosos |
| escala_depresion | número | Escala de depresión (GDS) |
| cambios_conducta | texto | Cambios de conducta |

### Sección 14: Riesgo de Caídas (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| antecedent_caidas | sí/no | Caídas previas |
| num_caidas | número | Número de caídas |
| miedo_caer | sí/no | Miedo a caer |
| equilibrio | texto | Evaluación del equilibrio |
| marcha | texto | Evaluación de la marcha |
| test_up_go | número | Test "Up and Go" en segundos |
| riesgo_caida | texto | Nivel de riesgo de caída |

### Sección 15: Estado Nutricional y Social (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| peso | número | Peso actual |
| perdida_peso_involuntaria | sí/no | Pérdida de peso involuntaria |
| apetito | texto | Apetito |
| estado_nutricional | texto | Estado nutricional |
| red_apoyo | texto | Red de apoyo |
| cuidador_principal | texto | Cuidador principal |
| recursos_sociales | texto | Recursos sociales disponibles |
| situacion_vivienda | texto | Situación de vivienda |

---

## 📋 FICHA 26: ECografía

**Descripción**: Solicitud y reporte de estudios ecográficos.

### Incluir todos los campos de Medicina General +:

### Sección 11: Datos del Estudio Ecográfico (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| tipo_ecografia | selección | Tipo de ecografía solicitada |
| area_cuerpo | texto | Área del cuerpo a estudiar |
| motivo_estudio | texto | Motivo del estudio |
| hallazgos_clinicos | texto | Hallazgos clínicos relevantes |

### Sección 12: Hallazgos Ecográficos (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| organo_evaluado | texto | Órgano evaluado |
| hallazgos_normales | texto | Hallazgos normales |
| hallazgos_anormales | texto | Hallazgos anormales |
| masas | texto | Masas identificadas |
| lesiones | texto | Lesiones identificadas |
| fluide | texto | Presencia de líquido |

### Sección 13: Medidas (Opcional)
- **medidas_organo': Medidas del órgano estudiado
- **diametros': Diámetros de estructuras
- **volumenes': Volúmenes

### Sección 14: Conclusiones (Obligatorio)
- **interpretacion': Interpretación de los hallazgos
- **impresion_diagnostica': Impresión diagnóstica
- **recomendaciones': Recomendaciones

### Sección 15: Limitaciones del Estudio (Opcional)
- **limitaciones_tecnicas': Limitaciones técnicas del estudio
- **comparacion_previa': Comparación con estudios previos

---

## 📋 FICHA 27: RADIOLOGÍA

**Descripción**: Solicitud y reporte de estudios radiológicos.

### Incluir todos los campos de Medicina General +:

### Sección 11: Datos del Estudio Radiológico (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| tipo_estudio | selección | Tipo de estudio radiológico solicitado |
| proyeccion | texto | Proyección o proyecciones realizadas |
| region_anatomica | texto | Región anatómica a estudiar |
| motivo_estudio | texto | Motivo del estudio |

### Sección 12: Hallazgos Radiológicos (Obligatorio)
| Campo | Tipo | Descripción |
|-------|------|-------------|
| calidad_estudio | texto | Calidad del estudio |
| hallazgos_normales | texto | Hallazgos normales |
| hallazgos_patologicos | texto | Hallazgos patológicos |
| opacidades | texto | Opacidades o sombras anormales |
| fractures | texto | Fracturas si aplica |
| lesiones_oseas | texto | Lesiones óseas |
| lesiones_tecblandos | texto | Lesiones de tejidos blandos |

### Sección 13: Correlación Clínica (Obligatorio)
- **hallazgos_clinicos': Hallazgos clínicos previos
- **correlacion': Correlación con la clínica del paciente
- **comparacion_previa': Comparación con estudios previos

### Sección 14: Impresión Diagnóstica (Obligatorio)
- **impresion': Impresión diagnóstica
- **recomendaciones': Recomendaciones adicionales
- **seguimiento': Seguimiento recomendado

### Sección 15: Hallazgos Incidentales (Opcional)
- **hallazgos_incidentales': Hallazgos incidentales encontrados
- **recomendacion_incidental': Recomendación para hallazgos incidentales

---

## 📋 ANEXO: MATRIZ DE CAMPOS COMUNES VS ESPECÍFICOS

| Campo | MG | MF | Ped | Gino | Card | Derm | Psiq | Psi | Orto | ORL | Oftal | Uro | Gastro | Endo | Neuro | Nutri | Fis | MI | Neum | Reu | Infec | Hema | Onco | Nefro | Ger | Eco | Rad |
|-------|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Signos Vitales | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Motivo de Consulta | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Antecedentes | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Examen Físico | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Diagnóstico | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Perinatal | - | - | ✓ | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Desarrollo | - | - | ✓ | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Cardiovascular | - | - | - | - | ✓ | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Dermatológico | - | - | - | - | - | ✓ | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Estado Mental | - | - | - | - | - | - | ✓ | ✓ | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| ORL | - | - | - | - | - | - | - | - | - | ✓ | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Oftalmológico | - | - | - | - | - | - | - | - | - | - | ✓ | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Urológico | - | - | - | - | - | - | - | - | - | - | - | ✓ | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Digestivo | - | - | - | - | - | - | - | - | - | - | - | - | ✓ | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Endocrino | - | - | - | - | - | - | - | - | - | - | - | - | - | ✓ | - | - | - | - | - | - | - | - | - | - | - | - | - |
| Neurológico | - | - | - | - | - | - | - | - | - | - | - | - | - | - | ✓ | - | - | - | - | - | - | - | - | - | - | - | - |
| Nutricional | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | ✓ | - | - | - | - | - | - | - | - | - | - | - |
| Funcional | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | ✓ | - | - | - | - | - | - | - | - | - | - |
| Respiratorio | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | ✓ | - | - | - | - | - | - | - | - |
| Reumatológico | - | - | - | - | - | - | - | - | ✓ | - | - | - | - | - | - | - | - | - | - | ✓ | - | - | - | - | - | - | - |
| Hematológico | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | ✓ | - | - | - | - | - |
| Oncológico | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | ✓ | - | - | - | - |
| Renal | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | ✓ | - | - | - |
| Geriátrico | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | ✓ | - | - |
| Ecográfico | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | ✓ | - |
| Radiológico | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | ✓ |

---

*Documento creado para planificación de implementación de fichas médicas diferenciadas por especialidad.*
*Última actualización: 2026-05-17*