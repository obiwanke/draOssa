# 📋 TAREAS: Medify_Med - JSMaster

## Rol
Senior Fullstack Engineer (React, Node.js, TypeScript)

## Reglas del Proyecto
- Clean Code: Principios SOLID y DRY
- Tipado Estricto: TypeScript, prohibido `any`
- Hooks personalizados para estado complejo
- Manejo de errores con try/catch
- Revisar package.json antes de agregar librerías
- **NO modificar archivos SQL o base de datos**
- Branded como "Medify_Med" (no "Dra Ossa")

---

## 🔴 FASE 1: Landing Page - Medify_Med

### Descripción
Nueva página principal sin carousel de médicos, nuevo branding.

### Tareas
1. [ ] Renombrar branding "Dra Ossa" → "Medify_Med" en:
   - Header/Logo
   - Title de la página
   - Footer
   - Meta tags

2. [ ] Eliminar carousel de médicos del landing (renderLanding)

3. [ ] Crear nuevo diseño landing público:
   - Hero section con título "Agenda tu cita médica"
   - Subtítulo explicativo
   - Botones: "Iniciar Sesión" / "Registrarse"
   - Sección "Cómo funciona" (3 pasos)
   - Sección "Por qué elegirnos" (beneficios)
   - Footer con info de contacto

4. [ ] Actualizar menú de navegación:
   - Mantener: Login / Registrarse
   - Quitar: Lista de médicos (público)
   - Quitar: "Soy Médico" del menú público

### Archivos a Modificar
- `src/App.tsx` - renderLanding(), renderHeader()
- `src/components/` - Logo, header, footer
- `index.html` - Título y meta tags

### Checklist
- [ ] Logo actualizado a "Medify_Med"
- [ ] Sin carousel de médicos
- [ ] Navegación simplificada
- [ ] Landing responsive

---

## 🔴 FASE 2: Flujo de Agendamiento Paciente

### Descripción
Flujo completo: Especialidad → Médico → Calendario → Resumen → Pago → Confirmación

### 2.1 Selector de Especialidad

**Tareas:**
1. [ ] Crear componente `EspecialidadSelector.tsx`
2. [ ] Cargar especialidades desde `/api/especialidades`
3. [ ] Mostrar como grid/tarjetas con iconos
4. [ ] Diseño visual atractivo

**Componente:**
```tsx
interface Especialidad {
  id: number;
  nombre: string;
  nombre_en: string;
  icono: string;
}

// Grid de tarjetas con hover effect
// Al hacer click, guardar especialidad seleccionada y avanzar
```

### 2.2 Lista de Médicos Filtrada

**Tareas:**
1. [ ] Endpoint backend: `GET /api/doctores?especialidad=X`
2. [ ] Componente `MedicoCard.tsx`
3. [ ] Mostrar: foto, nombre, especialidad, precio, ubicación
4. [ ] Ordenar por nombre/disponibilidad

**Componente:**
```tsx
interface Medico {
  id: number;
  nombre_completo: string;
  especialidad: string;
  precio_consulta: number;
  ciudad: string;
  imagen_url: string;
  activo: boolean;
}

// Card con foto, info, botón "Ver Disponibilidad"
```

### 2.3 Calendario de Disponibilidad

**Tareas:**
1. [ ] Endpoint: `GET /api/doctores/:id/disponibilidad?mes=2026-05`
2. [ ] Componente `Calendario.tsx`
3. [ ] Calendario mensual visual
4. [ ] Fechas disponibles: clickeables
5. [ ] Fechas no disponibles: deshabilitadas/gris
6. [ ] Al seleccionar fecha → mostrar slots de hora

**Slots por día:**
```tsx
// Endpoint: GET /api/doctores/:id/slots?fecha=2026-05-15
interface Slot {
  hora: string; // "09:00"
  disponible: boolean;
}

// Grid de horarios disponibles
```

