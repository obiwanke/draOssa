# Ciclo Completo de Pruebas — Dra. Ossa / Medify

**Propósito:** Validar cada funcionalidad del sistema antes del pase a producción.  
**Metodología:** Prueba manual guiada, verificando frontend (UI/UX), backend (API/lógica) y base de datos (persistencia/integridad).  
**Perfil:** Administrador del sistema / QA.

---

## Convenciones

| Símbolo | Significado |
|---------|-------------|
| ✅ Acepta | La prueba pasa sin errores |
| ❌ Rechaza | La prueba falla (reportar bug) |
| ⚠️ Advertencia | Comportamiento válido pero requiere atención |
| 🔍 Verificar | Acción de comprobación en BD o consola |

---

## FASE 0: Verificación del Entorno

### 0.1 Estado de servicios

| # | Prueba | Pasos | Criterio de éxito |
|---|--------|-------|-------------------|
| 0.1.1 | Backend corriendo | `curl http://localhost:3000/api/doctores` | ✅ Responde 200 con JSON |
| 0.1.2 | Frontend sirviendo | Navegar a `http://localhost:5173` (dev) o URL de producción | ✅ Carga landing sin errores en consola |
| 0.1.3 | Base de datos conectada | Verificar logs del backend al iniciar | ✅ `Database connected` en terminal |
| 0.1.4 | Migraciones aplicadas | `mysql -u root -p draossa -e "SHOW TABLES;"` | ✅ Tablas: pacientes, doctores, citas, horarios, especialidades, fichas, etc. |
| 0.1.5 | Compilación frontend | `npm run build` (si aplica) | ✅ Build exitoso sin errores TS |

---

## FASE 1: Registro de Paciente

### 1.1 Formulario de registro

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 1.1.1 | Mostrar formulario | Click "Agendar Cita" → "Registrarse" | ✅ Campos completos: nombre, email, país, teléfono, fecha nac., tipo doc (C.C./C.E./Pasaporte/DNI), documento, sexo, estado civil, contacto emergencia, contraseña |
| 1.1.2 | Campos obligatorios vacíos | Click "Registrarse" sin llenar nada | ✅ Muestra error de validación (no alert() vacío) |
| 1.1.3 | Email inválido | Escribir "correo@mal.c" (TLD muy corto) o "correo-invalido" | ✅ Rechaza formato de email inválido (regex + TLD mínimo 2 caracteres) |
| 1.1.4 | Registro exitoso | Llenar todos los campos válidos, aceptar consentimiento, submit | ✅ POST /api/pacientes → 201. Todos los campos se almacenan correctamente en BD |
| 1.1.5 | Consola / Red | Durante registro | ✅ No errors 500. POST `/api/pacientes` retorna 201 |
| 1.1.6 | Mensaje de éxito | Después de registro exitoso | ✅ Muestra modal "¡Registro exitoso!" con botón "Ir a agendar cita" |
| 1.1.7 | Email duplicado | Intentar registrar mismo email otra vez | ✅ Muestra error: "Ya existe un paciente registrado con este correo electrónico" — validación temprana antes del consentimiento |
| 1.1.8 | Documento duplicado | Intentar registrar mismo número de documento | ✅ Debe mostrar error de documento duplicado — validación temprana antes del consentimiento |
| 1.1.9 | Contraseña en registro | Verificar que se solicita crear contraseña | ✅ Valida que el campo no esté vacío con mensaje de completar. `SELECT password_hash FROM pacientes WHERE email = ?` → hash bcrypt (no texto plano) |

### 1.2 Post-registro en BD

| # | Prueba | 🔍 Verificar |
|---|--------|-------------|
| 1.2.1 | Datos personales | `SELECT nombre, email, telefono, tipo_documento, documento, pais FROM pacientes` | ✅ Coinciden con lo ingresado |
| 1.2.2 | Consentimiento | `SELECT * FROM consentimientos WHERE paciente_id = ?` | ✅ Registro creado con tipo, texto, ip, user_agent |
| 1.2.3 | Fecha de creación | `SELECT creado_en FROM pacientes WHERE id = ?` | ✅ No es NULL, hora correcta |
| 1.2.4 | Activo | `SELECT activo FROM pacientes WHERE id = ?` | ✅ TRUE |
| 1.2.5 | Contraseña hasheada | Longitud del hash | 60 caracteres (bcrypt). NO texto plano |

