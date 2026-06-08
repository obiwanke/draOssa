import { Request, Response } from 'express';
import pool from '../config/db';

export default {
  obtenerConfiguracion: async (req: Request, res: Response) => {
    try {
      let espId = req.params.especialidadId;
      if (Array.isArray(espId)) espId = espId[0];
      const especialidadId = parseInt(espId) || 2;
      
      const [especialidad] = await pool.query(
        `SELECT nombre FROM especialidades WHERE id = ?`,
        [especialidadId]
      );
      
      const espArray = especialidad as any[];
      const nombreEspecialidad = espArray.length > 0 ? espArray[0].nombre : 'Medicina General';
      
      const [secciones] = await pool.query(
        `SELECT fe.id, fe.nombre_seccion, fe.orden_seccion
         FROM ficha_especialidad fe
         WHERE fe.especialidad_id = ? AND fe.activo = 1
         ORDER BY fe.orden_seccion`,
        [especialidadId]
      );

      const seccionesArray = secciones as any[];
      
      for (const seccion of seccionesArray) {
        try {
          const [campos] = await pool.query(
            `SELECT cf.id, cf.nombre_campo, cf.label, cf.tipo, cf.obligatorio, 
                    cf.valor_default, cf.opciones, cf.orden, cf.grid_col_span
             FROM campo_ficha cf
             WHERE cf.ficha_especialidad_id = ? AND cf.activo = 1
             ORDER BY cf.orden`,
            [seccion.id]
          );
          seccion.campos = campos;
        } catch (err) {
          console.error('Error obteniendo campos para sección', seccion.id, err);
          seccion.campos = [];
        }
      }

      res.json({
        especialidad_id: especialidadId,
        especialidad_nombre: nombreEspecialidad,
        secciones: seccionesArray
      });
    } catch (error) {
      console.error('Error obteniendo configuración de ficha:', error);
      res.status(500).json({ error: 'Error al obtener configuración de ficha: ' + String(error) });
    }
  },

  guardarHistoriaClinica: async (req: Request, res: Response) => {
    try {
      const { cita_id, paciente_id, doctor_id, especialidad_id, datos } = req.body;

      const [existing] = await pool.query(
        'SELECT id FROM historial_clinico WHERE cita_id = ?',
        [cita_id]
      );

      const existingArray = existing as any[];
      
      if (existingArray.length > 0) {
        await pool.query(
          `UPDATE historial_clinico 
           SET datos = ?, actualizado_en = CURRENT_TIMESTAMP 
           WHERE cita_id = ?`,
          [JSON.stringify(datos), cita_id]
        );
        
        res.json({ 
          message: 'Historia clínica actualizada', 
          id: existingArray[0].id 
        });
      } else {
        const [result] = await pool.query(
          `INSERT INTO historial_clinico (cita_id, paciente_id, doctor_id, especialidad_id, datos)
           VALUES (?, ?, ?, ?, ?)`,
          [cita_id, paciente_id, doctor_id, especialidad_id, JSON.stringify(datos)]
        );
        
        res.json({ 
          message: 'Historia clínica guardada', 
          id: (result as any).insertId 
        });
      }
    } catch (error) {
      console.error('Error guardando historia clínica:', error);
      res.status(500).json({ error: 'Error al guardar historia clínica' });
    }
  },

  obtenerHistoriaClinica: async (req: Request, res: Response) => {
    try {
      const citaId = req.params.citaId;
      
      const [historias] = await pool.query(
        `SELECT hc.*, e.nombre as especialidad_nombre
         FROM historial_clinico hc
         JOIN especialidades e ON hc.especialidad_id = e.id
         WHERE hc.cita_id = ?`,
        [citaId]
      );

      const historiasArray = historias as any[];
      
      if (historiasArray.length === 0) {
        return res.status(404).json({ error: 'Historia clínica no encontrada' });
      }

      const historia = historiasArray[0];
      historia.datos = JSON.parse(historia.datos || '{}');

      res.json(historia);
    } catch (error) {
      console.error('Error obteniendo historia clínica:', error);
      res.status(500).json({ error: 'Error al obtener historia clínica' });
    }
  },

  obtenerHistorialPaciente: async (req: Request, res: Response) => {
    try {
      const pacienteId = req.params.pacienteId;
      
      const [historias] = await pool.query(
        `SELECT hc.id, hc.cita_id, hc.especialidad_id, e.nombre as especialidad, 
                hc.creado_en, hc.firmado,
                SUBSTRING(hc.datos, 1, 200) as datos_preview
         FROM historial_clinico hc
         JOIN especialidades e ON hc.especialidad_id = e.id
         WHERE hc.paciente_id = ?
         ORDER BY hc.creado_en DESC
         LIMIT 50`,
        [pacienteId]
      );

      res.json(historias);
    } catch (error) {
      console.error('Error obteniendo historial del paciente:', error);
      res.status(500).json({ error: 'Error al obtener historial del paciente' });
    }
  },

  obtenerEspecialidades: async (_req: Request, res: Response) => {
    try {
      const [especialidades] = await pool.query(
        `SELECT e.id, e.nombre, e.nombre_en, e.icono
         FROM especialidades e
         WHERE e.activo = 1
         ORDER BY e.nombre`
      );

      res.json(especialidades);
    } catch (error) {
      console.error('Error obteniendo especialidades:', error);
      res.status(500).json({ error: 'Error al obtener especialidades' });
    }
  }
};