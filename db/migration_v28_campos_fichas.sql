-- Migration: Insertar campos para todas las especialidades
-- Ejecutar: mysql -u admin -pLadilla12 dra_ossa_db < db/migration_v28_campos_fichas.sql

USE dra_ossa_db;

-- ============================================
-- MEDICINA FAMILIAR (especialidad_id = 1)
-- Secciones: 10-19
-- ============================================

-- Sección 10: Signos Vitales (8 campos)
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(10, 'tension_arterial', 'Tensión Arterial', 'texto', 1, 1, 1),
(10, 'frecuencia_cardiaca', 'Frec. Cardíaca', 'numero', 1, 2, 1),
(10, 'frecuencia_respiratoria', 'Frec. Respiratoria', 'numero', 0, 3, 1),
(10, 'temperatura', 'Temperatura °C', 'numero', 1, 4, 1),
(10, 'saturacion_oxigeno', 'Saturación O2', 'numero', 0, 5, 1),
(10, 'peso', 'Peso (kg)', 'numero', 0, 6, 1),
(10, 'talla', 'Talla (cm)', 'numero', 0, 7, 1),
(10, 'imc', 'IMC', 'calculado', 0, 8, 1);

-- Sección 11: Contexto Familiar (4 campos)
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(11, 'estructura_familiar', 'Estructura Familiar', 'texto', 1, 1, 1),
(11, 'num_integrantes', 'N° Integrantes', 'numero', 0, 2, 1),
(11, 'vivienda', 'Tipo Vivienda', 'texto', 0, 3, 1),
(11, 'servicios_basicos', 'Servicios Básicos', 'texto', 0, 4, 1);

-- Sección 12: Motivo de Consulta (2 campos)
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(12, 'motivo_principal', 'Motivo de Consulta', 'textarea', 1, 1, 3),
(12, 'tiempo_evolucion', 'Tiempo de Evolución', 'texto', 1, 2, 3);

-- Sección 13: Historia del Padecimiento (4 campos)
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(13, 'sintomas_principales', 'Síntomas Principales', 'textarea', 1, 1, 3),
(13, 'caracteristicas_sintomas', 'Características', 'textarea', 0, 2, 3),
(13, 'factores_agravantes', 'Factores Agravantes', 'texto', 0, 3, 1),
(13, 'factores_alivio', 'Factores de Alivio', 'texto', 0, 4, 1);

-- Sección 14: Antecedentes (6 campos)
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(14, 'antecedentes_patologicos', 'Patológicos', 'textarea', 1, 1, 2),
(14, 'antecedentes_quirurgicos', 'Quirúrgicos', 'textarea', 0, 2, 2),
(14, 'antecedentes_familiares', 'Familiares', 'textarea', 0, 3, 2),
(14, 'antecedentes_alergicos', 'Alérgicos', 'textarea', 0, 4, 2),
(14, 'medicamentos_actuales', 'Medicamentos Actuales', 'textarea', 0, 5, 2),
(14, 'habitos_toxicos', 'Hábitos Tóxicos', 'texto', 0, 6, 2);

-- Sección 15: Examen Físico (6 campos)
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(15, 'hallazgos_generales', 'Hallazgos Generales', 'textarea', 1, 1, 2),
(15, 'examen_cabeza_cuello', 'Cabeza y Cuello', 'texto', 0, 2, 1),
(15, 'examen_torax', 'Tórax', 'texto', 0, 3, 1),
(15, 'examen_abdomen', 'Abdomen', 'texto', 0, 4, 1),
(15, 'examen_extremidades', 'Extremidades', 'texto', 0, 5, 1),
(15, 'examen_neurologico', 'Neurológico', 'texto', 0, 6, 1);

-- Sección 16: Diagnóstico (3 campos)
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(16, 'diagnostico_presuntivo', 'Diagnóstico Presuntivo', 'textarea', 1, 1, 2),
(16, 'diagnostico_diferencial', 'Diagnóstico Diferencial', 'textarea', 0, 2, 2),
(16, 'codigo_cie10', 'Código CIE-10', 'texto', 0, 3, 1);

