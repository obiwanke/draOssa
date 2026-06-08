# Plan de Ejecución: Fichas Médicas por Especialidad
## Dra. Ossa Telemedicina - Implementación Progresiva

> **Estado**: Pendiente de aprobación para iniciar
> **Fecha de creación**: 2026-05-17

---

## 🎯 Objetivo

Implementar fichas médicas diferenciadas por especialidad en el sistema de telemedicina, donde cada especialidad tenga campos específicos relevantes para su práctica clínica.

---

## 📋 Fases de Implementación

### Fase 0: Revisión y Validación (Sin código)
- **Objetivo**: Validar las fichas diseñadas antes de cualquier implementación
- **Archivos para revisar**:
  - `tareas/fichas_medicas_especialidad.md` - Contiene todas las fichas diseñadas
  - `tareas/PLAN_FICHAS_MEDICAS_ESPECIALIDAD.md` - Este archivo
- **Acción requerida**: Aprobación o modificaciones por parte de la Dra.

---

### Fase 1: Estructura de Base de Datos
**Duración estimada**: 2-3 días

#### Tareas Técnicas:
1. [ ] Crear tabla `fichas_especialidad` para almacenar las configuraciones de campos por especialidad
2. [ ] Crear tabla `campos_ficha` para definir cada campo individual
3. [ ] Crear tabla `historial_clinico` con estructura flexible para almacenar los datos de cada consulta
4. [ ] Modificar tabla `citas` para agregar campo de `especialidad_id`
5. [ ] Crear índices para optimización de consultas
6. [ ] Poblar la base de datos con las configuraciones de las 27 especialidades

#### Archivos a modificar:
- `db/migrations/` (nuevas migraciones)
- `backend/src/config/db.ts`

---

### Fase 2: Backend - API de Fichas Médicas
**Duración estimada**: 3-4 días

#### Tareas Técnicas:
1. [ ] Crear controlador `fichas.controller.ts` para manejo de fichas
2. [ ] Crear rutas API para:
   - GET /api/fichas/:especialidad - Obtener configuración de campos
   - POST /api/fichas - Guardar una ficha completada
   - GET /api/fichas/:citaId - Obtener ficha de una cita
   - PUT /api/fichas/:citaId - Actualizar ficha existente
3. [ ] Implementar validación de campos según especialidad
4. [ ] Crear middleware para verificar permisos de acceso a fichas
5. [ ] Implementar logs de auditoría para cambios en historias clínicas

#### Archivos a modificar:
- `backend/src/controllers/fichas.controller.ts` (nuevo)
- `backend/src/routes/` (actualizar rutas)
- `backend/src/app.ts` (registrar rutas)

---

### Fase 3: Frontend - Sistema de Fichas Dinámicas
**Duración estimada**: 5-7 días

#### Tareas Técnicas:
1. [ ] Crear componente `MedicalRecordForm.tsx` que renderiza campos dinámicamente según especialidad
2. [ ] Implementar sistema de tipos de campos:
   - Texto simple
   - Texto multilínea
   - Número
   - Fecha
   - Selección única
   - Selección múltiple
   - Checkbox
   - Calculado (ej: IMC)
3. [ ] Crear validadores por tipo de campo
4. [ ] Implementar persistencia local (auto-guardado)
5. [ ] Crear vista de impresión/exportación de la ficha
6. [ ] Agregar manejo de campos condicionales (mostrar/ocultar según valor de otro campo)

#### Archivos a modificar:
- `src/components/MedicalRecordForm.tsx` (nuevo)
- `src/components/` (componentes de campo individuales)
- `src/App.tsx` (integración con modal existente)

---

### Fase 4: Integración con Flujo de Citas
**Duración estimada**: 2-3 días

#### Tareas Técnicas:
1. [ ] Modificar `App.tsx` para pasar la especialidad del médico al componente de ficha
2. [ ] Integrar carga de configuración de campos al abrir el modal de ficha médica
3. [ ] Implementar prellenado de datos del paciente (nombre, edad, historia clínica)
4. [ ] Agregar validación de campos obligatorios antes de guardar
5. [ ] Implementar feedback visual de guardado

