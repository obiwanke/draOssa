-- Migración: Agregar segunda especialidad a la tabla de doctores
ALTER TABLE doctores 
ADD COLUMN especialidad_secundaria VARCHAR(100) DEFAULT NULL AFTER especialidad;

-- Actualizar a la Dra. Claudia Ossa con un ejemplo si se desea
-- UPDATE doctores SET especialidad_secundaria = 'Medicina Interna' WHERE id = 1;
