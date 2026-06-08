-- Migration: Crear tabla noticias_salud
-- Date: 2026-04-15

CREATE TABLE IF NOT EXISTS noticias_salud (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    resumen TEXT,
    contenido TEXT NOT NULL,
    imagen_url VARCHAR(500),
    fecha_publicacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_noticias_fecha (fecha_publicacion DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
