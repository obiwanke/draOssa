-- Migración v4: Servicios por Médico
-- Permite que cada médico configure tipos de consulta, precios y direcciones de consultorio
-- Fecha: 2026-03-27

-- ============================================================================
-- 1. Crear tabla de servicios por médico
-- ============================================================================

CREATE TABLE IF NOT EXISTS medico_servicios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    doctor_id INT NOT NULL,
    tipo_servicio ENUM('online', 'domicilio', 'ecografia', 'consultorio') NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    direccion_consultorio TEXT NULL,
    direccion_consultorio_2 TEXT NULL,
    activo TINYINT(1) DEFAULT 1,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_doctor_service (doctor_id, tipo_servicio),
    FOREIGN KEY (doctor_id) REFERENCES doctores(id) ON DELETE CASCADE
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_medico_servicios_doctor ON medico_servicios(doctor_id);
CREATE INDEX IF NOT EXISTS idx_medico_servicios_tipo ON medico_servicios(tipo_servicio);
CREATE INDEX IF NOT EXISTS idx_medico_servicios_activo ON medico_servicios(activo);

-- ============================================================================
-- 2. Seed data: Servicios para Dra. Claudia Ossa (ID 1)
-- ============================================================================

INSERT IGNORE INTO medico_servicios (doctor_id, tipo_servicio, precio, activo) VALUES
    (1, 'online', 50000.00, 1),
    (1, 'domicilio', 80000.00, 1),
    (1, 'consultorio', 45000.00, 1),
    (1, 'ecografia', 120000.00, 1);

-- Actualizar las direcciones de consultorio después (una vez creadas)
-- UPDATE medico_servicios SET direccion_consultorio = 'Av. Principal 123, Bogotá' WHERE doctor_id = 1 AND tipo_servicio = 'consultorio';
-- UPDATE medico_servicios SET direccion_consultorio_2 = 'Calle 45 #67-89, Bogotá' WHERE doctor_id = 1 AND tipo_servicio = 'consultorio';