---

## FASE 2: Inicio de Sesión del Paciente

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 2.1 | Login exitoso | Email + contraseña correctos | ✅ Redirige a portal del paciente. Token en localStorage |
| 2.2 | Credenciales incorrectas | Email correcto + contraseña incorrecta | ✅ Mensaje "correo o contraseña incorrectos" |
| 2.3 | Email no registrado | Email inexistente | ✅ Mensaje "correo o contraseña incorrectos" (mismo que 2.2, por seguridad) |
| 2.4 | Token JWT | 🔍 `localStorage.getItem('draOssa_patient_token')` | ✅ Token JWT presente con expiración de 24h |
| 2.5 | Sesión persistente | Recargar página | ✅ Paciente sigue logueado (se carga de localStorage). Si el token expiró (>24h), redirige a login |
| 2.6 | Cerrar sesión | Click "Cerrar Sesión" en portal | ✅ localStorage se limpia. Redirige a landing |
| 2.7 | Login desde booking | Email + pass desde pantalla de reserva | ✅ Avanza al paso de selección de especialidad |
| 2.8 | Protección de ruta | Sin token, forzar `currentPage = 'patient-portal'` desde consola DevTools (`setCurrentPage('patient-portal')`) o borrar localStorage y navegar al portal | ✅ Muestra "No has iniciado sesión" con botón "Iniciar Sesión". No muestra datos de paciente |

---

## FASE 3: Login de Médico (Staff)

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 3.1 | Login exitoso | Usuario + contraseña de médico | ✅ Redirige al doctor-portal |
| 3.2 | Credenciales incorrectas | Usuario correcto + pass incorrecta | ✅ Mensaje "Credenciales incorrectas" |
| 3.3 | Campos vacíos | Click "Ingresar" sin datos | ✅ Mensaje "El usuario y la contraseña son requeridos" |
| 3.4 | Token JWT | 🔍 Verificar `localStorage` o header Authorization | ✅ Token presente en siguientes requests |
| 3.5 | Cerrar sesión | Click "Cerrar Sesión" | ✅ Token eliminado. Redirige a landing |

---

## FASE 4: Inicio de Sesión del Administrador

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 4.1 | Login exitoso | Contraseña maestra correcta | ✅ Redirige al admin-portal |
| 4.2 | Contraseña incorrecta | Cualquier otra contraseña | ✅ Mensaje "Contraseña incorrecta" |
| 4.3 | Cerrar sesión | Click "Cerrar Sesión" | 🔍 `isAdmin` = false. Redirige a landing |

---

## FASE 5: Agendamiento de Citas (Booking Flow)

### 5.1 Selección de especialidad y médico

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 5.1.1 | Lista de especialidades | Paciente logueado → paso especialidad | ✅ Muestra 26 especialidades con iconos |
| 5.1.2 | Filtro por especialidad | Click en especialidad | ✅ Muestra solo médicos de esa especialidad |
| 5.1.3 | Médico sin disponibilidad | Médico sin horarios configurados | ✅ Muestra mensaje "No hay horarios disponibles" |
| 5.1.4 | Precios visibles | Cada médico muestra precio USD | ✅ Precio formateado correctamente |

### 5.2 Los 4 tipos de cita

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 5.2.1 | Consulta Online ($40) | Seleccionar tipo Online | ✅ Campo dirección NO aparece. Precio $40 |
| 5.2.2 | Consulta a Domicilio ($60) | Seleccionar Domicilio | ✅ Campo dirección aparece. Precio $60 |
| 5.2.3 | Ecografía ($80) | Seleccionar Ecografía | ✅ Según config. Precio $80 |
| 5.2.4 | Consulta en Consultorio ($50) | Seleccionar Consultorio | ✅ Precio $50 |
| 5.2.5 | Dirección obligatoria en Domicilio | Tipo Domicilio + dirección vacía | ✅ Botón "Continuar al resumen" deshabilitado hasta ingresar dirección |