-- Sección 17: Plan de Manejo (4 campos)
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(17, 'tratamiento_farmacologico', 'Tratamiento Farmacológico', 'textarea', 1, 1, 2),
(17, 'tratamiento_no_farmacologico', 'Tratamiento No Farmacológico', 'textarea', 0, 2, 2),
(17, 'procedimientos', 'Procedimientos', 'texto', 0, 3, 1),
(17, 'examenes_solicitados', 'Exámenes Solicitados', 'texto', 0, 4, 1);

-- Sección 18: Recomendaciones (3 campos)
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(18, 'recomendaciones', 'Recomendaciones', 'textarea', 1, 1, 3),
(18, 'signos_alarma', 'Signos de Alarma', 'texto', 0, 2, 2),
(18, 'seguimiento', 'Seguimiento', 'texto', 0, 3, 1);

-- Sección 19: Observaciones (1 campo)
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(19, 'observaciones_adicionales', 'Observaciones Adicionales', 'textarea', 0, 1, 3);

-- ============================================
-- GINECOLOGÍA Y OBSTETRICIA (especialidad_id = 4)
-- Secciones: 31-41
-- ============================================

-- Sección 31: Signos Vitales
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(31, 'tension_arterial', 'Tensión Arterial', 'texto', 1, 1, 1),
(31, 'frecuencia_cardiaca', 'Frec. Cardíaca', 'numero', 1, 2, 1),
(31, 'frecuencia_respiratoria', 'Frec. Respiratoria', 'numero', 0, 3, 1),
(31, 'temperatura', 'Temperatura °C', 'numero', 1, 4, 1),
(31, 'saturacion_oxigeno', 'Saturación O2', 'numero', 0, 5, 1),
(31, 'peso', 'Peso (kg)', 'numero', 0, 6, 1);

-- Sección 32: Historia Ginecológica
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(32, 'menarquia', 'Menarquía (años)', 'numero', 0, 1, 1),
(32, 'menopausia', 'Menopausia', 'checkbox', 0, 2, 1),
(32, 'fecha_ultima_menstruacion', 'Fecha Última Menstruación', 'fecha', 0, 3, 1),
(32, 'duracion_ciclo', 'Duración Ciclo (días)', 'numero', 0, 4, 1),
(32, 'regularidad_ciclo', 'Regularidad Ciclo', 'texto', 0, 5, 1),
(32, 'flujo_menstrual', 'Flujo Menstrual', 'texto', 0, 6, 1),
(32, 'dismenorrea', 'Dismenorrea', 'checkbox', 0, 7, 1),
(32, 'fecha_ultimo_pap', 'Fecha Último PAP', 'fecha', 0, 8, 1),
(32, 'resultado_pap', 'Resultado PAP', 'texto', 0, 9, 1);

-- Sección 33: Historia Obstétrica
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(33, 'gestas', 'Gestas', 'numero', 0, 1, 1),
(33, 'partos', 'Partos', 'numero', 0, 2, 1),
(33, 'abortos', 'Abortos', 'numero', 0, 3, 1),
(33, 'cesareas', 'Cesáreas', 'numero', 0, 4, 1),
(33, 'hijos_vivos', 'Hijos Vivos', 'numero', 0, 5, 1),
(33, 'complicembarazos_previos', 'Complicaciones Embarazos Previos', 'textarea', 0, 6, 2);

-- Sección 34: Anticoncepción
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(34, 'metodo_anticonceptivo_actual', 'Método Actual', 'texto', 0, 1, 2),
(34, 'anticonceptivos_hormonales', 'Anticonceptivos Hormonales', 'checkbox', 0, 2, 1),
(34, 'dispositivo_intrauterino', 'DIU', 'checkbox', 0, 3, 1),
(34, 'fecha_insercion_diu', 'Fecha Inserción DIU', 'fecha', 0, 4, 1);

