-- Migración v6: Autenticación de pacientes e imágenes
-- Agrega password_hash a pacientes, imagen a citas, y tabla de imágenes de historial

-- 1. Agregar password_hash a pacientes para autenticación
ALTER TABLE pacientes 
ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255) AFTER email;

-- 2. Agregar campo de imagen a citas para que el paciente envíe información visual al médico
ALTER TABLE citas 
ADD COLUMN IF NOT EXISTS imagen_data TEXT AFTER motivo_consulta;

-- 3. Tabla para almacenar imágenes del historial del paciente
CREATE TABLE IF NOT EXISTS paciente_imagenes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paciente_id INT NOT NULL,
    cita_id INT,
    tipo ENUM('historial', 'cita', 'otro') DEFAULT 'historial',
    descripcion VARCHAR(255),
    imagen_data TEXT NOT NULL,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
    FOREIGN KEY (cita_id) REFERENCES citas(id) ON DELETE SET NULL
);

-- Índice para buscar imágenes por paciente
CREATE INDEX IF NOT EXISTS idx_paciente_imagenes_paciente ON paciente_imagenes(paciente_id);
