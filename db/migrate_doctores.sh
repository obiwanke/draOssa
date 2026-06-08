#!/bin/bash
# Migration script to add missing columns to doctores table

mysql -u admin -pLadilla12 dra_ossa_db <<'SQLEOF'
ALTER TABLE doctores ADD COLUMN IF NOT EXISTS anios_experiencia INT DEFAULT 0;
ALTER TABLE doctores ADD COLUMN IF NOT EXISTS acerca_de TEXT;
ALTER TABLE doctores ADD COLUMN IF NOT EXISTS ciudad VARCHAR(100) DEFAULT 'Bogotá';
ALTER TABLE doctores ADD COLUMN IF NOT EXISTS pais VARCHAR(100) DEFAULT 'Colombia';
ALTER TABLE doctores ADD COLUMN IF NOT EXISTS idiomas JSON;
ALTER TABLE doctores ADD COLUMN IF NOT EXISTS dias_disponibles JSON;
ALTER TABLE doctores ADD COLUMN IF NOT EXISTS horarios JSON;
ALTER TABLE doctores ADD COLUMN IF NOT EXISTS imagen_url LONGTEXT;

-- Update Dra. Claudia Ossa with correct data
UPDATE doctores 
SET anios_experiencia = 10,
    acerca_de = 'Especialista en medicina familiar con enfoque integral y preventivo.',
    ciudad = 'Buenos Aires',
    pais = 'Argentina',
    idiomas = '["Español"]',
    dias_disponibles = '[1,2,3,4]',
    horarios = '["09:00","10:30","12:00","15:00","16:30"]'
WHERE nombre_completo LIKE '%Claudia Ossa%';

SELECT 'Migration completed successfully!' AS status;
SELECT id, nombre_completo, anios_experiencia, ciudad, pais FROM doctores;
SQLEOF