-- Sección 35: Embarazo Actual
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(35, 'edad_gestacional', 'Edad Gestacional (semanas)', 'numero', 0, 1, 1),
(35, 'fecha_probable_parto', 'Fecha Probable Parto', 'fecha', 0, 2, 1),
(35, 'movimientos_fetales', 'Movimientos Fetales/hora', 'numero', 0, 3, 1),
(35, 'altura_uterina', 'Altura Uterina (cm)', 'numero', 0, 4, 1),
(35, 'presentacion_fetal', 'Presentación Fetal', 'texto', 0, 5, 1),
(35, 'frecuencia_cardiaca_fetal', 'FC Fetal', 'numero', 0, 6, 1);

-- Sección 36: Motivo de Consulta
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(36, 'motivo_principal', 'Motivo de Consulta', 'textarea', 1, 1, 3),
(36, 'tiempo_evolucion', 'Tiempo de Evolución', 'texto', 1, 2, 3);

-- Sección 37: Examen Ginecológico
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(37, 'examen_mamas', 'Examen de Mamas', 'textarea', 0, 1, 2),
(37, 'examen_pelvico', 'Examen Pélvico', 'textarea', 0, 2, 2),
(37, 'especulo', 'Hallazgos Espéculo', 'textarea', 0, 3, 3);

-- Sección 38: Diagnóstico
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(38, 'diagnostico_presuntivo', 'Diagnóstico', 'textarea', 1, 1, 3),
(38, 'codigo_cie10', 'Código CIE-10', 'texto', 0, 2, 1);

-- Sección 39: Plan de Manejo
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(39, 'tratamiento_farmacologico', 'Tratamiento', 'textarea', 1, 1, 2),
(39, 'procedimientos', 'Procedimientos', 'texto', 0, 2, 2),
(39, 'examenes_solicitados', 'Exámenes', 'texto', 0, 3, 1);

-- Sección 40: Recomendaciones
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(40, 'recomendaciones', 'Recomendaciones', 'textarea', 1, 1, 3),
(40, 'signos_alarma', 'Signos de Alarma', 'texto', 0, 2, 2),
(40, 'seguimiento', 'Seguimiento', 'texto', 0, 3, 1);

-- Sección 41: Observaciones
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(41, 'observaciones_adicionales', 'Observaciones', 'textarea', 0, 1, 3);

-- ============================================
-- CARDIOLOGÍA (especialidad_id = 5)
-- Secciones: 42-52
-- ============================================

-- Sección 42: Signos Vitales
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(42, 'tension_arterial', 'Tensión Arterial', 'texto', 1, 1, 1),
(42, 'frecuencia_cardiaca', 'Frec. Cardíaca', 'numero', 1, 2, 1),
(42, 'frecuencia_respiratoria', 'Frec. Respiratoria', 'numero', 0, 3, 1),
(42, 'temperatura', 'Temperatura °C', 'numero', 1, 4, 1),
(42, 'saturacion_oxigeno', 'Saturación O2', 'numero', 0, 5, 1),
(42, 'peso', 'Peso (kg)', 'numero', 0, 6, 1);

-- Sección 43: Historia Cardiovascular
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(43, 'dolor_precordial', 'Dolor Precordial', 'checkbox', 0, 1, 1),
(43, 'caracteristicas_dolor', 'Características Dolor', 'texto', 0, 2, 1),
(43, 'disnea', 'Disnea', 'checkbox', 0, 3, 1),
(43, 'clases_funcional', 'Clase Funcional NYHA', 'texto', 0, 4, 1),
(43, 'palpitaciones', 'Palpitaciones', 'checkbox', 0, 5, 1),
(43, 'mareo', 'Mareo', 'checkbox', 0, 6, 1),
(43, 'sincope', 'Síncope', 'checkbox', 0, 7, 1),
(43, 'edema_mmii', 'Edema MMII', 'checkbox', 0, 8, 1);

-- Sección 44: Factores de Riesgo
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(44, 'hipertension_arterial', 'Hipertensión Arterial', 'checkbox', 0, 1, 1),
(44, 'diabetes', 'Diabetes', 'checkbox', 0, 2, 1),
(44, 'dislipidemia', 'Dislipidemia', 'checkbox', 0, 3, 1),
(44, 'tabaquismo', 'Tabaquismo', 'texto', 0, 4, 1),
(44, 'sedentarismo', 'Sedentarismo', 'checkbox', 0, 5, 1),
(44, 'obesidad', 'Obesidad', 'checkbox', 0, 6, 1),
(44, 'historial_familiar_cv', 'Historial Familiar CV', 'texto', 0, 7, 2);