### 5.3 Calendario y horarios

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 5.3.1 | Mostrar calendario | Seleccionar médico → paso fecha | ✅ Calendario mensual con días disponibles resaltados |
| 5.3.2 | Slots disponibles | Click en día con disponibilidad | ✅ Muestra horarios disponibles (ej: 9:00, 9:30, etc.) |
| 5.3.3 | Día sin disponibilidad | Click en día sin horarios | ❌ Muestra mensaje "No hay horarios disponibles" |
| 5.3.4 | Domingo / festivo | Verificar que no se muestren | ✅ Fines de semana bloqueados |
| 5.3.5 | Hora pasada | Verificar hora ya vencida hoy | ✅ No debe aparecer en la lista |

### 5.4 Confirmación y pago

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 5.4.1 | Resumen de cita | Paso de confirmación | ✅ Muestra: especialidad, médico, fecha, hora, tipo, precio, política de cancelación |
| 5.4.2 | Aceptar política | Checkbox "Acepto política de cancelación" | ❌ Deshabilitado si no se marca |
| 5.4.3 | Pago exitoso | Click "Pagar y confirmar" | 🔍 `SELECT * FROM citas WHERE paciente_id = ?` → fila creada |
| 5.4.4 | Estado de cita tras pago | 🔍 `SELECT estado FROM citas WHERE id = ?` | `pendiente_aprobacion` |
| 5.4.5 | ID de pago | 🔍 `SELECT pago_id FROM citas WHERE id = ?` | No NULL (placeholder) |
| 5.4.6 | Bloqueo de horario | Intentar agendar mismo horario con otro paciente | ❌ Debe mostrar "Horario no disponible" |
| 5.4.7 | Mensaje de éxito post-pago | Después de pago exitoso | ✅ Muestra mensaje: "Cita agendada. Esperando aprobación del médico" |
| 5.4.8 | Cancelación en pago | Cerrar ventana antes de pagar | ✅ No debe crear cita en BD |

### 5.5 Verificación BD de cita

```sql
-- Datos principales
SELECT c.id, c.paciente_id, c.doctor_id, c.especialidad_id,
       c.fecha_hora, c.tipo_cita, c.direccion, c.estado,
       c.precio_usd, c.pago_id, c.creado_en
FROM citas c
WHERE c.id = ?;

-- Relaciones
SELECT p.nombre, p.email, p.telefono,
       d.nombre AS doctor_nombre, e.nombre AS especialidad
FROM citas c
JOIN pacientes p ON c.paciente_id = p.id
JOIN doctores d ON c.doctor_id = d.id
JOIN especialidades e ON c.especialidad_id = e.id
WHERE c.id = ?;
```

| # | 🔍 Verificar |
|---|-------------|
| 5.5.1 | Todos los campos coinciden con lo ingresado |
| 5.5.2 | `tipo_cita` es uno de: 'online', 'domicilio', 'ecografia', 'consultorio' |
| 5.5.3 | `direccion` es NULL para tipos que no son domicilio |
| 5.5.4 | `precio_usd` coincide con el tipo de cita |
| 5.5.5 | `creado_en` = timestamp actual |
| 5.5.6 | `estado` = `pendiente_aprobacion` |

---

## FASE 6: Gestión de Citas (Doctor Portal)

### 6.1 Aprobación de citas

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 6.1.1 | Ver citas pendientes | Login como médico | ✅ Lista de citas con estado `pendiente_aprobacion` |
| 6.1.2 | Aprobar cita | Click "✓ Aprobar" | 🔍 `UPDATE citas SET estado = 'confirmada' WHERE id = ?` |
| 6.1.3 | Mensaje éxito | Post-aprobación | ✅ "Cita aprobada. El paciente será notificado." |
| 6.1.4 | Cita aparece como confirmada | Recargar lista | ✅ Estado cambia a "confirmada" |

