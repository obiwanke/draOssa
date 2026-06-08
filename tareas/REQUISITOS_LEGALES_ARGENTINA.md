# Checklist de Cumplimiento Legal y Administrativo (SaaS Médico - Argentina)

Este documento detalla los pasos físicos, administrativos y legales necesarios para poner en producción la plataforma médica en Argentina. Está estructurado como una lista de tareas para que puedas ir marcando tu progreso.

> [!NOTE]
> **Gestión de Recetas Médicas:** La emisión de recetas electrónicas (Ley 27.553) se realizará mediante una plataforma externa ya validada en Argentina. Nuestra aplicación NO gestionará firmas digitales de recetas.

## 1. Infraestructura y Hosting (Acuerdo de Procesamiento de Datos)

Dado que se alojarán datos sensibles (historias clínicas, datos personales) en una VPS (Hostinger), es vital asegurar que el proveedor cumple con normativas internacionales.

- [ ] **Aceptar Términos y Condiciones de Hostinger:** Al crear la cuenta y aceptar los T&C, el *Data Processing Agreement (DPA)* se incluye automáticamente.
- [ ] **Respaldo Documental (Opcional pero recomendado):** Enviar un correo a `gdpr@hostinger.com` solicitando una copia formal del *Data Processing Addendum* para mantener en los archivos de la empresa ante una eventual auditoría.

## 2. Inscripción de Bases de Datos en la AAIP

Es obligatorio por la Ley 25.326 (Protección de Datos Personales) registrar la existencia de las bases de datos ante la Agencia de Acceso a la Información Pública (AAIP). El trámite es 100% online y gratuito.

- [ ] **Acceso a TAD:** Ingresar a la plataforma de [Trámites a Distancia (TAD)](https://tramitesadistancia.gob.ar/) con CUIT y Clave Fiscal de AFIP (Nivel 2 o superior).
- [ ] **Paso A - Inscribirse como Responsable:** 
    - Buscar el trámite: *"Inscripción del Responsable al Registro Nacional de Bases de Datos"*.
    - Completar el formulario con los datos de tu empresa o como autónomo.
    - Obtener el número de registro (código que comienza con **RL**).
- [ ] **Paso B - Inscribir la Base de Datos:**
    - Volver al buscador de TAD.
    - Buscar el trámite: *"Inscripción de bases de datos privadas"*.
    - Utilizar el código **RL** obtenido anteriormente.
    - Completar detalles de la base: 
        - Qué datos se guardan (nombre, DNI, datos de salud).
        - Finalidad (gestión de citas médicas y expedientes).
        - Medidas de seguridad aplicadas (encriptación, acceso por contraseñas, etc.).
- [ ] **Obtener Constancia:** Guardar el certificado digital de inscripción emitido por la AAIP.

## 3. Habilitación de la Plataforma (Ministerio de Salud)

Dado que es un SaaS multi-médico, debes asegurar que la plataforma en sí esté en regla con las normativas de salud digital.

- [ ] **Registro de Teleasistencia:** Verificar ante el Ministerio de Salud la necesidad de inscripción de la app en el *Registro Nacional de Plataformas de Teleasistencia*.
- [ ] **Consultoría Legal Específica:** Confirmar con un abogado especializado en salud en Argentina si se requiere algún trámite adicional como "Establecimiento de Salud sin internación virtual".

## 4. Legales Internos (Términos, Condiciones y Consentimientos)

Al ser tú el proveedor de la tecnología y los médicos tus clientes, la delimitación de responsabilidad es clave.

- [ ] **Términos y Condiciones para Médicos:** Redactar un contrato/T&C donde el médico acepte que:
    - La plataforma solo provee la infraestructura tecnológica.
    - La validación del título médico, la matrícula profesional vigente y el ejercicio ético es responsabilidad 100% del profesional.
    - La plataforma se exime de responsabilidad por mala praxis.
- [ ] **Consentimiento Informado para Pacientes:** Asegurar que cuando el paciente reserve un turno, debe aceptar un checkbox indicando que:
    - Entiende las limitaciones de la telemedicina.
    - **No utilizará la plataforma para emergencias médicas de riesgo de vida.**
- [ ] **Políticas de Privacidad:** Detallar claramente quién es el Responsable de los Datos (el médico/clínica) y quién es el Encargado del Tratamiento (la plataforma SaaS).
