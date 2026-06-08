# 📋 TAREAS: Medify_Med - SQLArchitect

## Rol
Senior Database Administrator & Backend Security Specialist

## Reglas del Proyecto
- Consultas optimizadas, evitar SELECT *
- Seguridad: Row Level Security, protección contra SQL injection
- Scripts SQL listos para ejecutar
- snake_case para tablas/columnas
- Documentar Foreign Keys
- **NO intervenir en CSS o componentes React**

---

## 🔴 FASE 1: Auditoría de Estructura Actual

### Descripción
Revisar estructura actual de BD para entender estado antes de cambios.

### Tareas
1. [ ] Revisar tabla `citas` - estados actuales
2. [ ] Revisar tabla `doctores` - campos de horarios
3. [ ] Revisar tabla `especialidades` - datos existentes
4. [ ] Documentar foreign keys actuales

### Checklist
- [ ] Estado actual de campos
- [ ] Índices existentes
- [ ] Constraints

---

## 🔴 FASE 2: Migraciones para Medify_Med

### Descripción
Scripts SQL para implementar nuevas funcionalidades.

### 2.1 Extension Estados Cita

**Archivo:** `db/migrations/v23_estados_cita.sql`

**Descripción:** Extender estados de cita para el nuevo flujo.

**Script:**
```sql
-- Migration v23: Estados extendidos de citas
-- Fecha: 2026-05-12
-- Descripción: Agregar estados para flujo Medify_Med

-- Agregar nuevos valores a ENUM estado
ALTER TABLE citas 
MODIFY COLUMN estado ENUM(
    'pendiente_aprobacion',  -- Nueva: después de pago, esperando médico
    'confirmada',            -- Ya existe: aprobada por médico o auto
    'rechazada',             -- Ya existe: médico rechazó
    'cancelada_paciente',    -- Nueva: paciente canceló
    'cancelada_medico',      -- Nueva: médico canceló
    'completada',            -- Ya existe: cita realizada
    'no_asistio'             -- Nueva: paciente no asistió
) DEFAULT 'pendiente_aprobacion';

-- Agregar campo para rastrear timeout
ALTER TABLE citas
ADD COLUMN timeout_5h_at DATETIME NULL 
COMMENT 'Marca cuando se auto-aprobó por timeout de 5h';

-- Agregar campo para penalización
ALTER TABLE citas
ADD COLUMN porcentaje_penalizacion INT DEFAULT 0
COMMENT '0 = sin penalización, 15 = 15% penalización';

-- Índice para buscar citas pendientes rápidamente
CREATE INDEX idx_citas_pendiente_aprobacion 
ON citas(estado, fecha_hora);

-- Índice para timeout
CREATE INDEX idx_citas_timeout 
ON citas(estado, created_at) 
WHERE estado = 'pendiente_aprobacion';
```

### 2.2 Tabla Reembolsos

**Archivo:** `db/migrations/v24_reembolsos.sql`

**Descripción:** Tabla para tracking de devoluciones.

**Script:**
```sql
-- Migration v24: Tabla de Reembolsos
-- Fecha: 2026-05-12
-- Descripción: Tracking de reembolsos por cancelaciones

CREATE TABLE IF NOT EXISTS reembolsos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cita_id INT NOT NULL,
    monto_original DECIMAL(10,2) NOT NULL,
    monto_reembolsado DECIMAL(10,2) NOT NULL,
    porcentaje_penalizacion INT DEFAULT 0 COMMENT '0, 15',
    causa ENUM(
        'medico_rechaza',     -- Médico rechazó → 100% reembolsado
        'medico_cancela',     -- Médico canceló → 100% reembolsado
        'paciente_cancela',   -- Paciente canceló → % según tiempo
        'timeout_auto'        -- Auto-aprobación → no reembolso
    ) NOT NULL,
    estado ENUM('pendiente', 'procesando', 'completado', 'fallido') DEFAULT 'pendiente',
    gateway_referencia VARCHAR(255) COMMENT 'Referencia del gateway de pago',
    fecha_proceso DATETIME,
    observaciones TEXT,
    creado_por INT COMMENT 'ID del usuario que initiate el reembolso',
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cita_id) REFERENCES citas(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices
CREATE INDEX idx_reembolsos_cita ON reembolsos(cita_id);
CREATE INDEX idx_reembolsos_estado ON reembolsos(estado);
CREATE INDEX idx_reembolsos_fecha ON reembolsos(creado_en);
```

### 2.3 Tabla Configuración Sistema

**Archivo:** `db/migrations/v25_configuracion.sql`

**Descripción:** Configuración de tiempos y reglas de negocio.