### 6.2 Rechazo de citas

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 6.2.1 | Rechazar cita | Click "✕ Rechazar" → modal de motivo | ✅ Se abre modal |
| 6.2.2 | Motivo obligatorio | Click "Rechazar" sin escribir motivo | ❌ Debe requerir motivo |
| 6.2.3 | Rechazo exitoso | Escribir motivo → confirmar | 🔍 `estado = 'rechazada'`, `motivo_rechazo` guardado |
| 6.2.4 | Mensaje éxito | Post-rechazo | ✅ "Solicitud rechazada. El paciente será notificado y se procesará el reembolso." |

### 6.3 Propuesta de nueva fecha

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 6.3.1 | Proponer fecha | Click "📅 Proponer fecha" → modal selector | ✅ Se abre modal con calendario |
| 6.3.2 | Fecha inválida | Seleccionar fecha pasada | ❌ Debe rechazar |
| 6.3.3 | Propuesta exitosa | Seleccionar fecha futura válida | 🔍 `estado = 'pendiente_aprobacion'`, `nueva_fecha_propuesta` ≠ NULL |
| 6.3.4 | Paciente ve propuesta | Login como paciente | ✅ Aparece notificación "fecha propuesta" |

### 6.4 Respuesta del paciente a propuesta

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 6.4.1 | Aceptar propuesta | Click "✓ Aceptar" | 🔍 `estado = 'confirmada'`, `fecha_hora = nueva_fecha_propuesta` |
| 6.4.2 | Rechazar propuesta | Click "✕ Rechazar" | 🔍 Estado vuelve a `pendiente_aprobacion` o se notifica al médico |

### 6.5 Cancelación de citas

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 6.5.1 | Cancelar como paciente >24h | Cancelar cita con más de 24h de anticipación | 🔍 `estado = 'cancelada'`. Reembolso 100% |
| 6.5.2 | Cancelar como paciente ≤24h | Cancelar dentro de 24h | 🔍 `estado = 'cancelada'`. Penalización 15% |
| 6.5.3 | Cancelar como médico | Cancelar desde portal médico | 🔍 `estado = 'cancelada'`. Reembolso 100% |
| 6.5.4 | Motivo de cancelación | 🔍 `SELECT motivo_cancelacion FROM citas WHERE id = ?` | No NULL |
| 6.5.5 | Horario liberado tras cancelación | Verificar disponibilidad del mismo slot | ✅ Vuelve a estar disponible |

### 6.6 Auto-aprobación (5 horas)

| # | Prueba | 🔍 Verificar |
|---|--------|-------------|
| 6.6.1 | Cita sin respuesta del médico >5h | `estado` debe cambiar automáticamente a `confirmada` |
| 6.6.2 | Verificar trigger/proceso | `SELECT * FROM logs_sistema WHERE tipo = 'auto_aprobacion'` | Debe existir registro |

---

## FASE 7: Fichas Médicas por Especialidad

### 7.1 Vista previa desde Staff Médico (Admin)

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 7.1.1 | Botón "📋 Ver ficha" | Admin → Staff Médico → Click "Ver ficha" en tarjeta | ✅ Se abre modal |
| 7.1.2 | Loader | Click → aparece "Cargando ficha médica..." | ✅ Spinner visible |
| 7.1.3 | Carga de campos | Esperar carga | ✅ Campos cargados, inputs disabled (preview) |
| 7.1.4 | Nombre de especialidad | Header del modal | ✅ Muestra nombre real (ej: "Medicina Familiar"), NO "Cargando..." |
| 7.1.5 | Sin info de cita | Preview mode | ❌ No muestra Fecha/Hora, Especialidad, HC# (solo badge) |
| 7.1.6 | Botón "Cerrar" | Click "Cerrar" | ✅ Modal se cierra |
| 7.1.7 | Sin botón "Guardar" | Preview mode | ❌ No debe mostrar botón Save/Cancel |
| 7.1.8 | Campos deshabilitados | Intentar escribir en cualquier campo | ✅ Disabled / cursor not-allowed |
| 7.1.9 | Consola/Red | 🔍 Network tab → `/api/fichas/config/{especialidadId}` | ✅ 200 OK con secciones y campos |
| 7.1.10 | Especialidad sin configuración | Médico sin `ficha_especialidad` | ✅ Muestra error o secciones vacías (no crash) |

