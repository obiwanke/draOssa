-- Migration: Propuestas de Fecha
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

CREATE INDEX idx_propuestas_cita ON propuestas_fecha(cita_id);
CREATE INDEX idx_propuestas_estado ON propuestas_fecha(estado);