#### Archivos a modificar:
- `src/App.tsx`
- `src/api/fichas.ts` (nuevo)

---

### Fase 5: Historial de Fichas Médicas
**Duración estimada**: 2-3 días

#### Tareas Técnicas:
1. [ ] Modificar modal de historia clínica para mostrar la ficha según la especialidad de la cita
2. [ ] Crear vista de comparación entre fichas anteriores
3. [ ] Implementar búsqueda y filtrado de fichas por especialidad
4. [ ] Agregar exportación a PDF de la ficha completa

#### Archivos a modificar:
- `src/App.tsx` (sección de historial)
- `src/components/MedicalRecordView.tsx` (nuevo)

---

### Fase 6: Testing y Ajustes
**Duración estimada**: 2-3 días

#### Tareas Técnicas:
1. [ ] Pruebas unitarias de componentes de campos
2. [ ] Pruebas de integración con la API
3. [ ] Pruebas de usabilidad con usuarios de prueba
4. [ ] Ajustes de diseño responsive
5. [ ] Optimización de rendimiento
6. [ ] Documentación de uso para médicos

---

## 📊 Resumen de Duración Total

| Fase | Duración Estimada |
|------|-------------------|
| Fase 0: Revisión | 0 días (sin código) |
| Fase 1: Base de Datos | 2-3 días |
| Fase 2: Backend | 3-4 días |
| Fase 3: Frontend | 5-7 días |
| Fase 4: Integración | 2-3 días |
| Fase 5: Historial | 2-3 días |
| Fase 6: Testing | 2-3 días |
| **Total** | **16-23 días laborables** |

---

## ⚠️ Consideraciones Técnicas

### 1. Compatibilidad con Versión Actual
- La ficha médica actual en `App.tsx` (líneas 4067-4167) usa una estructura hardcoded
- Se mantendrá compatibilidad hacia atrás durante la transición

### 2. Migración de Datos
- Las fichas existentes se migrarán al nuevo formato genérico
- Se asignará la especialidad "Medicina General" por defecto a las fichas históricas

### 3. Permisos
- Solo médicos pueden crear/modificar fichas de sus propias citas
- Pacientes pueden ver sus fichas (versiōn oculta/anonymized)
- Administradores pueden visualizar todas las fichas

---

## 📁 Archivos del Plan

### Archivos para Revisión (Antes de iniciar código):
1. `/home/mando/Documentos/PaginasWeb/draOssa/tareas/fichas_medicas_especialidad.md` - Definición completa de todas las fichas por especialidad

### Archivos a Crear/Modificar Durante Implementación:

#### Base de Datos:
- `db/migrations/v28_fichas_especialidad.sql`
- `db/migrations/v29_campos_ficha.sql`
- `db/migrations/v30_historial_clinico.sql`

#### Backend:
- `backend/src/controllers/fichas.controller.ts` (nuevo)
- `backend/src/routes/fichas.routes.ts` (nuevo)
- `backend/src/app.ts` (modificar)

#### Frontend:
- `src/components/MedicalRecordForm.tsx` (nuevo)
- `src/components/FormField.tsx` (nuevo)
- `src/api/fichas.ts` (nuevo)
- `src/App.tsx` (modificar)

---

## 🚦 Inicio del Proyecto

Para iniciar la implementación, se requiere:

1. ✅ **Aprobación de fichas médicas**: Revisar `tareas/fichas_medicas_especialidad.md` y confirmar que los campos son correctos para cada especialidad
2. ✅ **Aprobación del plan**: Confirmar que el plan de ejecución es aceptable
3. ✅ **Confirmación para iniciar**: Autorizar el inicio de la Fase 1

---

*Documento creado para planificación de implementación de fichas médicas diferenciadas por especialidad.*
*Este archivo se actualizará conforme avance la implementación.*