### 2.4 Resumen de Cita (Antes del Pago)

**Tareas:**
1. [ ] Componente `ResumenCita.tsx`
2. [ ] Mostrar: Médico, Especialidad, Fecha, Hora, Precio
3. [ ] **ADVERTENCIA VISIBLE:**
   ```
   ⚠️ Política de Cancelación:
   • Cancelas >24h antes → 100% reembolso
   • Cancelas ≤24h antes → 15% penalización
   ```
4. [ ] Checkbox obligatorio: "Acepto la política de cancelación"
5. [ ] Botón "Proceder al Pago"

### 2.5 Pago Online (Placeholder)

**Tareas:**
1. [ ] Estructura para integración con gateways (Stripe/PayPal/MercadoPago)
2. [ ] Estados de pago: `pendiente`, `completado`, `fallido`
3. [ ] Al pagar exitosamente → crear cita con estado `pendiente_aprobacion`
4. [ ] Endpoint: `POST /api/citas`

**Payload:**
```tsx
interface NuevaCita {
  paciente_id: number;
  doctor_id: number;
  fecha_hora: string; // "2026-05-15 10:00:00"
  motivo_consulta: string;
  estado_pago: 'pendiente' | 'completado';
  metodo_pago: string; // "stripe" | "mercadopago" | "paypal"
}
```

### Checklist Fase 2
- [ ] EspecialidadSelector con 26 opciones
- [ ] Lista médicos filtrada por especialidad
- [ ] Calendario con disponibilidad
- [ ] Resumen con advertencia de cancelación
- [ ] Checkbox obligatorio aceptando política
- [ ] Pago (placeholder)
- [ ] Creación de cita con estado `pendiente_aprobacion`

---

## 🔴 FASE 3: Portal Médico

### Descripción
Login médico, dashboard, aprobar/rechazar citas, timeout 5h auto-aprobación.

### 3.1 Login Médico

**Tareas:**
1. [ ] Verificar endpoint `POST /api/doctores/login` existente
2. [ ] Asegurar que retorna JWT con `doctor_id`
3. [ ] Crear página `renderDoctorLogin()`
4. [ ] Redirigir a portal médico tras login

**UI:**
```
┌─────────────────────────────┐
│  Portal Médico - Medify_Med  │
├─────────────────────────────┤
│  Usuario: [____________]     │
│  Contraseña: [____________]  │
│                             │
│  [    Iniciar Sesión    ]   │
└─────────────────────────────┘
```

### 3.2 Dashboard del Médico

**Tareas:**
1. [ ] Crear página `renderDoctorPortal()` (ya existe, modificar)
2. [ ] Pestañas:
   - **Solicitudes** (pendientes de aprobación)
   - **Próximas Citas** (confirmadas)
   - **Historial** (completadas/canceladas)
3. [ ] Botón "Actualizar" para recargar manualmente (sin polling)

**Datos:**
```tsx
// Endpoint: GET /api/doctores/:id/citas?estado=pendiente_aprobacion
interface Cita {
  id: number;
  paciente_nombre: string;
  fecha_hora: string;
  estado: string;
  precio: number;
}

// Endpoint: GET /api/doctores/:id/citas?estado=confirmada
// Endpoint: GET /api/doctores/:id/citas?estado=completada
```

### 3.3 Gestionar Solicitudes

**Tareas:**
1. [ ] Vista de solicitud con detalles:
   - Paciente nombre
   - Fecha y hora elegida
   - Motivo de consulta
   - Precio
   - Fecha de solicitud

2. [ ] Acciones:
   - **Aprobar:** Muestra confirmación, cambia estado a `confirmada`, notifica paciente
   - **Rechazar:** Modal para ingresar motivo, cambia a `rechazada`, activa reembolso
   - **Proponer fecha:** Modal con calendario, envía propuesta al paciente