### 7.2 Impresión de ficha

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 7.2.1 | Botón "🖨️ Imprimir" | Modal de historia clínica abierto | ✅ Botón visible en header |
| 7.2.2 | Print preview | Click "🖨️ Imprimir" | ✅ Dialogo de impresión del navegador |
| 7.2.3 | Contenido impreso | Ver preview de impresión | ✅ Solo contenido del modal (sin header, footer, overlay) |
| 7.2.4 | Multi-página | Historia larga | ✅ Fluye entre páginas sin cortar contenido |
| 7.2.5 | Sin repetición de fixed | En print preview | ✅ No se repiten headers/modales fijos en cada página |

### 7.3 Guardado de historia clínica (desde atención)

| # | Prueba | 🔍 Verificar |
|---|--------|-------------|
| 7.3.1 | Guardar historia clínica nueva | `INSERT INTO historial_clinico` | ✅ ID generado |
| 7.3.2 | Actualizar historia existente | `UPDATE historial_clinico SET datos = ?` | ✅ `actualizado_en` actualizado |
| 7.3.3 | Datos JSON válidos | 🔍 `SELECT datos FROM historial_clinico WHERE id = ?` | JSON válido, parseable |
| 7.3.4 | Relación con cita | `SELECT cita_id FROM historial_clinico WHERE id = ?` | ✅ Coincide con cita correcta |

---

## FASE 8: Administración de Médicos (Admin)

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 8.1 | Lista de médicos | Admin → Staff Médico | ✅ Tarjetas con avatar, nombre, especialidad, precio, botones |
| 8.2 | Crear médico | Click "Nuevo Profesional" → llenar formulario | 🔍 `INSERT INTO doctores` |
| 8.3 | Campos obligatorios | Dejar campos vacíos | ❌ Error de validación |
| 8.4 | Precio USD correcto | Ingresar precio con decimales | ✅ Se guarda correctamente (sin duplicar/concatenar) |
| 8.5 | Contraseña obligatoria | Crear sin contraseña | ❌ "La contraseña es obligatoria para crear un médico" |
| 8.6 | Editar médico | Click "✏️ Editar" → modificar → guardar | 🔍 `UPDATE doctores` |
| 8.7 | Ver ficha de médico | Click "📋 Ver ficha" | ✅ Preview de ficha según especialidad |
| 8.8 | Médico en landing | Volver a landing | ✅ Médico aparece en sección correspondiente |
| 8.9 | Login con nuevo médico | Cerrar sesión → login como nuevo médico | ✅ Acceso correcto al portal |
| 8.10 | Especialidad del médico | 🔍 `SELECT especialidad_id FROM doctores WHERE id = ?` | ✅ ID correcto, JOIN con especialidades funciona |

---

## FASE 9: Administración de Pacientes (Admin)

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 9.1 | Lista de pacientes | Admin → Pacientes | ✅ Tabla con nombre, email, teléfono, documento |
| 9.2 | Búsqueda | Escribir en buscador | ✅ Filtra en tiempo real |
| 9.3 | Ver detalle | Click "👁️ Ver" | ✅ Modal con info del paciente y citas |
| 9.4 | Editar paciente | Click "✏️ Editar" → modificar | 🔍 `UPDATE pacientes` |
| 9.5 | Ver historial clínico | Click "📋 Ver Historial" | ✅ Modal con historial de citas + datos clínicos |

---

