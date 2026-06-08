-- Migration v17: Tabla de Auditoría de Accesos
-- Requisito: Art. 13 Ley 26.529 - Historia clínica informatizada

CREATE TABLE IF NOT EXISTS logs_acceso_datos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paciente_id INT NOT NULL,
    usuario_id INT NOT NULL COMMENT 'ID del médico/admin que accede',
    usuario_tipo ENUM('medico', 'admin', 'paciente', 'sistema') NOT NULL,
    tipo_operacion ENUM('ver', 'crear', 'editar', 'eliminar', 'exportar', 'imprimir') NOT NULL,
    recurso_tipo ENUM('paciente', 'historia_clinica', 'imagen', 'cita') NOT NULL,
    recurso_id INT COMMENT 'ID del recurso específico accedido',
    detalle TEXT COMMENT 'Campos específicos accedidos',
    ip_address VARCHAR(45),
    user_agent TEXT,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_auditoria_paciente ON logs_acceso_datos(paciente_id);
CREATE INDEX idx_auditoria_usuario ON logs_acceso_datos(usuario_id, usuario_tipo);
CREATE INDEX idx_auditoria_fecha ON logs_acceso_datos(creado_en);
CREATE INDEX idx_auditoria_operacion ON logs_acceso_datos(tipo_operacion);