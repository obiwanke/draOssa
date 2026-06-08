# Arquitectura del Sistema - Dra. Ossa

## Visión General

Sistema de gestión de clínica médica con agenda online, notificaciones automáticas y panel administrativo.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND (React + Vite)                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────────────────┐ │
│  │ Landing  │  │ Booking  │  │ Dashboard│  │ Página Confirmación    │ │
│  │  Page    │  │  Flow    │  │ Médico   │  │ /confirmar/:token       │ │
│  └──────────┘  └──────────┘  └──────────┘  └────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           BACKEND (Node.js + Express)                    │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │                         API REST                                    │ │
│  │  /api/pacientes  /api/doctores  /api/citas  /api/notificaciones    │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────┐  │
│  │  Controllers     │  │  Services        │  │  Jobs (Cron)         │  │
│  │  - pacientes     │  │  - notificaciones│  │  - reminder.job      │  │
│  │  - doctores      │  │  - email         │  │                      │  │
│  │  - citas         │  │  - whatsapp      │  │                      │  │
│  │  - notificaciones│  │                  │  │                      │  │
│  └──────────────────┘  └──────────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         BASE DE DATOS (MySQL)                           │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────────┐   │
│  │ pacientes  │  │ doctores   │  │   citas    │  │ tokens_confirm │   │
│  ├────────────┤  ├────────────┤  ├────────────┤  ├────────────────┤   │
│  │ admin      │  │ noticias   │  │ historias  │  │ config_notif   │   │
│  └────────────┘  └────────────┘  └────────────┘  └────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

## Stack Tecnológico

| Capa | Tecnología |
|------|------------|
| Frontend | React 18, TypeScript, Tailwind CSS, Vite |
| Backend | Node.js, Express 5, TypeScript |
| Base de Datos | MySQL 8 |
| ORM | mysql2 (queries directas) |
| Email | Nodemailer + SMTP |
| WhatsApp | WhatsApp Business API |
| Scheduler | node-cron |

## Modelo de Datos

### Tablas Principales

```
administradores ──┬──┬── pacientes ──┬──┬───┬─── citas ─────────────┐
                  │  │                │  │   │                        │
                  │  │                │  │   └─── tokens_confirmacion
                  │  │                │  │        (FK: citas.id)    
                  │  │                │  │
                  │  │                └──┼──────── recordatorios_enviados
                  │  │                   │      (FK: citas.id, tokens.id)
                  │  │                   │
                  │  └─── config_notificaciones
                  │        (FK: doctores.id)
                  │
                  └─── doctores ──┬───┴─── noticias
                                  │          historias_clinicas
```

### Flujo de Notificaciones

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         FLUJO DE RECORDATORIOS                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  [CRON: cada hora]                                                      │
│        │                                                                │
│        ▼                                                                │
│  ┌─────────────────┐     ┌──────────────────┐                          │
│  │ SELECT citas    │────▶│ WHERE fecha_hora │                          │
│  │ entre 20-28h    │     │ = NOW() + 24h    │                          │
│  └─────────────────┘     └──────────────────┘                          │
│                                    │                                    │
│                                    ▼                                    │
│  ┌─────────────────────────────────────────────────────────────┐        │
│  │              PARA CADA CITA SIN RECORDATORIO               │        │
│  │  1. Generar UUID token (expires +48h)                       │        │
│  │  2. Guardar en tokens_confirmacion                          │        │
│  │  3. Enviar email según config.doctor                        │        │
│  │  4. Enviar WhatsApp si está habilitado                     │        │
│  │  5. Registrar en recordatorios_enviados                     │        │
│  └─────────────────────────────────────────────────────────────┘        │
│                                                                         │
│  [PACIENTE HACE CLICK EN LINK]                                          │
│                                                                         │
│  GET /api/notificaciones/confirmar/:token                              │
│        │                                                                │
│        ▼                                                                │
│  ┌─────────────────────────────────────────────────────────────┐        │
│  │ Validar: token existe? │ no expirado? │ no usado?          │        │
│  └─────────────────────────────────────────────────────────────┘        │
│        │                         │                                    │
│        │                         ▼                                    │
│        │         ┌───────────────────────────────────────┐            │
│        │         │  POST /api/notificaciones/confirmar   │            │
│        │         │  1. Marcar token como USADO           │            │
│        │         │  2. Marcar recordatorio como CONFIRMADO│           │
│        │         │  3. Enviar email al MÉDICO             │            │
│        │         │     "Paciente X confirmó su cita"     │            │
│        │         └───────────────────────────────────────┘            │
│        │                                                                │
│        ▼                                                                │
│  [PÁGINA WEB] Confirmación exitosa                                     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

## API Endpoints

### Notificaciones (Nuevas)

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/api/notificaciones/confirmar/:token` | No | Info de cita para confirmar |
| POST | `/api/notificaciones/confirmar/:token` | No | Confirmar cita |
| GET | `/api/notificaciones/config?doctor_id=X` | JWT | Obtener config |
| PUT | `/api/notificaciones/config` | JWT | Actualizar config |

### Configuración de Notificaciones

```typescript
interface NotificacionConfig {
  doctorId: number;
  emailHabilitado: boolean;    // Default: true
  whatsappHabilitado: boolean; // Default: false
  horasAntes: number;          // Default: 24
  emailDestino: string | null; // Email del médico para recibir confirmaciones
}
```

## Variables de Entorno

```bash
# Notificaciones
FRONTEND_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=notificaciones@tuclinica.com
SMTP_PASS=password_smtp
WHATSAPP_API_URL=https://graph.facebook.com/v18.0/messages
WHATSAPP_API_TOKEN=token_whatsapp_business
WHATSAPP_PHONE_NUMBER=+1234567890
```

## Scripts de Base de Datos

```bash
# Ejecutar migraciones
mysql -u root -p dra_ossa_db < db/migration_v9_notificaciones.sql

# Verificar tablas
mysql -u root -p -e "SHOW TABLES;" dra_ossa_db
```

## Próximos Pasos

1. [ ] Integrar proveedor real de WhatsApp Business API
2. [ ] Implementar cola de trabajos para reintentos (Redis/RabbitMQ)
3. [ ] Dashboard de analytics de notificaciones
4. [ ] Notificaciones push web (Service Workers)
