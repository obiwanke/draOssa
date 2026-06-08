# 📋 TAREAS: Cumplimiento Normativo - JSMaster

## Rol
Senior Fullstack Engineer (React, Node.js, TypeScript)

## Reglas del Proyecto
- Clean Code: Principios SOLID y DRY
- Tipado Estricto: TypeScript, prohibido `any`
- Hooks personalizados para estado complejo
- Manejo de errores con try/catch
- Revisar package.json antes de agregar librerías
- **NO modificar archivos SQL o base de datos**

---

## 🔴 TAREA 1: Modal de Consentimiento Informado

### Descripción
Crear un modal que se muestre al usuario antes de completar el registro, explicando:
- Finalidad del tratamiento de datos
- Identidad del responsable
- Destinatarios de los datos
- Derechos del paciente (ARCO)
- Carácter obligatorio o facultativo de los datos

### Entregables
1. Componente `ConsentimientoModal.tsx`
2. Checkbox obligatorio marcado por defecto en false
3. Link a la política de privacidad completa
4. Guardar consentimiento en backend

### API Endpoint Necesario
```
POST /api/consentimientos
Body: { paciente_id, tipo, texto, aceptado, ip }
```

### Estado Legal
- Art. 5, 6 Ley 25.326
- Art. 7 Ley 26.529

### Checklist
- [ ] Crear componente ConsentimientoModal
- [ ] Agregar estado `showConsentimiento` en App.tsx
- [ ] Mostrar modal antes del registro
- [ ] Validar que checkbox esté marcado
- [ ] Guardar consentimiento via API

---

## 🔴 TAREA 2: Página de Aviso de Privacidad

### Descripción
Crear una página completa de política de privacidad que incluya:
- Responsable del tratamiento
- Datos recopilados y finalidad
- Base legal del tratamiento
- Destinatarios de los datos
- Plazos de conservación
- Derechos del titular
- Medidas de seguridad

### Entregables
1. Nueva página `privacidad` en App.tsx
2. Link en footer "Política de Privacidad"
3. Link desde el modal de consentimiento

### Checklist
- [ ] Crear página de privacidad
- [ ] Agregar a navegación (footer)
- [ ] Link desde modal de consentimiento
- [ ] Estilos consistentes con el sitio

---

## 🔴 TAREA 3: Portal del Paciente - Derechos ARCO

### Descripción
Agregar al portal del paciente una sección "Mis Derechos" con:
- **Acceso**: Ver todos sus datos
- **Rectificación**: Formulario para corregir datos personales
- **Supresión**: Opción de eliminar cuenta (soft delete)
- **Exportar**: Descargar sus datos en JSON/PDF

### Endpoints API Necesarios
```
GET  /api/pacientes/:id/datos        -> Obtener todos los datos del paciente
PUT  /api/pacientes/:id              -> Actualizar datos personales
POST /api/pacientes/:id/exportar     -> Exportar todos los datos
POST /api/pacientes/:id/solicitar-eliminacion  -> Solicitar eliminación
```

### Entregables
1. Nueva pestaña en portal del paciente "Mis Derechos"
2. Vista de todos los datos del paciente
3. Formulario de corrección de datos
4. Botón "Solicitar eliminación de cuenta"
5. Botón "Descargar mis datos"

### Checklist
- [ ] Crear pestaña "Mis Derechos" en portal
- [ ] Vista de datos personales
- [ ] Formulario de rectificación
- [ ] Endpoint de exportación de datos
- [ ] Confirmación antes de eliminar cuenta
- [ ] Mensaje informativo sobre plazo de 48h (Art. 14 Ley 26.529)

---

## 🔴 TAREA 4: Descargar Historia Clínica en PDF

### Descripción
Permitir que el paciente exporte su historia clínica completa en formato PDF, incluyendo:
- Datos identificatorios
- Todas las consultas con fecha y médico
- Diagnósticos y tratamientos
- Notas del médico

### Entregables
1. Botón "Descargar Historia Clínica (PDF)" en portal
2. Generación de PDF con jsPDF o similar
3. Incluir logo de la clínica

