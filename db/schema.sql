-- Schema inicial para la Clínica de la Dra. Ossa
-- Motor: MySQL

CREATE TABLE IF NOT EXISTS administradores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pacientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(150) NOT NULL,
    documento_identidad VARCHAR(50) UNIQUE,
    email VARCHAR(100) UNIQUE,
    telefono VARCHAR(20),
    fecha_nacimiento DATE,
    historial_medico TEXT,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS doctores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(150) NOT NULL,
    especialidad VARCHAR(100) NOT NULL,
    especialidad_secundaria VARCHAR(100) DEFAULT NULL,
    email VARCHAR(100) UNIQUE,
    telefono VARCHAR(20),
    activo TINYINT(1) DEFAULT 1,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS citas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paciente_id INT NOT NULL,
    doctor_id INT NOT NULL,
    fecha_hora DATETIME NOT NULL,
    motivo_consulta TEXT,
    estado ENUM('pendiente', 'confirmada', 'cancelada', 'completada') DEFAULT 'pendiente',
    notas_doctor TEXT,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctores(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS logs_notificaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cita_id INT,
    tipo ENUM('email', 'sms', 'whatsapp'),
    estado ENUM('enviado', 'error', 'pendiente') DEFAULT 'enviado',
    destinatario VARCHAR(100) NOT NULL,
    mensaje TEXT NOT NULL,
    fecha_envio DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cita_id) REFERENCES citas(id) ON DELETE SET NULL
);

-- Índices para optimizar consultas comunes
CREATE INDEX idx_citas_fecha ON citas(fecha_hora);
CREATE INDEX idx_citas_estado ON citas(estado);
CREATE INDEX idx_citas_paciente ON citas(paciente_id);
CREATE INDEX idx_citas_doctor ON citas(doctor_id);

-- SEED DATA: Datos de prueba iniciales
INSERT IGNORE INTO administradores (id, username, password_hash, email) 
VALUES (1, 'admin', '$2b$10$X7...', 'admin@draossa.com');

INSERT IGNORE INTO doctores (id, nombre_completo, especialidad, especialidad_secundaria, email, telefono, activo)
VALUES 
    (1, 'Dra. Claudia Ossa', 'Medicina Familiar', 'Ecografista', 'claudia.ossa@mediconecta.com', '+1234567890', 1),
    (2, 'Dr. Carlos Pérez', 'Ortodoncia', NULL, 'carlos.perez@draossa.com', '+1987654321', 0);

INSERT IGNORE INTO pacientes (id, nombre_completo, documento_identidad, email, telefono, fecha_nacimiento, historial_medico)
VALUES 
    (1, 'Juan Pérez', '12345678', 'juan.perez@email.com', '555-0101', '1990-05-15', 'Sin alergias conocidas.'),
    (2, 'María López', '87654321', 'maria.lopez@email.com', '555-0202', '1985-10-20', 'Alérgica a la penicilina.');

INSERT IGNORE INTO citas (id, paciente_id, doctor_id, fecha_hora, motivo_consulta, estado)
VALUES 
    (1, 1, 1, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 1 DAY), 'Evaluación médica', 'confirmada'),
    (2, 2, 2, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 2 DAY), 'Evaluación de brackets', 'pendiente');

INSERT IGNORE INTO logs_notificaciones (id, cita_id, tipo, estado, destinatario, mensaje)
VALUES 
    (1, 1, 'email', 'enviado', 'juan.perez@email.com', 'Su cita ha sido confirmada.');
