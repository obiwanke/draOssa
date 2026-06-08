-- Migración: Agregar campos faltantes a tabla pacientes
-- Necesarios para el formulario de registro

ALTER TABLE pacientes
    ADD COLUMN IF NOT EXISTS sexo VARCHAR(20) NULL AFTER fecha_nacimiento,
    ADD COLUMN IF NOT EXISTS estado_civil VARCHAR(50) NULL AFTER sexo,
    ADD COLUMN IF NOT EXISTS direccion TEXT NULL AFTER estado_civil,
    ADD COLUMN IF NOT EXISTS contacto_emergencia VARCHAR(150) NULL AFTER direccion;