**Script:**
```sql
-- Migration v25: Configuración del Sistema
-- Fecha: 2026-05-12
-- Descripción: Parámetros configurables del sistema

CREATE TABLE IF NOT EXISTS configuracion_sistema (
    id INT AUTO_INCREMENT PRIMARY KEY,
    clave VARCHAR(100) NOT NULL UNIQUE,
    valor VARCHAR(255) NOT NULL,
    descripcion TEXT,
    tipo ENUM('entero', 'decimal', 'texto', 'booleano', 'json') DEFAULT 'texto',
    editable BOOLEAN DEFAULT TRUE,
    actualizado_por INT,
    actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos iniciales
INSERT INTO configuracion_sistema (clave, valor, descripcion, tipo) VALUES
('timeout_aprobacion_horas', '5', 'Horas para auto-aprobar citas pendientes', 'entero'),
('penalizacion_cancelacion_porcentaje', '15', 'Porcentaje penalización cancelación tardía', 'entero'),
('tiempo_minimo_cancelacion_horas', '24', 'Horas antes de cita para evitar penalización', 'entero'),
('slot_duracion_minutos', '30', 'Duración por defecto de cada slot', 'entero'),
('recordatorio_horas_antes', '24', 'Horas antes de cita para enviar recordatorio', 'entero'),
('max_citas_por_dia_medico', '20', 'Máximo de citas por médico por día', 'entero'),
('moneda_default', 'USD', 'Moneda por defecto del sistema', 'texto'),
('pagina_activa', 'true', 'Sistema activo o en mantenimiento', 'booleano');
```

### 2.4 Tabla Propuestas de Fecha

**Archivo:** `db/migrations/v26_propuestas_fecha.sql`

**Descripción:** Para cuando médico propone fecha alternativa.

**Script:**
```sql
-- Migration v26: Propuestas de Fecha
-- Fecha: 2026-05-12
-- Descripción: Seguimiento de propuestas de fecha alternativa

CREATE TABLE IF NOT EXISTS propuestas_fecha (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cita_id INT NOT NULL,
    fecha_propuesta DATETIME NOT NULL,
    estado ENUM('pendiente', 'aceptada', 'rechazada', 'expirada') DEFAULT 'pendiente',
    propuesta_por ENUM('medico', 'paciente') NOT NULL,
    mensaje TEXT,
    respondida_en DATETIME,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cita_id) REFERENCES citas(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices
CREATE INDEX idx_propuestas_cita ON propuestas_fecha(cita_id);
CREATE INDEX idx_propuestas_estado ON propuestas_fecha(estado);
```

### 2.5 Índices para Disponibilidad

**Archivo:** `db/migrations/v27_indices_disponibilidad.sql`

**Descripción:** Optimizar consultas de disponibilidad de médicos.

**Script:**
```sql
-- Migration v27: Índices de Disponibilidad
-- Fecha: 2026-05-12
-- Descripción: Índices para optimizar búsquedas

-- Índice para filtrar doctores por especialidad
CREATE INDEX idx_doctores_especialidad ON doctores(especialidad);

-- Índice para disponibilidad (días y horarios)
CREATE INDEX idx_doctores_activo ON doctores(activo);

-- Índice para buscar citas por médico y fecha
CREATE INDEX idx_citas_medico_fecha ON citas(doctor_id, fecha_hora, estado);

-- Índice para recordatorios
CREATE INDEX idx_citas_recordatorio ON citas(fecha_hora, estado)
WHERE estado IN ('confirmada', 'pendiente_aprobacion');

-- Tabla de slots disponibles (cache)
CREATE TABLE IF NOT EXISTS slots_disponibles_cache (
    id INT AUTO_INCREMENT PRIMARY KEY,
    doctor_id INT NOT NULL,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    disponible BOOLEAN DEFAULT TRUE,
    actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (doctor_id) REFERENCES doctores(id) ON DELETE CASCADE,
    UNIQUE KEY uk_doctor_fecha_hora (doctor_id, fecha, hora)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_slots_fecha ON slots_disponibles_cache(fecha, disponible);
CREATE INDEX idx_slots_doctor ON slots_disponibles_cache(doctor_id, disponible);
```

---

## 🔴 FASE 3: Queries SQL para Backend

### Descripción
Queries específicas para el nuevo flujo.

### 3.1 Disponibilidad Médico

```sql
-- Obtener disponibilidad de un médico para un mes
SELECT 
    d.id,
    d.nombre_completo,
    d.dias_disponibles,
    d.horarios
FROM doctores d
WHERE d.id = ? 
AND d.activo = 1;
```

### 3.2 Citas Pendientes por Médico

```sql
-- Citas pendientes de aprobación para un médico
SELECT 
    c.id,
    c.fecha_hora,
    c.motivo_consulta,
    c.estado,
    c.created_at,
    p.nombre_completo AS paciente_nombre,
    p.email AS paciente_email,
    p.telefono AS paciente_telefono
FROM citas c
JOIN pacientes p ON c.paciente_id = p.id
WHERE c.doctor_id = ?
AND c.estado = 'pendiente_aprobacion'
ORDER BY c.created_at ASC;
```

