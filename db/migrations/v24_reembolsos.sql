-- Migration: Tabla de Reembolsos
-- Fecha: 2026-05-12
-- Descripción: Tabla para tracking de devoluciones

CREATE TABLE IF NOT EXISTS reembolsos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cita_id INT NOT NULL,
    monto_original DECIMAL(10,2) NOT NULL,
    monto_reembolsado DECIMAL(10,2) NOT NULL,
    porcentaje_penalizacion INT DEFAULT 0,
    causa ENUM(
        'medico_rechaza',     
        'medico_cancela',     
        'paciente_cancela',   
        'timeout'        
    ) NOT NULL,
    estado ENUM('pendiente', 'procesando', 'completado', 'fallido') DEFAULT 'pendiente',
    gateway_referencia VARCHAR(255),
    fecha_proceso DATETIME,
    observaciones TEXT,
    creado_por INT,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cita_id) REFERENCES citas(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_reembolsos_cita ON reembolsos(cita_id);
CREATE INDEX idx_reembolsos_estado ON reembolsos(estado);
CREATE INDEX idx_reembolsos_fecha ON reembolsos(creado_en);