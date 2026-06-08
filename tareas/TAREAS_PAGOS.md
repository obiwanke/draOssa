# Tareas Pendientes: Integración de Pagos

**Fecha de creación**: 2026-04-22
**Estado**: Pendiente (previo a despliegue en Hostinger)
**Prioridad**: Alta

---

## Contexto

El sistema actual permite al paciente seleccionar un método de pago (tarjeta, efectivo, transferencia), pero **no procesa pagos reales** - solo registra la elección en la base de datos. Para producción en Hostinger, se requiere integración real con procesadores de pago.

**Requisito confirmado**: Integrar **ambos** procesadores - Stripe y MercadoPago.

---

## Proveedores Seleccionados

| Proveedor | Uso | Comisiones (aprox) |
|----------|-----|-------------------|
| **Stripe** | Pagos con tarjeta (internacional) | 2.9% + $0.30 |
| **MercadoPago** | Pagos locales (México/LATAM) | 2.99% + IVA |

---

## Tareas por Completar

### 1. Backend - Instalación de SDKs

- [ ] Instalar `stripe` en `backend/package.json`
- [ ] Instalar `mercadopago` en `backend/package.json`
- [ ] Configurar variables en `backend/.env`:
  - `STRIPE_SECRET_KEY`
  - `STRIPE_WEBHOOK_SECRET`
  - `MP_ACCESS_TOKEN`

### 2. Backend - Controlador de Pagos

- [ ] Crear `backend/src/controllers/pagos.controller.ts`

  Endpoints requeridos:

  | Método | Endpoint | Descripción |
  |--------|----------|-------------|
  | POST | `/api/pagos/stripe/create-session` | Crear sesión de Stripe Checkout |
  | POST | `/api/pagos/mercadopago/create-preference` | Crear preferencia de MP |
  | POST | `/api/pagos/webhook/stripe` | Webhook Stripe (confirmación) |
  | POST | `/api/pagos/webhook/mercadopago` | Webhook MP (confirmación) |

- [ ] Actualizar `backend/src/app.ts` para incluir rutas de pagos

### 3. Base de Datos

- [ ] Agregar columnas a tabla `citas`:
  ```sql
  ALTER TABLE citas ADD COLUMN monto DECIMAL(10,2);
  ALTER TABLE citas ADD COLUMN estado_pago ENUM('pendiente','aprobado','rechazado') DEFAULT 'pendiente';
  ALTER TABLE citas ADD COLUMN stripe_payment_id VARCHAR(100);
  ALTER TABLE citas ADD COLUMN mp_payment_id VARCHAR(100);
  ALTER TABLE citas ADD COLUMN fecha_pago DATETIME;
  ```

### 4. Frontend - React

- [ ] Actualizar flujo de reserva de cita:
  1. Paciente selecciona método de pago (Stripe/MP)
  2. Redirección al checkout del procesador
  3. Pago exitoso → Webhook → Crear cita en BD
  4. Mostrar confirmación

- [ ] Actualizar `src/data/medicalData.ts` para incluir nuevos métodos de pago con logos

### 5. Configuración de Producción

- [ ] Obtener credenciales de Stripe Dashboard (modo producción)
- [ ] Obtener credenciales de MercadoPago Dev Portal (modo producción)
- [ ] Configurar URLs de webhook en paneles:
  - Stripe: `https://tu-dominio.com/api/pagos/webhook/stripe`
  - MP: `https://tu-dominio.com/api/pagos/webhook/mercadopago`
- [ ] Verificar que SSL esté activo (certificado del plan de migración)

### 6. Testing

- [ ] Probar flujo completo con Stripe (sandbox)
- [ ] Probar flujo completo con MercadoPago (sandbox)
- [ ] Verificarwebhooks en ambiente de pruebas

---

## Dependencias Externas

| Recurso | URL |
|--------|-----|
| Stripe Dashboard | https://dashboard.stripe.com |
| Stripe Docs | https://stripe.com/docs |
| MercadoPago Dev Portal | https://www.mercadopago.com.mx/devplatform |
| Documentación MP | https://www.mercadopago.com.mx/developers |

---

## Notas

- **Hostinger VPS requerido**: El plan de migración existente (`PLAN_MIGRACION_HOSTINGER.md`) ya especifica usar VPS (no shared hosting), lo cual es necesario para Node.js.
- **SSL obligatorio**: Both Stripe y MercadoPago requieren HTTPS para webhooks.
- **Modo Sandbox**: During development, use las key de prueba/sandbox. Cambiar a producción al deployar.

---

## Historial

| Fecha | Cambio |
|-------|--------|
| 2026-04-22 | Creado el documento de tareas |