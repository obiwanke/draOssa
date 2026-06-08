-- Migración v3: Tipos de Cita
-- Agrega soporte para diferentes modalidades de atención
-- Fecha: 2026-03-26

-- ============================================================================
-- 1. Agregar columna tipo_cita a la tabla citas
-- ============================================================================
-- Tipos disponibles:
--   - online:     Consulta por videollamada
--   - domicilio:  Visita a domicilio del paciente
--   - ecografia:  Estudio de ecografía
--   - consultorio: Consulta presencial en consultorio

ALTER TABLE citas
ADD COLUMN IF NOT EXISTS tipo_cita ENUM('online', 'domicilio', 'ecografia', 'consultorio') DEFAULT 'consultorio' AFTER estado;

-- ============================================================================
-- 2. Agregar columna direccion a la tabla citas
-- ============================================================================
-- Almacena la dirección cuando tipo_cita es 'domicilio' o NULL para otros tipos

ALTER TABLE citas
ADD COLUMN IF NOT EXISTS direccion TEXT NULL AFTER tipo_cita;

-- ============================================================================
-- 3. Crear tabla de referencia para tipos de consulta
-- ============================================================================

CREATE TABLE IF NOT EXISTS tipos_consulta (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    duracion_minutos INT DEFAULT 30,
    precio DECIMAL(10, 2),
    requiere_preparacion TINYINT(1) DEFAULT 0,
    activo TINYINT(1) DEFAULT 1,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Índices para la tabla tipos_consulta
CREATE INDEX IF NOT EXISTS idx_tipos_consulta_codigo ON tipos_consulta(codigo);
CREATE INDEX IF NOT EXISTS idx_tipos_consulta_activo ON tipos_consulta(activo);

-- ============================================================================
-- 4. Seed data: Tipos de consulta iniciales
-- ============================================================================

INSERT IGNORE INTO tipos_consulta (codigo, nombre, descripcion, duracion_minutos, precio, requiere_preparacion)
VALUES 
    ('CONSULTA_ONLINE', 'Consulta Online', 'Consulta médica por videollamada', 30, 50000.00, 0),
    ('CONSULTA_DOMICILIO', 'Visita a Domicilio', 'Visita médica en el domicilio del paciente', 45, 80000.00, 0),
    ('ECOGRAFIA_2D', 'Ecografía 2D', 'Estudio de ecografía bidimensional', 30, 60000.00, 1),
    ('ECOGRAFIA_4D', 'Ecografía 4D', 'Estudio de ecografía con imagen tridimensional en tiempo real', 45, 120000.00, 1),
    ('CONSULTA_PRESENCIAL', 'Consulta en Consultorio', 'Consulta médica presencial en el consultorio', 30, 45000.00, 0);

-- ============================================================================
-- 5. Índices adicionales para optimizar consultas por nuevo campo
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_citas_tipo ON citas(tipo_cita);
CREATE INDEX IF NOT EXISTS idx_citas_tipo_estado ON citas(tipo_cita, estado);
