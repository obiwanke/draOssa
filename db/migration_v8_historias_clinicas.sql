-- Migration v8: Tabla historias_clinicas
-- Motor: MySQL

CREATE TABLE IF NOT EXISTS historias_clinicas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cita_id INT NOT NULL,
    paciente_id INT NOT NULL,
    doctor_id INT NOT NULL,
    razon_consulta TEXT,
    tiempo_evolucion VARCHAR(255),
    sintomas_principales TEXT,
    antecedentes_patologicos TEXT,
    antecedentes_no_patologicos TEXT,
    antecedentes_familiares TEXT,
    medicamentos_actuales TEXT,
    dosis VARCHAR(100),
    frecuencia VARCHAR(100),
    automedicacion TEXT,
    pa_sistolica VARCHAR(10),
    pa_diastolica VARCHAR(10),
    frecuencia_cardiaca VARCHAR(10),
    temperatura VARCHAR(10),
    saturacion_o2 VARCHAR(10),
    hallazgos_relevantes TEXT,
    diagnostico_presuntivo TEXT,
    diagnostico_diferencial TEXT,
    estudios_solicitados TEXT,
    tratamiento_indicado TEXT,
    medicacion_recetada TEXT,
    recomendaciones TEXT,
    seguimiento TEXT,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cita_id) REFERENCES citas(id) ON DELETE CASCADE,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctores(id) ON DELETE RESTRICT
);

CREATE INDEX idx_historias_paciente ON historias_clinicas(paciente_id);
CREATE INDEX idx_historias_doctor ON historias_clinicas(doctor_id);
CREATE INDEX idx_historias_cita ON historias_clinicas(cita_id);
