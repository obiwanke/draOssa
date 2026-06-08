-- Migration v18: Auditoría de Historia Clínica
-- Requisito: Art. 13 Ley 26.529 - Integridad e inalterabilidad

CREATE TABLE IF NOT EXISTS historias_clinicas_auditoria (
    id INT AUTO_INCREMENT PRIMARY KEY,
    historia_id INT NOT NULL,
    historia_cita_id INT,
    historia_paciente_id INT NOT NULL,
    historia_doctor_id INT NOT NULL,
    campo_modificado VARCHAR(100) NOT NULL,
    valor_anterior TEXT,
    valor_nuevo TEXT,
    tipo_cambio ENUM('creacion', 'modificacion', 'eliminacion') NOT NULL DEFAULT 'modificacion',
    modificado_por INT NOT NULL COMMENT 'Doctor/admin que hizo el cambio',
    modificado_por_tipo ENUM('medico', 'admin') NOT NULL,
    ip_address VARCHAR(45),
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (historia_paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_hc_auditoria_historia ON historias_clinicas_auditoria(historia_id);
CREATE INDEX idx_hc_auditoria_paciente ON historias_clinicas_auditoria(historia_paciente_id);
CREATE INDEX idx_hc_auditoria_fecha ON historias_clinicas_auditoria(creado_en);