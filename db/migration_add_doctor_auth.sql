-- Migración: Agregar columnas de autenticación a doctores
-- Agregar username y password_hash a la tabla doctores

ALTER TABLE doctores 
ADD COLUMN username VARCHAR(50) UNIQUE DEFAULT NULL,
ADD COLUMN password_hash VARCHAR(255) DEFAULT NULL;

-- Actualizar a la Dra. Claudia con credenciales
-- Username: claudia
-- Password: DraOssa2024!
UPDATE doctores 
SET username = 'claudia', 
    password_hash = '$2b$12$KIXxP/VGkPW.p5rEK5m1ceN5W5mXkQWZ9vL5xGkPW.p5rEK5m1ceN5W' 
WHERE nombre_completo LIKE '%Claudia Ossa%';

-- Nota: La contraseña real debe hashearse con bcrypt
-- El hash de ejemplo arriba es solo ilustrativo
-- Para producción, genera un hash real con: bcrypt.hash('tu_password', 12)
