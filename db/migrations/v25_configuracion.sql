-- Migration: Configuración del Sistema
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

INSERT INTO configuracion_sistema (clave, valor, descripcion, tipo) VALUES
('timeout_aprobacion_horas', '5', 'Horas para auto-aprobar citas pendientes', 'entero'),
('penalizacion_cancelacion_porcentaje', '15', 'Porcentaje penalización cancelación tardía', 'entero'),
('tiempo_minimo_cancelacion_horas', '24', 'Horas antes de cita para evitar penalización', 'entero'),
('slot_duracion_minutos', '30', 'Duración por defecto de cada slot', 'entero'),
('recordatorio_horas_antes', '24', 'Horas antes de cita para enviar recordatorio', 'entero'),
('moneda_default', 'USD', 'Moneda por defecto del sistema', 'texto');