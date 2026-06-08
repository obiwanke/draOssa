-- ============================================
-- Migration v12: Agregar timestamp de carga de imagen a citas
-- ============================================
-- Permite registrar cuándo se subió la imagen de una cita
-- para referencia futura

ALTER TABLE citas 
ADD COLUMN imagen_fecha_subida DATETIME DEFAULT NULL AFTER imagen_data;

-- Índice para búsquedas por fecha de imagen
CREATE INDEX idx_citas_imagen_fecha ON citas(imagen_fecha_subida);