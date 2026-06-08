-- Migration v21: Políticas de retención de datos
-- Requisito: Documentar política de conservación

CREATE TABLE IF NOT EXISTS politicas_retencion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo_dato ENUM('historia_clinica', 'datos_paciente', 'log_acceso', 'consentimiento', 'log_sistema') NOT NULL UNIQUE,
    anos_retencion INT NOT NULL DEFAULT 10 COMMENT 'Años que se retiene',
    descripcion TEXT,
    activo BOOLEAN DEFAULT TRUE,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO politicas_retencion (tipo_dato, anos_retencion, descripcion) VALUES
('historia_clinica', 10, 'Estándar médico legal Argentina'),
('datos_paciente', 10, 'Datos personales del paciente'),
('log_acceso', 5, 'Logs de auditoría de acceso'),
('consentimiento', 10, 'Registros de consentimiento'),
('log_sistema', 5, 'Logs operativos del sistema');