3. [ ] Endpoint: `PUT /api/citas/:id`
   ```tsx
   interface ActualizarCita {
     estado?: 'confirmada' | 'rechazada';
     notas_doctor?: string;
     fecha_propuesta?: string;
     causa_rechazo?: string;
   }
   ```

**UI Solicitud:**
```
┌─────────────────────────────────────┐
│  📋 Nueva Solicitud de Cita          │
├─────────────────────────────────────┤
│  Paciente: Juan Pérez               │
│  Fecha: 15 Mayo 2026 - 10:00 AM     │
│  Precio: $50.00 USD                  │
│  Solicitada: hace 2 horas           │
│                                     │
│  Motivo: Dolor de cabeza recurrente  │
├─────────────────────────────────────┤
│  [   Aprobar   ] [  Rechazar  ]      │
│  [ Proponer otra fecha ]             │
└─────────────────────────────────────┘
```

### 3.4 Timeout 5 Horas (Auto-Aprobación)

**Tareas:**
1. [ ] Endpoint: `GET /api/citas/timeout-check`
2. [ ] Encontrar citas con estado `pendiente_aprobacion` y fecha_creacion < 5 horas
3. [ ] Cambiar automáticamente a `confirmada`
4. [ ] Crear logs de auto-aprobación
5. [ ] Notificar al paciente

**Cron Job (backend):**
```typescript
// Ejecutar cada 15 minutos
// SELECT * FROM citas
// WHERE estado = 'pendiente_aprobacion'
// AND creado_en < NOW() - INTERVAL 5 HOUR
```

### Checklist Fase 3
- [ ] Login médico funcional
- [ ] Dashboard con 3 pestañas
- [ ] Ver solicitudes pendientes
- [ ] Aprobar / Rechazar / Proponer fecha
- [ ] Timeout 5h funciona
- [ ] Notificaciones automáticas

---

## 🔴 FASE 4: Sistema de Notificaciones

### Descripción
Notificaciones Email + WhatsApp en todos los eventos del flujo.

### Eventos y Mensajes

| Evento | Destinatario | Canal | Contenido |
|--------|--------------|-------|-----------|
| Paciente agenda | Médico | Email + WhatsApp | Nueva solicitud de cita de [Paciente] para [Fecha] |
| Médico aprueba | Paciente | Email + WhatsApp | Tu cita con [Médico] fue confirmada para [Fecha] |
| Médico rechaza | Paciente | Email + WhatsApp | Tu cita fue cancelada. Reembolso en proceso. |
| Médico propone fecha | Paciente | Email + WhatsApp | [Médico] propuso nueva fecha: [Fecha]. Aceptar/Rechazar |
| Auto-aprobación | Paciente | Email + WhatsApp | Tu cita fue confirmada automáticamente |
| Paciente cancela | Médico | Email + WhatsApp | [Paciente] canceló su cita del [Fecha] |
| Médico cancela | Paciente | Email + WhatsApp | Tu cita fue cancelada. Reembolso en proceso. |
| Recordatorio 24h | Ambos | Email + WhatsApp | Recordatorio: tienes cita mañana a las [Hora] |

### Endpoints

```typescript
// POST /api/notificaciones
interface Notificacion {
  destinatario_email: string;
  destinatario_telefono: string;
  tipo: 'nueva_cita' | 'aprobacion' | 'rechazo' | 'propuesta' | 'cancelacion' | 'recordatorio';
  cita_id: number;
  canal: 'email' | 'whatsapp' | 'ambos';
}

// Service (backend/src/services/notificacion.service.ts)
// - Envío de emails (nodemailer)
// - Envío de WhatsApp (Twilio o similar)
```

### Checklist Fase 4
- [ ] Servicio de notificaciones
- [ ] Template de emails
- [ ] Template de WhatsApp
- [ ] Todos los eventos conectados

---

## 🔴 FASE 5: Portal Paciente (Portal Existente - Actualizar)

