import { useState, useEffect } from "react";
import { getCitaParaConfirmar, confirmarCita, CitaConfirmInfo } from "../api/notificaciones";

type ConfirmState = "loading" | "success" | "error";

interface ConfirmarCitaProps {
  onBack?: () => void;
}

export default function ConfirmarCita({ onBack }: ConfirmarCitaProps) {
  const [token, setToken] = useState<string>("");
  const [citaInfo, setCitaInfo] = useState<CitaConfirmInfo | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  const [confirmedMessage, setConfirmedMessage] = useState("");

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get("token") || window.location.pathname.split("/confirmar/")[1];
    setToken(urlToken || "");
  }, []);

  useEffect(() => {
    if (!token) {
      setConfirmState("error");
      setErrorMessage("Token no proporcionado");
      return;
    }

    const loadCitaInfo = async () => {
      try {
        const info = await getCitaParaConfirmar(token);
        setCitaInfo(info);
        setConfirmState("success");
      } catch (err) {
        setConfirmState("error");
        setErrorMessage(err instanceof Error ? err.message : "Token inválido o expirado");
      }
    };

    loadCitaInfo();
  }, [token]);

  const handleConfirmar = async () => {
    if (!token) return;

    setIsConfirming(true);
    try {
      const result = await confirmarCita(token);
      setConfirmedMessage(result.message);
      setConfirmState("success");
    } catch (err) {
      setConfirmState("error");
      setErrorMessage(err instanceof Error ? err.message : "Error al confirmar la cita");
    } finally {
      setIsConfirming(false);
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      window.location.href = "/";
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("es-ES", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  if (confirmState === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="animate-spin h-12 w-12 mx-auto mb-4 border-4 border-emerald-200 border-t-emerald-600 rounded-full" />
          <p className="text-gray-600 font-medium">Cargando información de la cita...</p>
        </div>
      </div>
    );
  }

  if (confirmState === "error") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="h-16 w-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Token Inválido</h2>
          <p className="text-gray-600 mb-6">{errorMessage}</p>
          <button
            onClick={handleBack}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 transition"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  if (confirmedMessage) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="h-16 w-16 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
            <svg className="h-8 w-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">¡Cita Confirmada!</h2>
          <p className="text-gray-600 mb-6">{confirmedMessage}</p>
          <button
            onClick={handleBack}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 transition"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <div className="h-16 w-16 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
            <svg className="h-8 w-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-2">Confirmar tu Cita</h1>
          <p className="text-gray-500 text-sm">Revisa los detalles y confirma tu asistencia</p>
        </div>

        {citaInfo && (
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-5 mb-6 border border-emerald-100">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <span className="text-lg">👤</span>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-400 tracking-wider">Paciente</p>
                  <p className="font-bold text-gray-900">{citaInfo.cita.paciente}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-teal-100 flex items-center justify-center">
                  <span className="text-lg">🩺</span>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-400 tracking-wider">Médico</p>
                  <p className="font-bold text-gray-900">{citaInfo.cita.doctor}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-cyan-100 flex items-center justify-center">
                  <span className="text-lg">📅</span>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-400 tracking-wider">Fecha y Hora</p>
                  <p className="font-bold text-gray-900">{formatDate(citaInfo.cita.fecha)}</p>
                  <p className="text-emerald-600 font-bold">{citaInfo.cita.hora}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-sky-100 flex items-center justify-center">
                  <span className="text-lg">📍</span>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-400 tracking-wider">Tipo de Consulta</p>
                  <p className="font-bold text-gray-900">{citaInfo.cita.tipo}</p>
                  {citaInfo.cita.direccion && (
                    <p className="text-sm text-gray-600">{citaInfo.cita.direccion}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={handleConfirmar}
          disabled={isConfirming}
          className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-4 rounded-xl font-bold text-lg hover:from-emerald-700 hover:to-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-200"
        >
          {isConfirming ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
              Confirmando...
            </span>
          ) : (
            "Confirmar Mi Cita"
          )}
        </button>

        <div className="mt-4 p-3 bg-gray-50 rounded-xl text-center">
          <p className="text-xs text-gray-400">
            Al confirmar, recibirás un recordatorio antes de tu cita
          </p>
        </div>

        <div className="mt-4 flex justify-center">
          <button
            onClick={handleBack}
            className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
          >
            ← Volver al inicio
          </button>
        </div>
      </div>
    </div>
  );
}
