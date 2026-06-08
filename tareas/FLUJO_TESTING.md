# Flujo de Testing y Automatización - Dra. Ossa

Este documento describe los flujos principales de la aplicación para que **@Tester-Flash** pueda realizar pruebas exhaustivas y detectar errores (bugs) en cada parte del proceso.

## Entorno de Pruebas
- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:5000 (API REST)
- **Base de Datos:** MySQL local

---

## Flujos Críticos a Probar

### Flujo 1: Registro de Paciente Nuevo
**Objetivo:** Verificar que un paciente nuevo pueda registrarse en el sistema y sus datos se guarden correctamente en la base de datos.
- **Paso 1:** Navegar al formulario de registro / agendamiento.
- **Paso 2:** Llenar los datos personales (Nombre, Cédula, Teléfono, Correo, etc.).
- **Paso 3:** Enviar el formulario.
- **Validaciones:**
  - ¿Se muestran errores de validación si faltan campos obligatorios?
  - ¿Se guarda el paciente en la base de datos (`pacientes`)?
  - ¿Se muestra un mensaje de éxito al paciente?

### Flujo 2: Reserva de Cita (Agendamiento)
**Objetivo:** Asegurar que los pacientes puedan agendar citas según la disponibilidad y el tipo de servicio.
- **Tipos de Citas a Probar:**
  1. Consulta Online (Telemedicina)
  2. Consulta a Domicilio
  3. Ecografía
  4. Consulta en Consultorio
- **Paso 1:** Seleccionar el tipo de cita deseado.
- **Paso 2:** Seleccionar una fecha y hora disponibles.
- **Paso 3:** Confirmar la reserva.
- **Validaciones:**
  - ¿Se bloquean las horas ya reservadas por otros pacientes?
  - ¿Se guarda correctamente en la tabla `citas` con el tipo correspondiente?
  - ¿Se programa el recordatorio automático (cron job)?

### Flujo 3: Reagendamiento de Citas
**Objetivo:** Asegurar que los pacientes o la administración puedan reagendar una cita existente.
- **Paso 1:** Seleccionar una cita previamente agendada.
- **Paso 2:** Elegir la opción de reagendar y seleccionar una nueva fecha/hora disponible.
- **Paso 3:** Confirmar el reagendamiento.
- **Validaciones:**
  - ¿Se libera correctamente el horario anterior?
  - ¿Se actualiza la fecha y hora en la base de datos (`citas`) sin crear un registro duplicado?
  - ¿Se reprograman o actualizan las notificaciones correspondientes a la nueva fecha?

### Flujo 4: Confirmación de Citas (Notificaciones)
**Objetivo:** Verificar el flujo de confirmación a través de los enlaces enviados por correo o WhatsApp.
- **Paso 1:** Simular el envío de un recordatorio (o esperar la tarea cron).
- **Paso 2:** Hacer clic en el enlace de confirmación (`/confirmar/:token`).
- **Paso 3:** Confirmar asistencia en la página.
- **Validaciones:**
  - ¿El token es validado y expira correctamente?
  - ¿Se actualiza el estado de la cita en la base de datos?
  - ¿Se envía una notificación de confirmación a la médica?

### Flujo 5: Inicio de Sesión Administrativo (Login)
**Objetivo:** Probar el acceso seguro para el personal médico/administrativo.
- **Paso 1:** Navegar a la pantalla de login del panel médico.
- **Paso 2:** Ingresar credenciales válidas y enviar.
- **Paso 3:** Probar con credenciales inválidas.
- **Validaciones:**
  - ¿El sistema rechaza accesos inválidos?
  - ¿El sistema redirige al Dashboard Médico tras un login exitoso?
  - ¿El JWT se genera y se almacena correctamente en el cliente?

### Flujo 6: Panel del Médico (Dashboard)
**Objetivo:** Asegurar que la médica pueda gestionar sus citas y configuraciones.
- **Paso 1:** Ingresar al Dashboard como usuario autenticado.
- **Paso 2:** Visualizar las citas del día.
- **Paso 3:** Acceder a la configuración de notificaciones.
- **Validaciones:**
  - ¿Carga correctamente la lista de citas pendientes y confirmadas?
  - ¿Pueden actualizarse las configuraciones de notificaciones (Email/WhatsApp)?
  - ¿Se guarda la configuración en la tabla `config_notificaciones`?

### Flujo 7: Portal del Paciente e Historial de Citas
**Objetivo:** Comprobar que los pacientes (o la médica en su perfil) puedan ver el historial clínico.
- **Paso 1:** Buscar un paciente en el directorio.
- **Paso 2:** Abrir el modal/sección de historia clínica.
- **Validaciones:**
  - ¿Se muestran todas las citas pasadas de ese paciente?
  - ¿Aparecen correctamente las notas médicas o información registrada?

### Flujo 8: Módulo de Administrador - Creación de Nuevo Médico
**Objetivo:** Validar que un administrador pueda registrar un nuevo médico en el sistema.
- **Paso 1:** Ingresar al módulo de administración (con credenciales de admin).
- **Paso 2:** Navegar a la sección de gestión de médicos y abrir el formulario de creación.
- **Paso 3:** Completar los campos requeridos (Nombre, Especialidad, Correo, etc.) y guardar.
- **Paso 4:** Ir al dashboard de médicos o vista general de médicos.
- **Validaciones:**
  - ¿Se guardan correctamente todos los campos en la tabla `doctores` de la base de datos?
  - ¿El nuevo médico aparece listado correctamente en el dashboard de médicos?
  - ¿Se validan correctamente los campos obligatorios al intentar crear el médico?

---

## Instrucciones para @Tester-Flash

1. **Ejecución Inicial:**
   Abre ambas terminales (Frontend y Backend) y verifica que compilen sin errores.

2. **Testing Exploratorio:**
   Sigue cada uno de los 8 flujos descritos arriba interactuando con la interfaz (`http://localhost:5173`).

3. **Consola y Red:**
   Mantén abierta la consola del navegador (F12) y la pestaña "Network" para detectar errores HTTP (500, 404, 400).

4. **Reporte de Errores:**
   Por cada error detectado, reportalo de forma clara usando este formato:
   - **Flujo:** [Número de Flujo]
   - **Problema:** [Descripción clara]
   - **Endpoint/Archivo:** [Dónde ocurre]
   - **Evidencia/Logs:** [Error en consola o red]

¡Buena cacería de bugs! 🐛
