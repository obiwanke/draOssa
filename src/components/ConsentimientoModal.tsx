import { XMarkIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

interface ConsentimientoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
}

const TEXTO_CONSENTIMIENTO = `
CONSENTIMIENTO INFORMADO PARA EL TRATAMIENTO DE DATOS PERSONALES Y DE SALUD

En cumplimiento de la Ley 25.326 de Protección de Datos Personales y la Ley 26.529 de Derechos del Paciente, le informamos:

1. RESPONSABLE DEL TRATAMIENTO
Dra. Claudia Ossa - Medicina Familiar
Contacto: claudia.ossa@mediconecta.com

2. DATOS RECOLECTADOS
Recopilamos los siguientes datos personales:
- Identificatorios: nombre completo, documento de identidad, fecha de nacimiento
- De contacto: correo electrónico, teléfono, dirección
- De salud: motivo de consulta, historia clínica, diagnósticos, tratamientos, imágenes médicas

3. FINALIDAD DEL TRATAMIENTO
Sus datos serán utilizados exclusivamente para:
- Gestionar citas médicas y consultas de telemedicina
- Mantener su historia clínica
- Enviar recordatorios y confirmaciones de citas
- Comunicar información relevante sobre su atención

4. DESTINATARIOS
Sus datos serán accedidos únicamente por:
- Profesionales médicos que lo atiendan directamente
- Personal administrativo autorizado
- No compartimos sus datos con terceros sin su consentimiento expreso

5. CONSERVACIÓN DE DATOS
Los datos de salud (historias clínicas) se conservarán por un mínimo de 10 años, conforme a la legislación médica argentina.

6. SUS DERECHOS (ARTS. 14, 16 LEY 26.529)
Usted tiene derecho a:
- ACCESO: Conocer qué datos suyos tenemos almacenados
- RECTIFICACIÓN: Corregir datos inexactos o incompletos
- SUPRESIÓN: Solicitar la eliminación de sus datos (con las excepciones legales)
- Exportar una copia de sus datos en formato legible

7. DATOS SENSIBLES (ART. 2 LEY 25.326)
La información relativa a su salud es considerada "dato sensible" y goza de protección especial. Su tratamiento requiere su consentimiento expreso.

8. MEDIDAS DE SEGURIDAD
Implementamos medidas técnicas y organizativas para proteger sus datos contra acceso no autorizado, pérdida o alteración.

9. CONTACTO
Para ejercer sus derechos o realizar consultas:
Email: claudia.ossa@mediconecta.com
Plazo de respuesta: 48 horas (Art. 14 Ley 26.529)

Al aceptar, usted declara haber leído y comprendido esta información y otorga su consentimiento para el tratamiento de sus datos de acuerdo con los términos aquí expuestos.
`;

export function ConsentimientoModal({ isOpen, onClose, onAccept }: ConsentimientoModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 bg-emerald-50 p-4">
          <div className="flex items-center gap-3">
            <ShieldCheckIcon className="h-6 w-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-gray-900">Consentimiento Informado</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[50vh] overflow-y-auto p-6">
          <div className="prose prose-sm max-w-none text-gray-600">
            {TEXTO_CONSENTIMIENTO.split('\n\n').map((parrafo, i) => (
              <p key={i} className={parrafo.startsWith('CONSENTIMIENTO') ? 'font-bold text-gray-900' : ''}>
                {parrafo}
              </p>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-100 bg-gray-50 p-4">
          <p className="mb-4 text-center text-xs text-gray-500">
            Al hacer clic en "Aceptar", usted consiente el tratamiento de sus datos conforme a esta información.
          </p>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 rounded-xl border border-gray-200 bg-white py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              No acepto
            </button>
            <button
              onClick={onAccept}
              className="flex-1 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Acepto y continúo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
