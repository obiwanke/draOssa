-- Migration v9: Sistema de recordatorios automáticos
-- Autor: @SQL-Architect
-- Fecha: 2026-04-01
-- Descripción: Tablas para gestión de recordatorios por email y WhatsApp con tokens de confirmación

-- ============================================
-- TABLA: tokens_confirmacion
-- Almacena tokens UUID para confirmación de citas
-- ============================================
CREATE TABLE IF NOT EXISTS tokens_confirmacion (
    id INT PRIMARY KEY AUTO_INCREMENT,
    cita_id INT NOT NULL,
    token VARCHAR(64) NOT NULL UNIQUE,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    usado BOOLEAN DEFAULT FALSE,
    
    -- Foreign Key
    CONSTRAINT fk_tokens_cita FOREIGN KEY (cita_id) 
        REFERENCES citas(id) 
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    
    -- Índice para búsqueda por token
    INDEX idx_tokens_token (token),
    -- Índice para limpieza de tokens expirados
    INDEX idx_tokens_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: config_notificaciones
-- Configuración por médico para recordatorios
-- ============================================
CREATE TABLE IF NOT EXISTS config_notificaciones (
    id INT PRIMARY KEY AUTO_INCREMENT,
    doctor_id INT NOT NULL UNIQUE,
    email_habilitado BOOLEAN DEFAULT TRUE,
    whatsapp_habilitado BOOLEAN DEFAULT TRUE,
    horas_antes INT DEFAULT 24,
    email_destino VARCHAR(100) NOT NULL,
    actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Key
    CONSTRAINT fk_config_doctor FOREIGN KEY (doctor_id) 
        REFERENCES doctores(id) 
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLA: recordatorios_enviados
-- Historial de recordatorios enviados por cita
-- ============================================
CREATE TABLE IF NOT EXISTS recordatorios_enviados (
    id INT PRIMARY KEY AUTO_INCREMENT,
    cita_id INT NOT NULL,
    tipo ENUM('email', 'whatsapp') NOT NULL,
    token_id INT NULL,
    enviado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    confirmado BOOLEAN DEFAULT FALSE,
    confirmado_en DATETIME NULL,
    
    -- Foreign Keys
    CONSTRAINT fk_recordatorio_cita FOREIGN KEY (cita_id) 
        REFERENCES citas(id) 
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_recordatorio_token FOREIGN KEY (token_id) 
        REFERENCES tokens_confirmacion(id) 
        ON DELETE SET NULL
        ON UPDATE CASCADE,
    
    -- Índice compuesto para evitar duplicados
    UNIQUE INDEX idx_recordatorio_cita_tipo (cita_id, tipo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- MODIFICACIÓN: tabla pacientes
-- Agregar campos de contacto y preferencias
-- ============================================
ALTER TABLE pacientes
    ADD COLUMN whatsapp VARCHAR(20) NULL AFTER telefono,
    ADD COLUMN preferencias_notif ENUM('email', 'whatsapp', 'ambos') DEFAULT 'ambos' AFTER whatsapp;

-- ============================================
-- ÍNDICE: citas para cron job de recordatorios
-- Optimiza búsqueda de citas próximas a notificar
-- ============================================
CREATE INDEX idx_citas_recordatorio ON citas(fecha_hora, estado);

-- ============================================
-- DATOS INICIALES: Configuración default
-- ============================================
-- Se insertará automáticamente al crear doctores (trigger o aplicación)
