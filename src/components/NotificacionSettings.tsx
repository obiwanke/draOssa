import { useState, useEffect } from "react";
import {
  getConfigNotificaciones,
  updateConfigNotificaciones,
  NotificacionConfig,
} from "../api/notificaciones";

interface NotificacionSettingsProps {
  doctorId: number;
}

export default function NotificacionSettings({ doctorId }: NotificacionSettingsProps) {
  const [config, setConfig] = useState<NotificacionConfig>({
    doctorId,
    emailHabilitado: true,
    whatsappHabilitado: false,
    horasAntes: 24,
    emailDestino: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const data = await getConfigNotificaciones(doctorId);
        setConfig(data);
      } catch (err) {
        console.error("Error cargando configuración:", err);
      } finally {
        setLoading(false);
      }
    };

    loadConfig();
  }, [doctorId]);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    try {
      await updateConfigNotificaciones(config);
      setMessage({ type: "success", text: "Flujo de notificaciones actualizado" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Error al guardar",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin h-8 w-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in">
      {/* Header Informativo */}
      <div className="bg-gradient-to-r from-gray-900 to-emerald-900 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-emerald-900/20">
        <div className="flex items-center gap-6">
          <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-xl flex items-center justify-center text-3xl border border-white/20">
            🔔
          </div>
          <div>
            <h2 className="text-2xl font-black">Sistema de Alertas Transaccionales</h2>
            <p className="text-emerald-200/70 text-sm font-medium">Configura el flujo de comunicación entre Paciente y Médico</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Columna Izquierda: Eventos Automáticos */}
        <div className="space-y-6">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] px-2">1. Eventos Automáticos (Inmediatos)</h3>
          
          {/* Al Agendar */}
          <div className="glass rounded-3xl p-6 border border-gray-100 hover:border-emerald-200 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-xl">📝</span>
                <p className="font-black text-gray-900">Al Agendar Cita</p>
              </div>
              <div className="px-2 py-1 bg-emerald-100 text-emerald-700 text-[9px] font-black rounded-md uppercase">Siempre Activo</div>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed mb-4">
              Notifica al paciente que su solicitud fue recibida y avisa al médico sobre la nueva cita pendiente.
            </p>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-gray-100 text-gray-400 text-[9px] font-bold rounded-full border border-gray-200">Email Paciente</span>
              <span className="px-3 py-1 bg-gray-100 text-gray-400 text-[9px] font-bold rounded-full border border-gray-200">Email Médico</span>
            </div>
          </div>

          {/* Al Confirmar */}
          <div className="glass rounded-3xl p-6 border border-gray-100 hover:border-emerald-200 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-xl">✅</span>
                <p className="font-black text-gray-900">Al Confirmar Cita</p>
              </div>
              <div className="px-2 py-1 bg-emerald-100 text-emerald-700 text-[9px] font-black rounded-md uppercase">Siempre Activo</div>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed mb-4">
              Cuando el médico acepta la cita, el paciente recibe su confirmación final con las instrucciones.
            </p>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-gray-900 text-white text-[9px] font-bold rounded-full">Email de Confirmación</span>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Recordatorios y Canales */}
        <div className="space-y-6">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] px-2">2. Recordatorios Preventivos</h3>
          
          <div className="glass rounded-[2rem] p-8 border border-gray-100 shadow-sm space-y-8">
            {/* Canales */}
            <div className="space-y-4">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Canales Habilitados</p>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setConfig(prev => ({...prev, emailHabilitado: !prev.emailHabilitado}))}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${config.emailHabilitado ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-200' : 'bg-gray-50 border-gray-100 text-gray-400'}`}
                >
                  <span className="text-xl">📧</span>
                  <span className="text-[10px] font-black uppercase">Email</span>
                </button>
                <button 
                  onClick={() => setConfig(prev => ({...prev, whatsappHabilitado: !prev.whatsappHabilitado}))}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${config.whatsappHabilitado ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-200' : 'bg-gray-50 border-gray-100 text-gray-400'}`}
                >
                  <span className="text-xl">💬</span>
                  <span className="text-[10px] font-black uppercase">WhatsApp</span>
                </button>
              </div>
            </div>

            {/* Tiempo de Recordatorio */}
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Anticipación del Recordatorio</p>
                <span className="text-2xl font-black text-emerald-600">{config.horasAntes}<span className="text-xs ml-1 text-gray-400 uppercase">hrs</span></span>
              </div>
              <input
                type="range"
                min="1"
                max="72"
                value={config.horasAntes}
                onChange={(e) => setConfig((prev) => ({ ...prev, horasAntes: Number(e.target.value) }))}
                className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
              <p className="text-[9px] text-gray-400 italic">Se enviará un recordatorio automático {config.horasAntes} horas antes de la cita confirmada.</p>
            </div>

            {/* Configuración de Email Médico */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Email de Gestión del Médico</p>
              <input
                type="email"
                value={config.emailDestino}
                onChange={(e) => setConfig((prev) => ({ ...prev, emailDestino: e.target.value }))}
                placeholder="doctor@ejemplo.com"
                className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all text-sm font-bold text-gray-900"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer con Acciones */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-8 border-t border-gray-100">
        <div className="flex items-center gap-3">
          <div className={`h-3 w-3 rounded-full ${config.emailHabilitado ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300'}`} />
          <p className="text-xs font-bold text-gray-500 tracking-wide">
            {config.emailHabilitado ? 'El sistema procesará alertas automáticas' : 'Las notificaciones automáticas están pausadas'}
          </p>
        </div>
        
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full sm:w-auto px-12 py-5 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-2xl transition-all disabled:opacity-50 shadow-2xl shadow-emerald-600/20 active:scale-95"
        >
          {saving ? 'Sincronizando...' : 'Guardar Configuración'}
        </button>
      </div>

      {message && (
        <div className={`fixed bottom-8 right-8 p-4 rounded-2xl shadow-2xl animate-in fade-in slide-in-from-bottom-4 ${message.type === "success" ? "bg-gray-900 text-emerald-400 border border-emerald-900/50" : "bg-red-900 text-red-200"}`}>
          <p className="text-sm font-black uppercase tracking-widest">{message.text}</p>
        </div>
      )}
    </div>
  );
}