-- Sección 45: Examen Cardiovascular
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(45, 'ritmo_cardiaco', 'Ritmo Cardíaco', 'texto', 0, 1, 1),
(45, 'soplos', 'Soplos', 'texto', 0, 2, 1),
(45, 'ruidos_adicionales', 'Ruidos Adicionales', 'texto', 0, 3, 1),
(45, 'ingurgitacion_yugular', 'Ingurgitación Yugular', 'checkbox', 0, 4, 1),
(45, 'hepatomegalia', 'Hepatomegalia', 'checkbox', 0, 5, 1),
(45, 'edema_mmii', 'Edema MMII', 'checkbox', 0, 6, 1),
(45, 'varices', 'Varices', 'checkbox', 0, 7, 1);

-- Sección 46: Exámenes Cardiológicos
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(46, 'ecocardiograma', 'Ecocardiograma', 'textarea', 0, 1, 2),
(46, 'electrocardiograma', 'Electrocardiograma', 'textarea', 0, 2, 2),
(46, 'holter', 'Holter', 'texto', 0, 3, 1),
(46, 'test_esfuerzo', 'Test de Esfuerzo', 'texto', 0, 4, 1);

-- Sección 47: Clasificación
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(47, 'fraccion_eyeccion', 'Fracción de Eyección (%)', 'numero', 0, 1, 1),
(47, 'clase_nyha', 'Clase NYHA', 'texto', 0, 2, 1),
(47, 'score_fraccion', 'Score de Riesgo', 'texto', 0, 3, 1);

-- Sección 48: Motivo de Consulta
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(48, 'motivo_principal', 'Motivo de Consulta', 'textarea', 1, 1, 3),
(48, 'tiempo_evolucion', 'Tiempo de Evolución', 'texto', 1, 2, 3);

-- Sección 49: Diagnóstico
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(49, 'diagnostico_presuntivo', 'Diagnóstico', 'textarea', 1, 1, 3),
(49, 'codigo_cie10', 'Código CIE-10', 'texto', 0, 2, 1);

-- Sección 50: Plan de Manejo
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(50, 'tratamiento_farmacologico', 'Tratamiento', 'textarea', 1, 1, 2),
(50, 'tratamiento_no_farmacologico', 'Recomendaciones', 'textarea', 0, 2, 2),
(50, 'examenes_solicitados', 'Exámenes', 'texto', 0, 3, 1);

-- Sección 51: Recomendaciones
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(51, 'recomendaciones', 'Recomendaciones', 'textarea', 1, 1, 3),
(51, 'signos_alarma', 'Signos de Alarma', 'texto', 0, 2, 2),
(51, 'seguimiento', 'Seguimiento', 'texto', 0, 3, 1);

-- Sección 52: Observaciones
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(52, 'observaciones_adicionales', 'Observaciones', 'textarea', 0, 1, 3);

-- ============================================
-- PSIQUIATRÍA (especialidad_id = 7)
-- Secciones: 64-73
-- ============================================

-- Sección 64: Signos Vitales
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(64, 'tension_arterial', 'Tensión Arterial', 'texto', 1, 1, 1),
(64, 'frecuencia_cardiaca', 'Frec. Cardíaca', 'numero', 1, 2, 1),
(64, 'frecuencia_respiratoria', 'Frec. Respiratoria', 'numero', 0, 3, 1),
(64, 'temperatura', 'Temperatura °C', 'numero', 1, 4, 1),
(64, 'peso', 'Peso (kg)', 'numero', 0, 5, 1);

