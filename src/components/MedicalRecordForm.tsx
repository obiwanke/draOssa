import { useState, useEffect } from 'react';
import { ConfiguracionFicha, Seccion, Campo, HistoriaClinica } from '../api/fichas';
import fichasAPI from '../api/fichas';

interface MedicalRecordFormProps {
  citaId: number;
  pacienteId: number;
  doctorId: number;
  especialidadId: number;
  patientName: string;
  date: string;
  time: string;
  onClose: () => void;
  preview?: boolean;
}

interface FormData {
  [key: string]: any;
}

export default function MedicalRecordForm({
  citaId,
  pacienteId,
  doctorId,
  especialidadId,
  patientName,
  date,
  time,
  onClose,
  preview = false
}: MedicalRecordFormProps) {
  const [config, setConfig] = useState<ConfiguracionFicha | null>(null);
  const [formData, setFormData] = useState<FormData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existingRecord, setExistingRecord] = useState<HistoriaClinica | null>(null);

  useEffect(() => {
    loadConfig();
  }, [especialidadId]);

  const loadConfig = async () => {
    try {
      setLoading(true);
      console.log('loadConfig starting, especialidadId:', especialidadId);
      const configData = await fichasAPI.obtenerConfiguracion(especialidadId);
      console.log('loadConfig configData:', configData);
      setConfig(configData);

      if (!preview) {
        try {
          const historia = await fichasAPI.obtenerHistoriaClinica(citaId);
          setExistingRecord(historia);
          setFormData(historia.datos || {});
        } catch {
          console.log('No hay historia clínica previa');
        }
      }
    } catch (err) {
      console.error('Error cargando configuración:', err);
      setError('Error al cargar la configuración de la ficha');
    } finally {
      console.log('loadConfig finished, setting loading=false');
      setLoading(false);
    }
  };

  const handleChange = (campo: string, value: any) => {
    setFormData(prev => ({ ...prev, [campo]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await fichasAPI.guardarHistoriaClinica({
        cita_id: citaId,
        paciente_id: pacienteId,
        doctor_id: doctorId,
        especialidad_id: especialidadId,
        datos: formData
      });
      alert('Ficha médica guardada exitosamente');
      onClose();
    } catch (err) {
      console.error('Error guardando:', err);
      alert('Error al guardar la ficha médica');
    } finally {
      setSaving(false);
    }
  };

  const renderCampo = (campo: Campo) => {
    const value = formData[campo.nombre_campo] || campo.valor_default || '';
    const gridClass = campo.grid_col_span === 1 ? 'col-span-1' : campo.grid_col_span === 2 ? 'col-span-1 md:col-span-2' : 'col-span-full';

    switch (campo.tipo) {
      case 'textarea':
        return (
          <textarea
            value={value}
            onChange={(e) => handleChange(campo.nombre_campo, e.target.value)}
            disabled={preview}
            className="w-full p-4 rounded-2xl border border-gray-200 bg-white shadow-inner outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all min-h-[80px] disabled:bg-gray-50 disabled:cursor-not-allowed"
            placeholder={`Ingrese ${campo.label.toLowerCase()}...`}
            required={campo.obligatorio}
          />
        );
      case 'numero':
        return (
          <input
            type="number"
            value={value}
            onChange={(e) => handleChange(campo.nombre_campo, e.target.value)}
            disabled={preview}
            className="w-full p-3 rounded-xl border border-gray-100 shadow-sm text-sm font-black text-emerald-600 bg-white outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
            placeholder="--"
            required={campo.obligatorio}
          />
        );
      case 'texto':
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => handleChange(campo.nombre_campo, e.target.value)}
            disabled={preview}
            className="w-full p-3 rounded-xl border border-gray-100 shadow-sm text-sm font-black text-emerald-600 bg-white outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
            placeholder={`Ingrese ${campo.label.toLowerCase()}...`}
            required={campo.obligatorio}
          />
        );
      case 'checkbox':
        return (
          <div className="flex items-center gap-2 mt-2">
            <input
              type="checkbox"
              checked={value === true || value === 'true'}
              onChange={(e) => handleChange(campo.nombre_campo, e.target.checked)}
              disabled={preview}
              className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 disabled:opacity-50"
            />
            <span className="text-sm text-gray-700">{campo.label}</span>
          </div>
        );
      case 'calculado':
        return (
          <div className="w-full p-3 rounded-xl border border-gray-100 shadow-sm text-sm font-black text-emerald-600 bg-gray-50">
            {value || '--'}
          </div>
        );
      default:
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => handleChange(campo.nombre_campo, e.target.value)}
            disabled={preview}
            className="w-full p-3 rounded-xl border border-gray-100 shadow-sm text-sm font-black text-emerald-600 bg-white outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
            placeholder={`Ingrese ${campo.label.toLowerCase()}...`}
            required={campo.obligatorio}
          />
        );
    }
  };

  const renderSeccion = (seccion: Seccion, index: number) => {
    const esPrimera = index === 0;
    
    return (
      <div key={seccion.id} className="space-y-4">
        {!esPrimera && (
          <h4 className="text-sm font-black text-gray-900 mt-6 mb-3">{seccion.nombre_seccion}</h4>
        )}
        
        {seccion.nombre_seccion === 'Signos Vitales' ? (
          <div className="grid grid-cols-4 gap-3">
            {seccion.campos.map(campo => (
              <div key={campo.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                <p className="text-[9px] text-gray-400 font-bold uppercase">{campo.label}</p>
                {renderCampo(campo)}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {seccion.campos.map(campo => {
              const gridClass = campo.grid_col_span === 1 ? 'col-span-1' : campo.grid_col_span === 2 ? 'col-span-1 md:col-span-2' : 'col-span-full';
              return (
                <div key={campo.id} className={gridClass}>
                  <label className="block text-sm font-bold text-gray-900 mb-2">
                    {campo.label}
                    {campo.obligatorio && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  {renderCampo(campo)}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-900/80 backdrop-blur-md p-4">
        <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-lg font-bold text-gray-700">Cargando ficha médica...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-900/80 backdrop-blur-md p-4">
        <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl text-center">
          <p className="text-red-500 font-bold mb-4">{error}</p>
          <button onClick={onClose} className="px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl">Cerrar</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-900/80 backdrop-blur-md p-4 animate-in">
      <div className="max-w-4xl w-full bg-white rounded-[2.5rem] p-0 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-8 pb-0 flex justify-between items-start mb-6">
          <div>
            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">
              {preview ? 'Vista Previa' : `Ficha Médica - Cita #${citaId}`}
            </span>
            <h3 className="text-2xl font-black text-gray-900 mt-1">
              {preview ? (config?.especialidad_nombre || 'Cargando...') : patientName}
            </h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>
        
        <div className="p-8 pt-0 overflow-y-auto flex-1 space-y-2">
          {preview && config?.especialidad_nombre && (
            <div className="mb-6">
              <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-200">
                {config.especialidad_nombre}
              </span>
            </div>
          )}

          {!preview && (
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <p className="text-[10px] text-gray-400 font-bold uppercase">Fecha y Hora</p>
                <p className="text-sm font-bold text-gray-900">{date} a las {time}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <p className="text-[10px] text-gray-400 font-bold uppercase">Especialidad</p>
                <p className="text-sm font-bold text-gray-900">{config?.especialidad_nombre || 'General'}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <p className="text-[10px] text-gray-400 font-bold uppercase">Historia Clínica</p>
                <p className="text-sm font-bold text-gray-900">#{pacienteId}</p>
              </div>
            </div>
          )}

          {config?.secciones.map((seccion, index) => renderSeccion(seccion, index))}

          <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
            {preview ? (
              <button onClick={onClose} className="w-full py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-all">
                Cerrar
              </button>
            ) : (
              <>
                <button onClick={onClose} className="px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300 transition-all">Cancelar</button>
                <button onClick={handleSave} disabled={saving} className="px-6 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all disabled:opacity-50">
                  {saving ? 'Guardando...' : 'Guardar Ficha'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}