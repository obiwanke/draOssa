-- Migration v20: Índices para control de acceso multi-médico
-- Requisito: Médico solo ve pacientes que atendió

CREATE INDEX IF NOT EXISTS idx_citas_medico ON citas(doctor_id, fecha_hora);
CREATE INDEX IF NOT EXISTS idx_historias_medico ON historias_clinicas(doctor_id, creado_en);
CREATE INDEX IF NOT EXISTS idx_imagenes_medico ON paciente_imagenes(cita_id);
CREATE INDEX IF NOT EXISTS idx_paciente_doctor ON citas(paciente_id, doctor_id);