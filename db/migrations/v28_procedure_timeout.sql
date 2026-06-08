-- Migration: Procedure de Timeout
-- Fecha: 2026-05-12
-- Descripción: Auto-aprobar citas por timeout de 5 horas

DELIMITER //

CREATE PROCEDURE IF NOT EXISTS sp_auto_aprobar_citas_timeout()
BEGIN
    -- Encontrar citas pendientes de más de 5 horas
    SELECT 
        c.id,
        c.paciente_id,
        c.doctor_id,
        d.email AS doctor_email,
        p.email AS paciente_email,
        p.telefono AS paciente_telefono
    FROM citas c
    JOIN doctores d ON c.doctor_id = d.id
    JOIN pacientes p ON c.paciente_id = p.id
    WHERE c.estado = 'pendiente_aprobacion'
    AND c.created_at < DATE_SUB(NOW(), INTERVAL 5 HOUR)
    AND c.timeout_5h_at IS NULL;
    
    -- Actualizar estado
    UPDATE citas
    SET 
        estado = 'confirmada',
        timeout_5h_at = NOW(),
        estado_reprogramacion = 'auto_aprobada'
    WHERE estado = 'pendiente_aprobacion'
    AND created_at < DATE_SUB(NOW(), INTERVAL 5 HOUR)
    AND timeout_5h_at IS NULL;
END //

DELIMITER ;

-- Nota: Para activar el event scheduler en MySQL:
-- SET GLOBAL event_scheduler = ON;

-- Event para ejecutar cada 15 minutos (opcional)
-- CREATE EVENT IF NOT EXISTS ev_timeout_citas
-- ON SCHEDULE EVERY 15 MINUTE
-- DO CALL sp_auto_aprobar_citas_timeout();