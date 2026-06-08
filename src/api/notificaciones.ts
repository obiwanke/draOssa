import { apiClient } from "./apiClient";

export interface CitaConfirmInfo {
  token: string;
  cita: {
    id: number;
    fecha: string;
    hora: string;
    tipo: string;
    direccion: string;
    paciente: string;
    doctor: string;
  };
}

export interface NotificacionConfig {
  doctorId: number;
  emailHabilitado: boolean;
  whatsappHabilitado: boolean;
  horasAntes: number;
  emailDestino: string;
}

export const getCitaParaConfirmar = async (token: string): Promise<CitaConfirmInfo> => {
  try {
    const response = await apiClient.get(`/notificaciones/confirmar/${token}`);
    return response;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Error al obtener la información de la cita");
  }
};

export const confirmarCita = async (token: string): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClient.post(`/notificaciones/confirmar/${token}`);
    return response;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Error al confirmar la cita");
  }
};

export const getConfigNotificaciones = async (doctorId: number): Promise<NotificacionConfig> => {
  try {
    const response = await apiClient.get(`/notificaciones/config?doctor_id=${doctorId}`, true);
    return response.data;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Error al obtener la configuración");
  }
};

export const updateConfigNotificaciones = async (config: NotificacionConfig): Promise<void> => {
  try {
    await apiClient.put("/notificaciones/config", config, true);
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Error al guardar la configuración");
  }
};
