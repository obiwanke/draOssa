# PROGRESO DEL PROYECTO (PMO)

## Estado Actual
El proyecto cuenta con un frontend moderno en React + Vite + Tailwind CSS y un backend Node.js + Express + MySQL. Soporta 4 tipos de cita: Online ($40), Domicilio ($60), Ecografía ($80), Consultorio ($50).

---

## 🔐 CUMPLIMIENTO NORMATIVO (2026-04-16)

> **Documentación**: Ver `COMPLIANCE.md` para detalles legales completos.

### Leyes Aplicables
- **Ley 25.326**: Protección de Datos Personales
- **Ley 26.529**: Derechos del Paciente, Historia Clínica y Consentimiento Informado

### Estado General
| Fase | Estado | Prioridad |
|------|--------|----------|
| Consentimiento y Aviso de Privacidad | ⏳ Pendiente | Alta |
| Derechos ARCO del Paciente | ⏳ Pendiente | Alta |
| Auditoría de Accesos | ⏳ Pendiente | Alta |
| Control Multi-Médico | ⏳ Pendiente | Media |
| Registro RNBD | ⏳ Pendiente | Alta |
| SSL/HTTPS | ⏳ Pendiente | Media |

### Archivos de Tareas
- **JSMaster**: `.agent/agents/TASKS_JSMaster.md`
- **SQLArchitect**: `.agent/agents/TASKS_SQLArchitect.md`
- **Cumplimiento**: `COMPLIANCE.md`

---

## Funcionalidades Implementadas (2026-03-26)

### Tipos de Cita Extendidos
- [x] **Migración BD**: `db/migration_v3_tipos_cita.sql` con `tipo_cita` y `direccion`
- [x] **Backend**: Validación y manejo de `appointmentType` y `address`
- [x] **Frontend**: Selector visual de tipo de cita, precios dinámicos, campo de dirección condicional

---

## Tareas Pendientes para un Proyecto 100% Funcional

### 1. Backend y Base de Datos (@SQLArchitect / @JSMaster)
- [x] **Definir Arquitectura de BD**: Diseñar el esquema relacional exacto para Pacientes, Doctores, Citas médicas y Logs de notificaciones.
- [x] **Crear la Base de Datos**: Inicializar la base de datos y proveer scripts de migración/seed.
- [x] **Desarrollar API Backend**: Levantar un servidor (por ejemplo en Node.js/Express o Next.js API Routes).
- [x] **Sincronizar Frontend con API**: Reemplazar todas las funciones de `localStorage` en `App.tsx` por llamadas fetch/axios al backend.

### 2. Configuración Crítica del Entorno (@PMO / @JSMaster)
- [x] **Variables de Entorno (.env)**: Crear archivo `.env` o `.env.local` con las variables críticas (credenciales de BD, URLs de API, JWT secrets).
- [x] **Configuración de CORS**: Asegurar la política de orígenes seguros entre el frontend y el backend.

### 3. Autenticación y Seguridad (@JSMaster)
- [x] **Autenticación Real**: Reemplazar las credenciales estáticas ("admin" / "Admin2025!") por un sistema de auth con JWT o sesiones de cookies seguras.
- [x] **Registro de Usuarios con Hashes**: Almacenar contraseñas de forma segura en la base de datos (p. ej. bcrypt).

### 4. Integraciones de Terceros
- [ ] **Pasarela de Pago Real**: Integrar Stripe, MercadoPago o PayPal en el flujo de pagos.
- [x] **Sistema de Notificaciones Reales**: 
  - [x] Migración BD v9 con tokens de confirmación y configuración
  - [x] Servicio de envío de emails (nodemailer)
  - [x] Servicio de envío de WhatsApp (API ready)
  - [x] Cron job cada hora para procesar recordatorios 24h antes
  - [x] Endpoints públicos de confirmación para pacientes
  - [x] Endpoints protegidos para configuración del médico
  - [ ] **Pendiente**: Configurar credenciales SMTP y WhatsApp Business API

### 5. Testing (@Tester-Flash)
- [ ] **Test Unitarios / Integración**: Implementar tests con Jest/Vitest/Cypress para el flujo principal (registro de pacientes, reserva de citas, y login de admin).
- [ ] **Variables y CI/CD**: Validar el despliegue automático hacia environments de Test y Producción.

---

## Historial de Actualizaciones

| Fecha | Cambio | Responsable |
|-------|--------|-------------|
| 2026-03-26 | Estado inicial del documento | Sistema |
| 2026-04-16 | Agregada sección de Cumplimiento Normativo | Sistema |