## FASE 10: Portal del Paciente

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 10.1 | Citas activas | Login como paciente → "Mis Citas" | ✅ Muestra citas pendientes/confirmadas |
| 10.2 | Historial de citas | Pestaña "Historial" | ✅ Citas pasadas con fecha, médico, especialidad |
| 10.3 | Propuestas pendientes | Médico propuso nueva fecha | ✅ Badge/notificación. Botones Aceptar/Rechazar |
| 10.4 | Cancelar cita | Click "Cancelar" en cita activa | ✅ Confirmación → cita cancelada |
| 10.5 | Datos personales | Pestaña "Mis Datos" | ✅ Ver nombre, email, teléfono, documento |
| 10.6 | Editar datos personales | Pestaña "Mis Datos" → Editar | ✅ Formulario editable con validación |

### 10.1 Derechos ARCO (Legal)

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 10.1.1 | Pestaña "Mis Derechos" visible | Portal paciente | ✅ Pestaña presente en navegación |
| 10.1.2 | Ver datos personales | Click "Ver mis datos" | ✅ Muestra todos los datos registrados |
| 10.1.3 | Solicitar eliminación de cuenta | Click "Solicitar eliminación" | 🔍 `UPDATE pacientes SET activo = FALSE, fecha_solicitud_eliminacion = NOW()` |
| 10.1.4 | Confirmación eliminación | Post-solicitud | ✅ Mensaje de 48h para eliminación |
| 10.1.5 | Descargar datos | Click "Descargar mis datos" | ✅ Archivo JSON/PDF con todos los datos |
| 10.1.6 | Soft delete funcional | Intentar login con cuenta desactivada | ❌ Debe rechazar acceso |

---

## FASE 11: Notificaciones

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 11.1 | Confirmación de cita | Enlace `/confirmar/:token` | ✅ Página carga, token válido |
| 11.2 | Token inválido/expirado | Enlace con token falso | ❌ Debe mostrar error |
| 11.3 | Confirmación exitosa | Click "Confirmar Asistencia" | 🔍 `estado` actualizado |
| 11.4 | Configuración notificaciones | Médico → Configuración | ✅ Checkboxes Email/WhatsApp guardan en `config_notificaciones` |
| 11.5 | Cron job recordatorios | Esperar ejecución del cron | 🔍 `SELECT * FROM logs_sistema WHERE tipo = 'recordatorio'` |
| 11.6 | Emails | 🔍 Verificar log de envíos | `SELECT * FROM logs_email` o similar |

---

## FASE 12: Páginas Legales y de Contenido

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 12.1 | Términos y Condiciones | Footer → "Términos" | ✅ Página completa con formato legal |
| 12.2 | Política de Privacidad | Footer → "Privacidad" | ✅ Incluye responsable, datos recopilados, base legal, destinatarios, plazos, derechos ARCO, medidas seguridad |
| 12.3 | Política de Datos | Footer → "Protección de Datos" | ✅ Página completa |
| 12.4 | Consentimiento Informado | Footer → "Consentimiento" | ✅ Explica telemedicina, limitaciones, emergencias |
| 12.5 | Modal Consentimiento | Registro | ✅ Aparece antes de completar registro |

---

## FASE 13: Configuración de Médicos (Admin/Staff)

| # | Prueba | 🔍 Verificar |
|---|--------|-------------|
| 13.1 | Médico creado se ve en landing | Lista de doctores actualizada |
| 13.2 | Médico creado aparece en booking flow | Disponible para pacientes |
| 13.3 | Editar precio USD de médico | Se refleja en booking |
| 13.4 | Editar especialidad de médico | Médico se mueve a la especialidad correcta |

---

## FASE 14: Impresión

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 14.1 | Imprimir receta/prescription | Modal abierto → Click "Imprimir" | ✅ Diálogo de impresión |
| 14.2 | Imprimir historia clínica | Gestión de Citas → "Ver Detalle" → "Imprimir" | ✅ Print preview limpio |
| 14.3 | Ocultar elementos de navegación | Print preview | ✅ No se ve sidebar, header, overlay |
| 14.4 | Múltiples historias en print | Seleccionar varias → Imprimir | ✅ Fluye entre páginas |

