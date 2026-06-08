import React from 'react';

export default function ConsentimientoInformado({ onBack }: { onBack: () => void }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 animate-in">
      <button onClick={onBack} className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-bold mb-6 transition-all hover:-translate-x-1">
        <span>←</span> Volver al Inicio
      </button>
      <div className="rounded-3xl glass p-8 shadow-sm sm:p-12">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Consentimiento Informado Digital</h1>
        
        <div className="prose prose-emerald max-w-none text-gray-600">
          <p className="lead text-lg mb-6">
            La prestación de servicios de salud a través de la plataforma de telemedicina de la Dra. Claudia Ossa requiere su consentimiento explícito para el uso de sus datos clínicos y la realización de consultas virtuales.
          </p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">1. Naturaleza de la Telemedicina</h3>
          <p>La consulta por telemedicina es una modalidad de atención médica que utiliza medios electrónicos y de comunicación para la evaluación, diagnóstico y tratamiento del paciente. Aunque ofrece múltiples beneficios, tiene limitaciones inherentes derivadas de la no presencialidad.</p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">2. Alcance de la Consulta Virtual</h3>
          <p>La Dra. Claudia Ossa podrá realizar:</p>
          <ul className="list-disc pl-6 mt-2">
            <li>Evaluación médica basada en la información proporcionada por el paciente</li>
            <li>Emisión de diagnósticos presuntivos y diferenciales</li>
            <li>Prescripción de tratamientos y medicamentos según criterio médico</li>
            <li>Solicitud de estudios complementarios</li>
            <li>Recomendaciones de seguimiento y remisión presencial si fuera necesario</li>
          </ul>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">3. Limitaciones y Riesgos</h3>
          <p className="bg-amber-50 text-amber-800 p-4 rounded-lg font-bold">
            La telemedicina no reemplaza la consulta presencial. Existen limitaciones como la imposibilidad de realizar exámenes físicos directos, la dependencia de la calidad de la conexión de red, y la posibilidad de que se requiera una consulta presencial para completar el diagnóstico o tratamiento.
          </p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">4. Manejo de Datos Clínicos</h3>
          <p>Al utilizar la plataforma, usted autoriza el registro, almacenamiento y procesamiento de su historia clínica digital. Sus datos serán tratados conforme a la Política de Protección de Datos de la plataforma y las normativas aplicables (HIPAA, GDPR, leyes locales).</p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">5. Confidencialidad</h3>
          <p>La información compartida durante la consulta virtual será tratada con estricta confidencialidad conforme al secreto profesional médico. Solo el personal autorizado tendrá acceso a sus datos clínicos.</p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">6. Derecho a Retirar el Consentimiento</h3>
          <p>Usted puede retirar su consentimiento en cualquier momento contactando a la plataforma. El retiro no afecta la validez de los tratamientos iniciados ni la obligación de conservar su historia clínica conforme a la ley.</p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">7. Aceptación</h3>
          <p className="bg-emerald-50 text-emerald-800 p-4 rounded-lg">
            Al agendar una cita o registrarse en la plataforma, usted manifiesta que ha leído, comprendido y aceptado voluntariamente los términos de este consentimiento informado para recibir servicios de telemedicina.
          </p>
        </div>
      </div>
    </div>
  );
}
