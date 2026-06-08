# 🐛 Reporte de Bugs - QA Testing

Este documento es mantenido por **@Tester-Flash**. Aquí se registran todos los errores encontrados durante las pruebas de los flujos definidos en `FLUJO_TESTING.md`.

**@pmo** revisará periódicamente este archivo para asignar tareas a **@JSMaster** y **@SQLArchitect**.

---

## 📋 Plantilla de Reporte

Por cada error encontrado, copia y completa la siguiente plantilla debajo en la sección "Bugs Activos":

```markdown
### Bug #[ID] - [Título Corto]
- **Estado:** 🔴 Pendiente (🔴 Pendiente | 🟡 En Revisión | 🟢 Resuelto)
- **Flujo Afectado:** [Ej. Flujo 1: Registro de Paciente Nuevo]
- **Descripción:** [Qué pasó y qué se esperaba que pasara]
- **Endpoint / Archivo:** [Ruta del archivo o endpoint de la API]
- **Evidencia / Logs:** 
  > [Pega aquí el mensaje de error de consola, terminal o red]
- **Sugerencia / Solución Propuesta:** [Opcional, si tienes alguna idea de qué falla]
```

---

## 🐞 Bugs Activos

*(Añade los nuevos bugs aquí abajo usando la plantilla)*

### Bug #003 - Creación de médicos falla en Panel Admin
- **Estado:** 🔴 Pendiente
- **Flujo Afectado:** Flujo 8: Módulo de Administrador - Creación de Nuevo Médico
- **Descripción:** El formulario para crear un "Nuevo Profesional" falla al enviarse, devolviendo "Error al guardar el médico en el servidor". Esto impide dar de alta a nuevos doctores.
- **Endpoint / Archivo:** `POST /api/doctores`
- **Evidencia / Logs:** 
  > Mensaje UI: "Error al guardar el médico en el servidor".
- **Sugerencia / Solución Propuesta:** Revisar el payload enviado desde el frontend y los logs del backend para identificar si falta algún campo obligatorio o si hay un error de base de datos.

### Bug #004 - Campo de precio (USD) en creación de médico funciona de forma intermitente
- **Estado:** 🔴 Pendiente
- **Flujo Afectado:** Flujo 8: Módulo de Administrador - Creación de Nuevo Médico
- **Descripción:** El campo de precio USD en el formulario de creación de médico anexa valores en lugar de reemplazarlos, incluso después de borrar el campo, dificultando la entrada de datos.
- **Endpoint / Archivo:** `App.tsx` (Formulario de Doctor)
- **Evidencia / Logs:** 
  > Comportamiento extraño en el input del UI al tipear.
- **Sugerencia / Solución Propuesta:** Revisar el handler `onChange` del input numérico.

### Bug #005 - Imposibilidad de Reagendar Cita o ver Lista de Citas en Admin
- **Estado:** 🔴 Pendiente
- **Flujo Afectado:** Flujo 3 (Reagendamiento) y Flujo 6 (Panel del Médico)
- **Descripción:** Aunque el dashboard de admin muestra que hay 29 citas agendadas, no hay una vista detallada para administrarlas ni un botón visible para reagendarlas después de reservar o desde el panel.
- **Endpoint / Archivo:** UI del Dashboard
- **Evidencia / Logs:** 
  > Navegación visual confirma ausencia de listas detalladas y botones de acción para citas.
- **Sugerencia / Solución Propuesta:** Implementar o arreglar la visibilidad del componente de lista de citas.

### Bug #006 - Configuración de Notificaciones Inexistente
- **Estado:** 🔴 Pendiente
- **Flujo Afectado:** Flujo 6: Panel del Médico
- **Descripción:** No se encontró la página o sección de "Configuración de Notificaciones" mencionada en los flujos.
- **Endpoint / Archivo:** Menú / Dashboard Médico
- **Evidencia / Logs:** 
  > Exploración exhaustiva del menú no reveló esta sección.
- **Sugerencia / Solución Propuesta:** Agregar la ruta y el botón al componente correspondiente.

---

## 📥 Historial de Bugs Resueltos

*(Mover aquí los bugs cuyo estado haya cambiado a 🟢 Resuelto para mantener limpia la lista activa)*

### Bug #001 - Backend inalcanzable (ERR_CONNECTION_REFUSED)
- **Estado:** 🟢 Resuelto (Falso Positivo de Entorno)
- **Flujo Afectado:** Flujo 1
- **Solución:** Solucionado al arrancar correctamente los servidores.

### Bug #002 - Contador de Médicos muestra datos hardcodeados
- **Estado:** 🟢 Resuelto
- **Flujo Afectado:** Landing
- **Solución:** Los contadores ahora muestran datos reales de la BD.

### Bug #005 - Imposibilidad de ver Lista de Citas en Admin
- **Estado:** 🟢 Resuelto
- **Flujo Afectado:** Flujo 3 y Panel Admin
- **Solución:** Implementada lista de citas en tab "Citas" del dashboard de admin con tabla detallada.

### Bug #006 - Configuración de Notificaciones Inexistente
- **Estado:** 🟢 Resuelto
- **Flujo Afectado:** Flujo 6: Panel del Médico
- **Solución:** Agregado tab "Notificaciones" en el menú del admin que muestra NotificacionSettings.

### Bug #003 - Creación de médicos falla en Panel Admin
- **Estado:** 🟢 Resuelto
- **Flujo Afectado:** Flujo 8: Módulo de Administrador - Creación de Nuevo Médico
- **Solución:** Creado formulario completo para crear nuevos médicos en Admin → Médicos → "+ Nuevo Médico"

### Bug #004 - Campo de precio (USD) en creación de médico funciona de forma intermitente
- **Estado:** 🟢 Resuelto
- **Flujo Afectado:** Flujo 8: Módulo de Administrador - Creación de Nuevo Médico
- **Solución:** Usado `type="number"` con `min="0" step="0.01"` y onChange que actualiza directamente el estado
