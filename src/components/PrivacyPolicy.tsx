import React from 'react';

export default function PrivacyPolicy({ onBack }: { onBack: () => void }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 animate-in">
      <button onClick={onBack} className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-bold mb-6 transition-all hover:-translate-x-1">
        <span>←</span> Volver al Inicio
      </button>
      <div className="rounded-3xl glass p-8 shadow-sm sm:p-12">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Aviso de Privacidad</h1>
        
        <div className="prose prose-emerald max-w-none text-gray-600">
          <p className="lead text-lg mb-6">
            El presente Aviso de Privacidad tiene como objetivo informarle sobre el tratamiento que se le dará a sus datos personales cuando interactúa con nuestros servicios médicos.
          </p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">1. Identidad y Domicilio del Responsable</h3>
          <p>Dra. Claudia Ossa, con consultorio en Bogotá, Colombia, es responsable del uso y protección de sus datos personales.</p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">2. Datos Personales Recabados</h3>
          <p>Para llevar a cabo las finalidades descritas, recabaremos los siguientes datos:</p>
          <ul className="list-disc pl-5 space-y-2 mb-6">
            <li>Datos de identificación: nombre, documento de identidad, fecha de nacimiento.</li>
            <li>Datos de contacto: correo electrónico, teléfono, dirección.</li>
            <li>Datos de salud (considerados sensibles): historial médico, síntomas, diagnósticos, tratamientos, imágenes médicas.</li>
          </ul>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">3. Finalidades del Tratamiento</h3>
          <p>Sus datos personales serán utilizados para las siguientes finalidades principales:</p>
          <ul className="list-disc pl-5 space-y-2 mb-6">
            <li>Prestar servicios de telemedicina y consultas presenciales.</li>
            <li>Crear, actualizar y conservar su historia clínica.</li>
            <li>Contactarle para confirmar o reagendar citas.</li>
            <li>Emitir recetas médicas e indicaciones de tratamiento.</li>
          </ul>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">4. Transferencia de Datos</h3>
          <p>Le informamos que sus datos personales no serán compartidos con terceros ajenos a la prestación del servicio médico, salvo obligación legal o mandato de autoridad competente.</p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">5. Derechos ARCO</h3>
          <p>
            Usted tiene derecho a conocer qué datos personales tenemos de usted, para qué los utilizamos y las condiciones del uso que les damos (Acceso). Asimismo, es su derecho solicitar la corrección de su información personal en caso de que esté desactualizada, sea inexacta o incompleta (Rectificación); que la eliminemos de nuestros registros o bases de datos cuando considere que la misma no está siendo utilizada adecuadamente (Cancelación); así como oponerse al uso de sus datos personales para fines específicos (Oposición).
          </p>

          <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">6. Modificaciones al Aviso de Privacidad</h3>
          <p>
            El presente aviso de privacidad puede sufrir modificaciones, cambios o actualizaciones derivadas de nuevos requerimientos legales, de nuestras propias necesidades por los servicios que ofrecemos, de nuestras prácticas de privacidad o por otras causas.
          </p>
        </div>
      </div>
    </div>
  );
}
