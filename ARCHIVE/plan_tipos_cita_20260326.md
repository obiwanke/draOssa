# PLAN: Tipos de Cita Extendidos
**Fecha:** 2026-03-26
**Estado:** EN PROGRESO

## Objetivo
Agregar 4 tipos de consulta médica: Online ($40), Domicilio ($60), Ecografía ($80), Consultorio ($50). La dirección solo se solicita para servicios a domicilio.

---

## FASE 1: Base de Datos (@SQL-Architect)

### Tareas:
1. **Crear migración** `db/migration_v3_tipos_cita.sql`:
   - Agregar columna `tipo_cita ENUM('online', 'domicilio', 'ecografia', 'consultorio')` a tabla `citas`
   - Agregar columna `direccion TEXT NULL` a tabla `citas`
   - Crear tabla de referencia `tipos_consulta` (opcional)

2. **Documentar cambios** en el archivo de schema

---

## FASE 2: Backend (@JS-Master)

### Tareas:
1. **Actualizar** `backend/src/controllers/citas.controller.ts`:
   - Incluir `tipo_cita` y `direccion` en GET/POST
   - Validar dirección obligatoria para `domicilio` o `ecografia`

2. **Agregar tipos TypeScript** para los nuevos campos

---

## FASE 3: Frontend (@JS-Master)

### Tareas:
1. **Agregar datos** en `src/data/medicalData.ts`:
   ```typescript
   export const appointmentTypes = [
     { id: 'online', name: 'Consulta Online', price: 40 },
     { id: 'domicilio', name: 'Consulta a Domicilio', price: 60 },
     { id: 'ecografia', name: 'Ecografía a Domicilio', price: 80 },
     { id: 'consultorio', name: 'Consultorio', price: 50 },
   ];
   ```

2. **Modificar** `src/App.tsx`:
   - Agregar tipo `AppointmentType = 'online' | 'domicilio' | 'ecografia' | 'consultorio'`
   - Actualizar `Appointment` con `appointmentType` y `address`
   - Agregar estado para tipo de cita y dirección
   - Agregar selector de tipo de cita en flujo de agendamiento
   - Mostrar campo dirección solo para `domicilio` o `ecografia`
   - Calcular `amount` según tipo

3. **Actualizar** `src/api/apiClient.ts` para nuevos campos

---

## Archivos a Modificar

| Fase | Archivos |
|------|----------|
| BD | `db/migration_v3_tipos_cita.sql` |
| Backend | `backend/src/controllers/citas.controller.ts` |
| Frontend | `src/App.tsx`, `src/data/medicalData.ts`, `src/api/apiClient.ts` |

---

## Ejecución

- [x] FASE 1: SQL-Architect → Migración BD ✅
- [x] FASE 2: JS-Master → Backend ✅
- [x] FASE 3: JS-Master → Frontend ✅
- [x] Actualizar PROGRESO.md ✅

**COMPLETADO: 2026-03-26**
