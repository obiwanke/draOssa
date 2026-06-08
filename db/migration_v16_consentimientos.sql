-- Migration v16: Tabla de Consentimientos
-- Requisito: Art. 5, 6 Ley 25.326 - Protección de Datos Personales
-- Fecha: 2026-04-16

CREATE TABLE IF NOT EXISTS consentimientos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paciente_id INT NULL COMMENT 'NULL para consentimiento general del sitio',
    tipo ENUM('sitio', 'registro', 'tratamiento', 'privacidad', 'terminos') NOT NULL DEFAULT 'sitio',
    version VARCHAR(20) NOT NULL COMMENT 'Versión del texto de consentimiento',
    texto TEXT NOT NULL COMMENT 'Texto completo mostrado al usuario',
    aceptado BOOLEAN NOT NULL DEFAULT FALSE,
    ip_address VARCHAR(45) NULL COMMENT 'IP del usuario',
    user_agent TEXT NULL COMMENT 'Navegador/dispositivo',
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_consentimientos_paciente ON consentimientos(paciente_id);
CREATE INDEX idx_consentimientos_tipo ON consentimientos(tipo, version);
CREATE INDEX idx_consentimientos_fecha ON consentimientos(creado_en);