### Checklist
- [ ] Investigar librería para PDF (jsPDF o similar)
- [ ] Crear util/generarPDF.ts
- [ ] Endpoint para obtener historia completa
- [ ] Botón en portal del paciente
- [ ] Incluir firma digital o watermark

---

## 🟡 TAREA 5: Auditoría de Accesos (Frontend)

### Descripción
Mostrar al paciente un registro de quién accedió a sus datos.

### Entregables
1. Nueva pestaña "Historial de Accesos" en portal
2. Lista de accesos con fecha, hora y tipo de operación

### Checklist
- [ ] Nueva pestaña en portal
- [ ] Endpoint GET /api/pacientes/:id/accesos
- [ ] Mostrar tabla de accesos
- [ ] Estilos consistentes

---

## 🟡 TAREA 6: Control de Acceso Multi-Médico (Frontend)

### Descripción
El médico solo debe ver pacientes que ha atendido. Implementar en el panel del médico:

### Entregables
1. Filtrar lista de pacientes por doctor_id
2. Validar en cada consulta que el médico tiene relación con el paciente
3. Mostrar mensaje si intenta acceder a paciente no atendido

### Checklist
- [ ] Filtrar pacientes en doctor-portal
- [ ] Validar acceso en cada endpoint del backend
- [ ] Mostrar solo citas propias del médico
- [ ] Mostrar solo historias de pacientes atendidos

---

## 🟢 TAREA 7: Página de Términos y Condiciones

### Descripción
Crear página con términos y condiciones del servicio de telemedicina.

### Entregables
1. Nueva página `terminos` en App.tsx
2. Link en footer "Términos y Condiciones"
3. Aceptación requerida al registrarse

### Checklist
- [ ] Crear página de términos
- [ ] Link en footer
- [ ] Checkbox adicional en registro (opcional, puede ir con privacidad)

---

## 🔴 TAREA 8: Implementar UI de Lista de Citas y Configuración de Notificaciones

### Descripción
El Dashboard de Médico/Admin muestra estadísticas (29 citas agendadas) pero **no existe ninguna tabla o lista para visualizarlas ni un botón para reagendar** (Bug #005). Tampoco existe la pestaña de **Configuración de Notificaciones** (Bug #006).

### Entregables
1. UI para listar citas en el panel de administrador/médico.
2. Botones de acción en la lista para "Aceptar", "Rechazar" o "Reagendar" cita.
3. Crear el componente visual para la Configuración de Notificaciones y enlazarlo al menú.

### Checklist
- [ ] Implementar la lista detallada de citas en el Dashboard.
- [ ] Implementar la funcionalidad de reagendamiento en el frontend.
- [ ] Crear el UI de `NotificacionSettings.tsx` visible desde el menú.

---

## 🔴 TAREA 9: Solucionar Intermitencia en Campo de Precio USD

### Descripción
Al intentar crear un médico nuevo, el campo numérico del Precio USD tiene un comportamiento extraño que anexa valores en lugar de reemplazarlos al borrar y volver a teclear (Bug #004).

### Entregables
1. Corregir el `onChange` del input numérico en el formulario de creación de médico.

### Checklist
- [ ] Ubicar el formulario de "Nuevo Profesional" en `App.tsx`.
- [ ] Corregir la gestión del estado (ej. parseo a float o manejo de string vacío) del precio de la consulta.

---

## 📝 NOTAS PARA EL DESARROLLADOR

### Prioridad de Implementación
1. Tarea 1: Modal de Consentimiento (Primero legal)
2. Tarea 2: Aviso de Privacidad (Primero legal)
3. Tarea 3: Derechos ARCO (Primero legal)
4. Tarea 4: Exportar PDF (Usabilidad paciente)
5. Tarea 6: Control Multi-Médico (Seguridad)
6. Tarea 5: Auditoría Frontend
7. Tarea 7: Términos y Condiciones

### Archivos a Modificar
- `src/App.tsx` - Nuevas páginas y navegación
- `src/api/apiClient.ts` - Nuevos endpoints
- `src/components/` - Nuevos componentes
- `src/pages/` - Nuevas páginas

### NO Modificar
- Archivos SQL (consultar a SQLArchitect)
- Schema de base de datos
- Migraciones

---

*Última actualización: 2026-04-16*
