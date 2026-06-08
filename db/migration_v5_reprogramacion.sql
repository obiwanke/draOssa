-- Migration v5: Agregar campos para gestión de reprogramación de citas
-- Fecha: 2026-03-27

ALTER TABLE citas 
ADD COLUMN estado_reprogramacion ENUM('ninguna', 'solicitada', 'aceptada') DEFAULT 'ninguna' AFTER estado,
ADD COLUMN notas_reprogramacion TEXT AFTER estado_reprogramacion,
ADD COLUMN fecha_original DATETIME AFTER notas_reprogramacion;

CREATE INDEX IF NOT EXISTS idx_citas_estado_reprogramacion ON citas(estado_reprogramacion);
