import React from 'react';

export default function TermsAndConditions({ onBack }: { onBack: () => void }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 animate-in">
      <button onClick={onBack} className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-bold mb-6 transition-all hover:-translate-x-1">
        <span>←</span> Volver al Inicio
      </button>
      <div className="rounded-3xl glass p-8 shadow-sm sm:p-12">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Términos y Condiciones</h1>
        
        <div className="prose prose-emerald max-w-none text-gray-600">
          <p className="lead text-lg mb-6">
            Bienvenido a la plataforma de telemedicina de la Dra. Claudia Ossa. Al utilizar nuestros servicios, usted acepta estos términos y condiciones.
          </p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">1. Servicios Ofrecidos</h3>
          <p>Ofrecemos consultas médicas en modalidad presencial, a domicilio y telemedicina. Las consultas de telemedicina tienen como fin brindar orientación médica, seguimiento de tratamientos y emisión de recetas, no siendo un sustituto de servicios de emergencia médica.</p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">2. Reservas y Pagos</h3>
          <p>Las reservas de consultas se realizarán a través de la plataforma. El pago de las consultas debe realizarse al momento de la reserva mediante los métodos habilitados (tarjetas de crédito, débito u otros). Las tarifas son las publicadas al momento de agendar.</p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">3. Cancelaciones y Reagendamientos</h3>
          <p>
            Usted puede solicitar la cancelación o el reagendamiento de su cita médica con una antelación mínima de 24 horas. Las cancelaciones fuera de este plazo pueden estar sujetas a penalizaciones o no ser reembolsables.
          </p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">4. Emergencias Médicas</h3>
          <p className="bg-red-50 text-red-800 p-4 rounded-lg font-bold">
            La plataforma no está diseñada para atender emergencias médicas. Si usted enfrenta una emergencia médica, diríjase inmediatamente al centro de salud más cercano o comuníquese a los números de emergencia de su localidad.
          </p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">5. Propiedad Intelectual</h3>
          <p>Todo el contenido de la plataforma, incluyendo diseño, textos e imágenes, está protegido por las leyes de propiedad intelectual pertinentes.</p>
        </div>
      </div>
    </div>
  );
}
