-- Migration: Eliminar columna antecedentes_no_patologicos
-- Date: 2026-04-15

ALTER TABLE historias_clinicas DROP COLUMN antecedentes_no_patologicos;
