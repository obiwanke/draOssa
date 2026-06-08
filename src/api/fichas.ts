import { apiClient } from "./apiClient";

export interface Campo {
  id: number;
  nombre_campo: string;
  label: string;
  tipo: 'texto' | 'textarea' | 'numero' | 'fecha' | 'seleccion' | 'seleccion_multiple' | 'checkbox' | 'calculado';
  obligatorio: boolean;
  valor_default: string | null;
  opciones: string | null;
  orden: number;
  grid_col_span: number;
}

export interface Seccion {
  id: number;
  nombre_seccion: string;
  orden_seccion: number;
  campos: Campo[];
}

export interface ConfiguracionFicha {
  especialidad_id: number;
  especialidad_nombre: string;
  secciones: Seccion[];
}

export interface HistoriaClinica {
  id: number;
  cita_id: number;
  paciente_id: number;
  doctor_id: number;
  especialidad_id: number;
  especialidad_nombre?: string;
  datos: Record<string, any>;
  firmado: boolean;
  creado_en: string;
  actualizado_en: string;
}

export const fichasAPI = {
  obtenerEspecialidades: async () => {
    const response = await apiClient.get('/fichas/especialidades');
    return response;
  },

  obtenerConfiguracion: async (especialidadId: number): Promise<ConfiguracionFicha> => {
    const response = await apiClient.get(`/fichas/config/${especialidadId}`);
    return response;
  },

  guardarHistoriaClinica: async (data: {
    cita_id: number;
    paciente_id: number;
    doctor_id: number;
    especialidad_id: number;
    datos: Record<string, any>;
  }) => {
    const response = await apiClient.post('/fichas', data);
    return response;
  },

  obtenerHistoriaClinica: async (citaId: number): Promise<HistoriaClinica> => {
    const response = await apiClient.get(`/fichas/cita/${citaId}`);
    return response;
  },

  obtenerHistorialPaciente: async (pacienteId: number) => {
    const response = await apiClient.get(`/fichas/paciente/${pacienteId}`);
    return response;
  }
};

export default fichasAPI;