### 3.3 Timeout - Auto-Aprobar

```sql
-- Citas que deben auto-aprobarse (5h timeout)
UPDATE citas
SET 
    estado = 'confirmada',
    timeout_5h_at = NOW()
WHERE estado = 'pendiente_aprobacion'
AND created_at < DATE_SUB(NOW(), INTERVAL 5 HOUR);
```

### 3.4 Calcular Reembolso

```sql
-- Función para calcular reembolso según reglas
DELIMITER //
CREATE FUNCTION fn_calcular_reembolso(
    p_monto DECIMAL(10,2),
    p_causa VARCHAR(50),
    p_fecha_cita DATETIME,
    p_fecha_cancelacion DATETIME
)
RETURNS DECIMAL(10,2)
BEGIN
    DECLARE v_horas_antes INT;
    DECLARE v_penalizacion INT DEFAULT 0;
    
    SET v_horas_antes = TIMESTAMPDIFF(HOUR, p_fecha_cancelacion, p_fecha_cita);
    
    -- Sin penalización
    IF p_causa IN ('medico_rechaza', 'medico_cancela', 'timeout') THEN
        RETURN p_monto; -- 100%
    END IF;
    
    -- Paciente cancela
    IF p_causa = 'paciente_cancela' THEN
        IF v_horas_antes < 24 THEN
            SET v_penalizacion = 15;
        END IF;
        RETURN p_monto * (100 - v_penalizacion) / 100;
    END IF;
    
    RETURN p_monto;
END //
DELIMITER ;
```

---

## 🟡 FASE 4: Procedure de Timeout

**Archivo:** `db/migrations/v28_procedure_timeout.sql`

**Script:**
```sql
-- Procedure: Auto-aprobar citas por timeout
DELIMITER //
CREATE PROCEDURE sp_auto_aprobar_citas_timeout()
BEGIN
    -- Encontrar citas pendientes de más de 5 horas
    SELECT 
        c.id,
        c.paciente_id,
        c.doctor_id,
        d.email AS doctor_email,
        p.email AS paciente_email,
        p.telefono AS paciente_telefono
    FROM citas c
    JOIN doctores d ON c.doctor_id = d.id
    JOIN pacientes p ON c.paciente_id = p.id
    WHERE c.estado = 'pendiente_aprobacion'
    AND c.created_at < DATE_SUB(NOW(), INTERVAL 5 HOUR)
    AND c.timeout_5h_at IS NULL;
    
    -- Actualizar estado
    UPDATE citas
    SET 
        estado = 'confirmada',
        timeout_5h_at = NOW()
    WHERE estado = 'pendiente_aprobacion'
    AND created_at < DATE_SUB(NOW(), INTERVAL 5 HOUR)
    AND timeout_5h_at IS NULL;
END //
DELIMITER ;

-- Event scheduler para ejecutar cada 15 minutos
SET GLOBAL event_scheduler = ON;

CREATE EVENT IF NOT EXISTS ev_timeout_citas
ON SCHEDULE EVERY 15 MINUTE
DO CALL sp_auto_aprobar_citas_timeout();
```

---

## 📋 RESUMEN MIGRACIONES

| # | Archivo | Descripción |
|---|---------|-------------|
| v23 | `estados_cita.sql` | Estados extendidos cita |
| v24 | `reembolsos.sql` | Tabla reembolsos |
| v25 | `configuracion.sql` | Configuración sistema |
| v26 | `propuestas_fecha.sql` | Propuestas fecha alternativa |
| v27 | `indices_disponibilidad.sql` | Índices y cache slots |
| v28 | `procedure_timeout.sql` | Auto-aprobación 5h |

---

## 📝 NOTAS IMPORTANTES

### Orden de Ejecución
Ejecutar en orden numérico: v23 → v24 → ... → v28

### Backup
**IMPORTANTE**: Hacer backup de la BD antes de ejecutar migraciones.

### Verificación
Después de cada migración:
1. Verificar que tablas/índices existen
2. Verificar que FK funcionan
3. Probar queries con los nuevos campos

### Pruebas de Queries
```sql
-- Test: Citas pendientes por médico
CALL sp_citas_pendientes_medico(1);

-- Test: Calcular reembolso
SELECT fn_calcular_reembolso(50.00, 'paciente_cancela', '2026-05-20 10:00:00', NOW());

-- Test: Timeout check
CALL sp_auto_aprobar_citas_timeout();
```

---

## 🚀 CÓMO USAR

Cuando @JSMaster necesite cambios en BD:
1. Crear archivo de migración nuevo
2. Documentar en este archivo
3. Ejecutar y verificar
4. Notificar a @JSMaster cuando esté listo

---

*Última actualización: 2026-05-12*