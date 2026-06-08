import { Request, Response } from 'express';
import pool from '../config/db';

export const createMedicalRecord = async (req: Request, res: Response) => {
  const { 
    pacienteId, doctorId,
    razonConsulta, tiempoEvolucion, sintomasPrincipales,
    antecedentesPatologicos, antecedentesFamiliares,
    medicamentosActuales, dosis, frecuencia, automedicacion,
    paSistolica, paDiastolica, frecuenciaCardiaca, temperatura, saturacionO2, hallazgosRelevantes,
    diagnosticoPresuntivo, diagnosticoDiferencial,
    estudiosSolicitados, tratamientoIndicado, medicacionRecetada, recomendaciones, seguimiento
  } = req.body;

  const citaId = req.body.citaId || req.body.citasId;
  const pacienteIdNum = parseInt(String(pacienteId), 10);
  const doctorIdNum = parseInt(String(doctorId), 10);

  try {
    const query = `
      INSERT INTO historias_clinicas (
        cita_id, paciente_id, doctor_id,
        razon_consulta, tiempo_evolucion, sintomas_principales,
        antecedentes_patologicos, antecedentes_familiares,
        medicamentos_actuales, dosis, frecuencia, automedicacion,
        pa_sistolica, pa_diastolica, frecuencia_cardiaca, temperatura, saturacion_o2, hallazgos_relevantes,
        diagnostico_presuntivo, diagnostico_diferencial,
        estudios_solicitados, tratamiento_indicado, medicacion_recetada, recomendaciones, seguimiento
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const values = [
      citaId, pacienteIdNum, doctorIdNum,
      razonConsulta || "", tiempoEvolucion || "", sintomasPrincipales || "",
      antecedentesPatologicos || "", antecedentesFamiliares || "",
      medicamentosActuales || "", dosis || "", frecuencia || "", automedicacion || "",
      paSistolica || null, paDiastolica || null, frecuenciaCardiaca || null, temperatura || null, saturacionO2 || null, hallazgosRelevantes || "",
      diagnosticoPresuntivo || "", diagnosticoDiferencial || "",
      estudiosSolicitados || "", tratamientoIndicado || "", medicacionRecetada || "", recomendaciones || "", seguimiento || ""
    ];
    
    console.log("Insert query columns:", query.split('(')[1].split(')')[0].split(',').length);
    console.log("Values count:", values.length);
    console.log("Values:", values);
    
    await pool.query(query, values);
    
    await pool.query('UPDATE citas SET estado = "completada" WHERE id = ?', [citaId]);
    
    res.status(201).json({ message: 'Historia clínica guardada con éxito.' });
  } catch (error) {
    console.error('Error guardando historia clínica:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const getPatientHistory = async (req: Request, res: Response) => {
  const { pacienteId } = req.params;
  try {
    const [rows]: any = await pool.query('SELECT * FROM historias_clinicas WHERE paciente_id = ? ORDER BY creado_en DESC', [pacienteId]);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error obteniendo historia del paciente:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};
