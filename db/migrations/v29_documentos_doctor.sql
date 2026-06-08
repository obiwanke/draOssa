-- Migración: Agregar campos de documentos a la tabla doctores
-- Creado por: SQLArchitect
-- Fecha: 2026-05-25

ALTER TABLE doctores 
ADD COLUMN IF NOT EXISTS matricula_nacional_front VARCHAR(255) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS matricula_nacional_back VARCHAR(255) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS matricula_provincial_front VARCHAR(255) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS matricula_provincial_back VARCHAR(255) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS documento_adicional_1 VARCHAR(255) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS documento_adicional_2 VARCHAR(255) DEFAULT NULL;
