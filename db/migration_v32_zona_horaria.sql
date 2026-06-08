-- Migration v32: Agregar soporte de zona horaria
-- 
-- Permite que pacientes y médicos en diferentes husos horarios
-- (ej. paciente en Argentina UTC-3, médico en México UTC-6) 
-- puedan ver las citas en su hora local.

ALTER TABLE citas 
  ADD COLUMN zona_horaria_paciente VARCHAR(50) DEFAULT 'America/Argentina/Buenos_Aires' AFTER fecha_original,
  ADD COLUMN zona_horaria_doctor VARCHAR(50) DEFAULT NULL AFTER zona_horaria_paciente;

ALTER TABLE doctores 
  ADD COLUMN zona_horaria VARCHAR(50) DEFAULT 'America/Bogota' AFTER horarios;

-- Actualizar doctores existentes según su país
UPDATE doctores SET zona_horaria = 'America/Argentina/Buenos_Aires' WHERE pais = 'Argentina';
UPDATE doctores SET zona_horaria = 'America/Mexico_City' WHERE pais = 'México' OR pais = 'Mexico';
UPDATE doctores SET zona_horaria = 'America/Bogota' WHERE pais = 'Colombia' OR pais = 'Colombia' OR zona_horaria IS NULL;