---

## FASE 15: Seguridad

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 15.1 | CORS | Request desde otro origen | ❌ Debe bloquear |
| 15.2 | SQL Injection | Ingresar `' OR 1=1 --` en campos | ❌ No debe devolver datos no autorizados |
| 15.3 | XSS | Ingresar `<script>alert('xss')</script>` | ❌ No debe ejecutarse |
| 15.4 | Passwords en texto plano | 🔍 `SELECT password FROM doctores` | ❌ Debe ser hash, nunca texto plano |
| 15.5 | Paciente accede a datos de otro | Modificar ID en URL/api call | ❌ Debe rechazar (401/403) |
| 15.6 | Token expirado | Usar token vencido | ❌ Debe rechazar |

---

## FASE 16: Responsive Design y UX

| # | Prueba | Dispositivo | 🔍 Verificar |
|---|--------|------------|-------------|
| 16.1 | Landing | 375px (iPhone SE) | ✅ Elementos no se salen, menú hamburguesa funcional |
| 16.2 | Booking flow | 375px | ✅ Pasos legibles, botones tappables |
| 16.3 | Admin portal | 375px | ✅ Tablas responsivas (scroll horizontal si es necesario) |
| 16.4 | Doctor portal | 768px (iPad) | ✅ Layout se adapta |
| 16.5 | Modales | 375px | ✅ No se salen del viewport, scroll interno |
| 16.6 | Staff Médico cards | 375px | ✅ Grid adaptativo (1 col en mobile, 2+ en desktop) |

---

## FASE 17: Migraciones BD

| # | Prueba | 🔍 Verificar |
|---|--------|-------------|
| 17.1 | Ejecutar migración nueva | `mysql < migration_vN.sql` | ✅ Sin errores |
| 17.2 | Rollback | Revertir migración | ✅ Tablas/columnas eliminadas correctamente |
| 17.3 | Datos existentes | Ejecutar migración sobre BD con datos | ✅ No pierde datos existentes (ALTER TABLE, no DROP) |
| 17.4 | Backups | Antes de migrar en producción | ✅ Backup existe y es restorable |

---

## FASE 18: Rendimiento

| # | Prueba | 🔍 Verificar |
|---|--------|-------------|
| 18.1 | Carga de landing | ✅ < 3s en 4G |
| 18.2 | Lista de doctores | ✅ < 2s |
| 18.3 | Lista de pacientes | ✅ < 2s (con 1000+ registros) |
| 18.4 | Calendario con horarios | ✅ < 2s |
| 18.5 | Carga de ficha médica en preview | ✅ < 3s |
| 18.6 | Impresión | ✅ Diálogo nativo del navegador aparece en < 1s |

---

## FASE 19: Casos Borde (Edge Cases)

| # | Prueba | 🔍 Verificar |
|---|--------|-------------|
| 19.1 | Paciente sin citas | Portal paciente muestra "No tienes citas" | ✅ Mensaje informativo, no crash |
| 19.2 | Médico sin pacientes | Portal médico vacío | ✅ Mensaje "No hay citas pendientes" |
| 19.3 | BD caída | Detener MySQL | ❌ Backend responde error 500, no crash silencioso |
| 19.4 | Backend caído | Detener backend | ❌ Frontend muestra "Error de conexión" |
| 19.5 | Token corrupto | Modificar token manualmente | ❌ Redirige a login |
| 19.6 | Doble click en botón | Hacer doble click en "Pagar" | ✅ Solo se crea UNA cita |
| 19.7 | Caracteres especiales | Nombre con tildes, ñ, emojis | ✅ Se guardan correctamente (utf8mb4) |
| 19.8 | Múltiples pestañas | Operar en 2 pestañas simultáneas | ✅ Sin conflictos de estado |

---

## Resumen de Reporte