-- Sección 65: Estado Mental
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(65, 'apariencia_general', 'Apariencia General', 'texto', 1, 1, 2),
(65, 'comportamiento', 'Comportamiento', 'texto', 0, 2, 2),
(65, 'humor', 'Humor', 'texto', 0, 3, 1),
(65, 'afectividad', 'Afactividad', 'texto', 0, 4, 1),
(65, 'pensamiento_forma', 'Forma del Pensamiento', 'texto', 0, 5, 1),
(65, 'pensamiento_contenido', 'Contenido del Pensamiento', 'texto', 0, 6, 1),
(65, 'percepcion', 'Percepción', 'texto', 0, 7, 1),
(65, 'cognicion', 'Cognición', 'texto', 0, 8, 1),
(65, 'juicio', 'Juicio', 'texto', 0, 9, 1),
(65, 'introspeccion', 'Introspección', 'texto', 0, 10, 1);

-- Sección 66: Síntomas Psiquiátricos
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(66, 'sintomas_depresivos', 'Síntomas Depresivos', 'checkbox', 0, 1, 1),
(66, 'sintomas_ansiosos', 'Síntomas Ansiosos', 'checkbox', 0, 2, 1),
(66, 'sintomas_psicoticos', 'Síntomas Psicóticos', 'checkbox', 0, 3, 1),
(66, 'sintomas_obsesivos', 'Síntomas Obsesivos', 'checkbox', 0, 4, 1),
(66, 'sintomas_fobicos', 'Síntomas Fóbicos', 'checkbox', 0, 5, 1),
(66, 'sintomas_disociativos', 'Síntomas Disociativos', 'checkbox', 0, 6, 1),
(66, 'sintomas_somaticos', 'Síntomas Somáticos', 'checkbox', 0, 7, 1),
(66, 'sintomas_alimentarios', 'Síntomas Alimentarios', 'checkbox', 0, 8, 1),
(66, 'sintomas_suenio', 'Alteraciones del Sueño', 'texto', 0, 9, 2),
(66, 'sintomas_sexuales', 'Alteraciones Sexuales', 'texto', 0, 10, 2);

-- Sección 67: Historia Psiquiátrica
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(67, 'trastornos_previos', 'Trastornos Previos', 'textarea', 0, 1, 2),
(67, 'tratamientos_previos', 'Tratamientos Previos', 'textarea', 0, 2, 2),
(67, 'hospitalizaciones', 'Hospitalizaciones', 'texto', 0, 3, 1),
(67, 'intentos_suicidio', 'Intentos de Suicidio', 'texto', 0, 4, 1),
(67, 'historia_familiar_psiquiatrica', 'Historia Familiar Psiquiátrica', 'texto', 0, 5, 2);

-- Sección 68: Escalas de Evaluación
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(68, 'escala_depresion', 'Escala Depresión (PHQ-9)', 'numero', 0, 1, 1),
(68, 'escala_ansiedad', 'Escala Ansiedad (GAD-7)', 'numero', 0, 2, 1),
(68, 'escala_funcional', 'Escala Funcional (GAF)', 'numero', 0, 3, 1),
(68, 'escala_riesgo_suicidio', 'Riesgo Suicidio', 'numero', 0, 4, 1);

-- Sección 69: Plan de Tratamiento
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(69, 'intervenciones_farmacologicas', 'Intervenciones Farmacológicas', 'textarea', 1, 1, 2),
(69, 'intervenciones_psicologicas', 'Intervenciones Psicológicas', 'textarea', 0, 2, 2),
(69, 'intervenciones_sociales', 'Intervenciones Sociales', 'texto', 0, 3, 1),
(69, 'plan_seguimiento', 'Plan de Seguimiento', 'texto', 0, 4, 1),
(69, 'riesgo_suicidio', 'Nivel de Riesgo Suicidio', 'texto', 0, 5, 1);

-- Sección 70: Motivo de Consulta
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(70, 'motivo_principal', 'Motivo de Consulta', 'textarea', 1, 1, 3),
(70, 'tiempo_evolucion', 'Tiempo de Evolución', 'texto', 1, 2, 3);

-- Sección 71: Diagnóstico
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(71, 'diagnostico_presuntivo', 'Diagnóstico', 'textarea', 1, 1, 3),
(71, 'codigo_cie10', 'Código CIE-10', 'texto', 0, 2, 1);

-- Sección 72: Recomendaciones
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(72, 'recomendaciones', 'Recomendaciones', 'textarea', 1, 1, 3),
(72, 'seguimiento', 'Seguimiento', 'texto', 0, 2, 2);

