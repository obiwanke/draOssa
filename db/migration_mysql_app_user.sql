-- Migration: Recomendación de seguridad - Usuario MySQL con permisos mínimos
-- ESTE SCRIPT ES OPCIONAL - Para hosting compartido, ignora este archivo
-- ============================================================================
--
-- En hosting compartido (como Hostinger), típicamente no tienes permisos para
-- crear usuarios de MySQL. En ese caso, usa las credenciales proporcionadas
-- por el hosting.
--
-- Para servidores propios o VPS, ejecutar lo siguiente:
--
-- 1. Crear usuario específico para la aplicación:
--    CREATE USER IF NOT EXISTS 'draOssa_app'@'localhost' IDENTIFIED BY 'TU_PASSWORD_FUERTE';
--
-- 2. Otorgar permisos mínimos:
--    GRANT SELECT, INSERT, UPDATE, DELETE ON dra_ossa_db.* TO 'draOssa_app'@'localhost';
--
-- 3. Aplicar cambios:
--    FLUSH PRIVILEGES;
--
-- ============================================================================

-- Verificar si el usuario actual tiene permisos
-- (Este comando no hace cambios, solo muestra información)
SELECT 'Esta es una migración informativa. Para hosting compartido, usa las credenciales del hosting.' AS nota;

