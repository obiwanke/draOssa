-- Migración: Tabla de Especialidades Médicas
-- Creado por: SQLArchitect
-- Fecha: 2026-04-24

CREATE TABLE IF NOT EXISTS especialidades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    nombre_en VARCHAR(100),
    descripcion TEXT,
    icono VARCHAR(50),
    activo TINYINT(1) DEFAULT 1,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Poblar con especialidades comunes validadas por MedAdvisor
INSERT IGNORE INTO especialidades (nombre, nombre_en, icono) VALUES 
('Medicina Familiar', 'Family Medicine', 'family_restroom'),
('Medicina General', 'General Medicine', 'medical_services'),
('Pediatría', 'Pediatrics', 'child_care'),
('Ginecología y Obstetricia', 'Obstetrics & Gynecology', 'pregnant_woman'),
('Cardiología', 'Cardiology', 'favorite'),
('Dermatología', 'Dermatology', 'face'),
('Psiquiatría', 'Psychiatry', 'psychology'),
('Psicología', 'Psychology', 'self_improvement'),
('Ortopedia y Traumatología', 'Orthopedics', 'healing'),
('Otorrinolaringología', 'Otolaryngology', 'hearing'),
('Oftalmología', 'Ophthalmology', 'visibility'),
('Urología', 'Urology', 'male'),
('Gastroenterología', 'Gastroenterology', 'restaurant'),
('Endocrinología', 'Endocrinology', 'opacity'),
('Neurología', 'Neurology', 'neurology'),
('Nutrición y Dietética', 'Nutrition', 'apple'),
('Fisiatría y Rehabilitación', 'Physical Medicine', 'accessibility'),
('Medicina Interna', 'Internal Medicine', 'vitals'),
('Neumología', 'Pulmonology', 'air'),
('Reumatología', 'Rheumatology', 'joints'),
('Infectología', 'Infectious Disease', 'coronavirus'),
('Hematología', 'Hematology', 'bloodtype'),
('Oncología', 'Oncology', 'biotech'),
('Nefrología', 'Nephrology', 'water_drop'),
('Geriatría', 'Geriatrics', 'elderly'),
('Ecografía', 'Radiology/Ultrasound', 'settings_input_antenna'),
('Radiología', 'Radiology', 'settings_brightness');

-- Asegurar que la tabla doctores pueda almacenar el país correctamente
-- (Ya existen ciudad y pais como VARCHAR en la tabla doctores según el DESCRIBE)
