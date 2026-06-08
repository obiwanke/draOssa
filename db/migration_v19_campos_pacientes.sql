-- Migration v19: Campos de cumplimiento para pacientes
-- Requisito: Art. 14 Ley 26.529 - Derechos ARCO

ALTER TABLE pacientes ADD COLUMN IF NOT EXISTS (
    activo BOOLEAN DEFAULT TRUE COMMENT 'False = solicitud de eliminación pending',
    fecha_solicitud_eliminacion DATETIME COMMENT 'Cuando el paciente pidió eliminar sus datos',
    motivo_eliminacion TEXT COMMENT 'Razón de eliminación solicitada',
    fecha_baja DATETIME COMMENT 'Cuando se eliminaron efectivamente los datos',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Última modificación'
);

CREATE INDEX idx_pacientes_activo ON pacientes(activo);