```markdown
# Reporte de Pruebas — 2026-05-30

## Resumen
- **Total pruebas:** 11 (Fase 0: 5, Fase 1.1: 6)
- **✅ Aceptadas:** 11
- **❌ Rechazadas:** 0
- **⚠️ Advertencias:** 0
- **Cobertura:** Fase 0 ✅, Fase 1.1 (1.1.1–1.1.6) ✅

## Errores Críticos (Impiden producción)
| # | Descripción | Componente | Prioridad |
|---|-------------|-----------|-----------|

## Errores Menores
| # | Descripción | Componente | Prioridad |
|---|-------------|-----------|-----------|

## Observaciones
- Fase 0 verificada: entorno, servicios, BD, migraciones y build OK.
- Fase 1.1 (pruebas 1.1.1–1.1.6) verificadas exitosamente.
- Corregido: Modal "Ver mis datos" ahora carga todos los campos desde la BD (antes mostraba vacío por mismatch snake_case/camelCase).
  - Backend `upsertPatient` y `getAllPatients` ahora devuelven snake_case
  - Interfaz `Patient` ampliada con `sexo` y `direccion`
- Pendiente: Continuar con pruebas 1.1.7–1.1.10 y 1.2 Post-registro en BD.
```

---

## FASE 20: Zona Horaria (TimeZone)

### 20.1 Crear médico con zona horaria

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 20.1.1 | Zona horaria en formulario | Admin → Staff Médico → Nuevo Profesional | ✅ Campo "Zona Horaria" visible con selector de husos |
| 20.1.2 | Crear médico en México | Seleccionar país "México" y zona "America/Mexico_City" al crear | ✅ `SELECT zona_horaria FROM doctores WHERE id = ?` → `America/Mexico_City` |
| 20.1.3 | Crear médico en Argentina | Seleccionar zona "America/Argentina/Buenos_Aires" | ✅ Zona horaria guardada correctamente |
| 20.1.4 | Editar zona horaria | Editar médico → cambiar zona horaria | ✅ `UPDATE` refleja nuevo valor |

### 20.2 Agendar cita con zona horaria

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 20.2.1 | Paciente en Argentina agenda | Paciente con zona UTC-3 agenda cita | 🔍 `SELECT zona_horaria_paciente FROM citas WHERE id = ?` → `America/Argentina/Buenos_Aires` |
| 20.2.2 | Médico en México ve la cita | Login como médico con `America/Mexico_City` | ✅ La cita muestra indicador "Paciente en Argentina (America/Argentina/Buenos_Aires)" |
| 20.2.3 | Fecha correcta en BD | 🔍 `SELECT fecha_hora FROM citas WHERE id = ?` | ✅ La hora almacenada es la seleccionada por el paciente en su hora local |

### 20.3 Visualización de zona horaria

| # | Prueba | Pasos | 🔍 Verificar |
|---|--------|-------|-------------|
| 20.3.1 | Portal médico ve timezone del paciente | Cita pendiente con paciente en zona diferente | ✅ Texto "Paciente en [País] ([Timezone])" visible en la tarjeta |
| 20.3.2 | Admin ve zonas horarias | Panel Admin → Citas | ✅ Columnas de zona horaria visibles |
| 20.3.3 | Login del médico devuelve timezone | `POST /api/doctores/login` | ✅ Response incluye `timezone` del médico |

### 20.4 Migración y datos existentes

| # | Prueba | 🔍 Verificar |
|---|--------|-------------|
| 20.4.1 | Ejecutar migración v32 | `mysql < migration_v32_zona_horaria.sql` | ✅ Sin errores |
| 20.4.2 | Doctores existentes actualizados | `SELECT zona_horaria FROM doctores` | ✅ `America/Bogota` para Colombia, `America/Argentina/Buenos_Aires` para Argentina |
| 20.4.3 | Rollback | Revertir migración | ✅ Columnas eliminadas sin pérdida de datos |

---

*Documento generado: 2026-05-30*  
*Próxima revisión: Al completar cada fase*