### Descripción
Actualizar portal paciente existente con nuevas funcionalidades.

### Tareas

**5.1 Ver Citas Actuales**
1. [ ] Ver citas confirmadas próximas
2. [ ] Ver citas pendientes de aprobación
3. [ ] Ver propuestas de fecha del médico

**5.2 Historial de Citas (Read Only)**
1. [ ] Ver citas pasadas
2. [ ] Ver detalles de cada cita
3. [ ] **NO editable**, solo lectura

**5.3 Cancelar Cita**
1. [ ] Verificar tiempo restante (>24h o ≤24h)
2. [ ] Mostrar advertencia de penalización si aplica
3. [ ] Confirmación de cancelación
4. [ ] Endpoint: `PUT /api/citas/:id/cancelar`

**5.4 Responder a Propuesta de Fecha**
1. [ ] Ver fecha propuesta por médico
2. [ ] Botones: Aceptar / Rechazar
2. [ ] Endpoint: `PUT /api/citas/:id/respuesta-propuesta`

### Checklist Fase 5
- [ ] Citas actuales visibles
- [ ] Historial read-only
- [ ] Cancelar con advertencia
- [ ] Responder propuestas de fecha

---

## 🟡 FASE 6: Admin Global (Placeholder)

### Descripción
Módulo admin para gestión de médicos (no aprobación de citas).

### Tareas

**6.1 CRUD Médicos**
1. [ ] Ver lista de médicos
2. [ ] Crear médico
3. [ ] Editar médico
4. [ ] Activar/Desactivar médico

**6.2 Configurar Horarios**
1. [ ] Días disponibles (checkboxes)
2. [ ] Horarios por día
3. [ ] Duración de slot (30min/45min/1hr)

**6.3 Dashboard Admin**
1. [ ] Stats: Médicos, Pacientes, Citas
2. [ ] Ver todas las citas
3. [ ] **NO aprobar/rechazar citas**

### Checklist Fase 6
- [ ] CRUD médicos completo
- [ ] Configuración de horarios
- [ ] Dashboard con estadísticas
- [ ] Sin capacidad de aprobar citas

---

## 🟢 FASE 7: Pagos (Placeholder)

### Descripción
Estructura para integración con gateways de pago.

### Tareas
1. [ ] Crear servicio de pagos
2. [ ] Endpoint para iniciar pago
3. [ ] Webhook para confirmar pago
4. [ ] Manejo de fallos
5. [ ] Configuración en `.env`

### Gateways Soportados (futuro)
- Stripe
- PayPal
- MercadoPago

### Checklist Fase 7
- [ ] Servicio de pagos base
- [ ] Endpoints listos para gateway
- [ ] Placeholder funcional

---

## 📝 NOTAS IMPORTANTES

### Orden de Implementación
1. Fase 1: Landing (identidad del proyecto)
2. Fase 2: Flujo Paciente (core del negocio)
3. Fase 3: Portal Médico (aprobar/rechazar)
4. Fase 4: Notificaciones (comunicación)
5. Fase 5: Portal Paciente (actualizar existente)
6. Fase 6: Admin (gestión)
7. Fase 7: Pagos (placeholder)

### NO Modificar
- Archivos SQL (consultar a @SQLArchitect)
- Schema de base de datos
- Migraciones existentes

### Archivos a Crear
- `src/components/EspecialidadSelector.tsx`
- `src/components/MedicoCard.tsx`
- `src/pages/Calendario.tsx`
- `src/pages/ResumenCita.tsx`
- `src/components/DoctorLogin.tsx`
- `src/services/notificacion.service.ts` (backend)

---

## ✅ VERIFICACIÓN DE CADA FASE

Después de completar cada fase:
1. Probar flujo completo
2. Verificar que no rompe funcionalidades existentes
3. Revisar consola por errores
4. Actualizar PROGRESO_MEDIFY.md con estado

---

*Última actualización: 2026-05-12*