-- Sección 73: Observaciones
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(73, 'observaciones_adicionales', 'Observaciones', 'textarea', 0, 1, 3);

-- ============================================
-- PSICOLOGÍA (especialidad_id = 8)
-- Secciones: 74-82
-- ============================================

-- Sección 74: Signos Vitales
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(74, 'tension_arterial', 'Tensión Arterial', 'texto', 1, 1, 1),
(74, 'frecuencia_cardiaca', 'Frec. Cardíaca', 'numero', 1, 2, 1),
(74, 'peso', 'Peso (kg)', 'numero', 0, 3, 1);

-- Sección 75: Motivo de Consulta
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(75, 'motivo_consulta_texto', 'Motivo de Consulta', 'textarea', 1, 1, 2),
(75, 'expectativas_terapia', 'Expectativas de Terapia', 'texto', 0, 2, 2),
(75, 'tiempo_problema', 'Tiempo con el Problema', 'texto', 0, 3, 1);

-- Sección 76: Historia de Vida
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(76, 'infancia', 'Infancia', 'textarea', 0, 1, 2),
(76, 'adolescencia', 'Adolescencia', 'textarea', 0, 2, 2),
(76, 'vida_adulta', 'Vida Adulta', 'textarea', 0, 3, 2),
(76, 'relaciones_familiares', 'Relaciones Familiares', 'textarea', 0, 4, 2),
(76, 'relaciones_interpersonales', 'Relaciones Interpersonales', 'textarea', 0, 5, 2),
(76, 'historia_laboral', 'Historia Laboral', 'texto', 0, 6, 1),
(76, 'historia_academica', 'Historia Académica', 'texto', 0, 7, 1);

-- Sección 77: Evaluación Psicológica
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(77, 'estado_emocional', 'Estado Emocional', 'textarea', 1, 1, 2),
(77, 'patrones_pensamiento', 'Patrones de Pensamiento', 'textarea', 0, 2, 2),
(77, 'patrones_conducta', 'Patrones de Conducta', 'textarea', 0, 3, 2),
(77, 'mecanismos_defensa', 'Mecanismos de Defensa', 'texto', 0, 4, 1),
(77, 'fortalezas', 'Fortalezas', 'texto', 0, 5, 1),
(77, 'areas_debilidad', 'Áreas de Mejora', 'texto', 0, 6, 1);

-- Sección 78: Pruebas Psicológicas
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(78, 'pruebas_aplicadas', 'Pruebas Aplicadas', 'texto', 0, 1, 2),
(78, 'resultados_interpretacion', 'Resultados e Interpretación', 'textarea', 0, 2, 2),
(78, 'perfil_psicologico', 'Perfil Psicológico', 'textarea', 0, 3, 3);

-- Sección 79: Plan de Intervención
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(79, 'modelo_terapeutico', 'Modelo Terapéutico', 'texto', 1, 1, 2),
(79, 'tecnicas_terapeuticas', 'Técnicas Terapéuticas', 'textarea', 0, 2, 2),
(79, 'objetivos_terapia', 'Objetivos de Terapia', 'textarea', 0, 3, 2),
(79, 'frecuencia_sesiones', 'Frecuencia Sesiones', 'texto', 0, 4, 1),
(79, 'pronostico', 'Pronóstico', 'texto', 0, 5, 1);

-- Sección 80: Diagnóstico
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(80, 'diagnostico_presuntivo', 'Diagnóstico', 'textarea', 1, 1, 3),
(80, 'codigo_cie10', 'Código CIE-10', 'texto', 0, 2, 1);

-- Sección 81: Recomendaciones
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(81, 'recomendaciones', 'Recomendaciones', 'textarea', 1, 1, 3),
(81, 'seguimiento', 'Seguimiento', 'texto', 0, 2, 2);

-- Sección 82: Observaciones
INSERT INTO campo_ficha (ficha_especialidad_id, nombre_campo, label, tipo, obligatorio, orden, grid_col_span) VALUES
(82, 'observaciones_adicionales', 'Observaciones', 'textarea', 0, 1, 3);

SELECT 'Campos insertados correctamente' as resultado;