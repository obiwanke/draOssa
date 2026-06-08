-- Migration v22: Solicitudes de eliminación (Soft Delete)
-- Requisito: Derecho de supresión (Art. 25.326)

CREATE TABLE IF NOT EXISTS solicitudes_eliminacion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paciente_id INT NOT NULL,
    motivo TEXT,
    ip_address VARCHAR(45),
    estado ENUM('pendiente', 'en_proceso', 'completada', 'rechazada') DEFAULT 'pendiente',
    procesado_por INT COMMENT 'Admin que procesó',
    fecha_proceso DATETIME,
    observaciones TEXT,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_solicitudes_estado ON solicitudes_eliminacion(estado, creado_en);
CREATE INDEX idx_solicitudes_paciente ON solicitudes_eliminacion(paciente_id);