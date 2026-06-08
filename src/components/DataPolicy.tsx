import React from 'react';

export default function DataPolicy({ onBack }: { onBack: () => void }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 animate-in">
      <button onClick={onBack} className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-bold mb-6 transition-all hover:-translate-x-1">
        <span>←</span> Volver al Inicio
      </button>
      <div className="rounded-3xl glass p-8 shadow-sm sm:p-12">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Política de Protección de Datos</h1>
        
        <div className="prose prose-emerald max-w-none text-gray-600">
          <p className="lead text-lg mb-6">
            En la plataforma de telemedicina de la Dra. Claudia Ossa nos comprometemos a proteger sus datos de salud conforme a las normativas vigentes (HIPAA, GDPR y leyes locales de protección de datos personales). Esta política describe cómo recopilamos, usamos, almacenamos y protegemos su información sensible.
          </p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">1. Responsable del Tratamiento</h3>
          <p>El responsable del tratamiento de sus datos es la Dra. Claudia Ossa, titular de la plataforma de telemedicina. Los datos personales y de salud recopilados son tratados exclusivamente con fines médicos, administrativos y de seguimiento clínico.</p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">2. Datos Recopilados</h3>
          <p>Recopilamos datos personales de contacto, documentos de identidad, historial médico, diagnósticos, tratamientos prescritos y registros de consultas. Todos estos datos son considerados de categoría especial conforme a las normativas de protección de datos.</p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">3. Finalidad del Tratamiento</h3>
          <p>Sus datos son utilizados exclusivamente para:</p>
          <ul className="list-disc pl-6 mt-2">
            <li>Agendar y gestionar citas médicas</li>
            <li>Elaborar y mantener su historia clínica</li>
            <li>Emitir diagnósticos y tratamientos</li>
            <li>Enviar notificaciones sobre sus citas</li>
            <li>Cumplir con obligaciones legales y sanitarias</li>
          </ul>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">4. Seguridad y Protección</h3>
          <p className="bg-emerald-50 text-emerald-800 p-4 rounded-lg">
            Implementamos medidas de seguridad técnicas y organizativas para proteger sus datos: encriptación en tránsito (HTTPS/TLS), contraseñas hasheadas con bcrypt, logs de auditoría para rastrear accesos a datos de salud, y servidores seguros con acceso restringido.
          </p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">5. Derechos del Titular</h3>
          <p>Usted tiene derecho a acceder, rectificar, actualizar y solicitar la eliminación de sus datos personales. Para ejercer estos derechos, puede contactarnos a través de los canales habilitados en la plataforma.</p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">6. Compartir Datos con Terceros</h3>
          <p>Sus datos no serán compartidos con terceros sin su consentimiento explícito, salvo cuando sea requerido por ley o necesario para la prestación del servicio médico. Los proveedores tecnológicos que utilizamos están sujetos a acuerdos de confidencialidad y protección de datos.</p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">7. Conservación de Datos</h3>
          <p>Sus datos médicos serán conservados durante el tiempo que sea necesario para cumplir con las finalidades descritas y las obligaciones legales, incluyendo los plazos mínimos de conservación de historias clínicas establecidos por la normatividad sanitaria.</p>
        </div>
      </div>
    </div>
  );
}
