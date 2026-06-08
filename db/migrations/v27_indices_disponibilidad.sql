-- Migration: Índices de Disponibilidad y Extensión Estados Cita
-- Fecha: 2026-05-12
-- Descripción: Índices para optimizar búsquedas y extender estados de cita

-- 1. Modificar tabla citas para nuevos estados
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

-- 2. Agregar campos para timeout
ALTER TABLE citas
ADD COLUMN timeout_5h_at DATETIME NULL 
COMMENT 'Marca cuando se auto-aprobó por timeout de 5h';

ALTER TABLE citas
ADD COLUMN porcentaje_penalizacion INT DEFAULT 0
COMMENT '0 = sin penalización, 15 = 15% penalización';

-- 3. Índices para optimizar consultas
CREATE INDEX idx_citas_pendiente_aprobacion ON citas(estado, created_at);
CREATE INDEX idx_citas_doctor_fecha ON citas(doctor_id, fecha_hora, estado);
CREATE INDEX idx_doctores_especialidad ON doctores(especialidad);

-- 4. Índices para recordatorios
CREATE INDEX idx_citas_recordatorio ON citas(fecha_hora, estado)
WHERE estado IN ('confirmada', 'pendiente_aprobacion');

-- 5. Índices para reembolso tracking
CREATE INDEX idx_citas_estado ON citas(estado);
CREATE INDEX idx_citas_created ON citas(created_at);

-- 6. Tabla de cache de slots disponibles (opcional para optimizar)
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