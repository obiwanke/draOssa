export const countryPhoneCodes: Record<string, string> = {
  "Argentina": "+54",
  "Australia": "+61",
  "Bolivia": "+591",
  "Brasil": "+55",
  "Canadá": "+1",
  "Chile": "+56",
  "China": "+86",
  "Colombia": "+57",
  "Corea del Sur": "+82",
  "Costa Rica": "+506",
  "Cuba": "+53",
  "Ecuador": "+593",
  "El Salvador": "+503",
  "España": "+34",
  "Estados Unidos": "+1",
  "Filipinas": "+63",
  "Francia": "+33",
  "Guatemala": "+502",
  "Honduras": "+504",
  "India": "+91",
  "Irlanda": "+353",
  "Italia": "+39",
  "Japón": "+81",
  "México": "+52",
  "Nicaragua": "+505",
  "Panamá": "+507",
  "Paraguay": "+595",
  "Perú": "+51",
  "Portugal": "+351",
  "Puerto Rico": "+1",
  "Reino Unido": "+44",
  "República Dominicana": "+1",
  "Suecia": "+46",
  "Suiza": "+41",
  "Uruguay": "+598",
  "Venezuela": "+58",
};

export const countryOptions = [
  "Argentina",
  "Australia",
  "Bolivia",
  "Brasil",
  "Canadá",
  "Chile",
  "China",
  "Colombia",
  "Corea del Sur",
  "Costa Rica",
  "Cuba",
  "Ecuador",
  "El Salvador",
  "España",
  "Estados Unidos",
  "Filipinas",
  "Francia",
  "Guatemala",
  "Honduras",
  "India",
  "Irlanda",
  "Italia",
  "Japón",
  "México",
  "Nicaragua",
  "Panamá",
  "Paraguay",
  "Perú",
  "Portugal",
  "Puerto Rico",
  "Reino Unido",
  "República Dominicana",
  "Suecia",
  "Suiza",
  "Uruguay",
  "Venezuela",
] as const;

export const weekdayOptions = [
  { value: 1, label: "Lunes" },
  { value: 2, label: "Martes" },
  { value: 3, label: "Miércoles" },
  { value: 4, label: "Jueves" },
  { value: 5, label: "Viernes" },
  { value: 6, label: "Sábado" },
] as const;

export const specialtyOptions = [
  "Medicina familiar",
  "Medicina general",
  "Pediatría",
  "Ecografista",
  "Dermatología",
  "Ginecología",
  "Cardiología",
  "Endocrinología",
  "Neurología",
  "Psiquiatría",
  "Psicología clínica",
  "Traumatología",
  "Nutrición",
  "Medicina interna",
  "Otorrinolaringología",
  "Urología",
  "Oftalmología",
] as const;

export const paymentMethods = [
  {
    id: "card",
    name: "Tarjeta de crédito o débito",
    description: "Pago seguro para bloquear la cita de inmediato.",
  },
  {
    id: "transfer",
    name: "Transferencia bancaria",
    description: "Ideal para pacientes que prefieren comprobante bancario.",
  },
  {
    id: "wallet",
    name: "Billetera digital",
    description: "Compatible con PayPal, Mercado Pago y otras wallets.",
  },
] as const;

export const testimonials = [
  {
    name: "Lucía M.",
    role: "Paciente de control anual",
    text: "La Dra. Valeria transmite mucha confianza. Todo el proceso de registro, pago y cita fue claro y amable.",
  },
  {
    name: "Carlos P.",
    role: "Consulta internacional",
    text: "Vivo fuera de mi país y poder resolver una consulta en español con seguimiento posterior me ayudó muchísimo.",
  },
  {
    name: "Andrea S.",
    role: "Paciente recurrente",
    text: "La plataforma me permitió reservar según horarios libres y recibí la confirmación al instante. Muy recomendable.",
  },
] as const;

export const demoBadges = [
  "Testimonios ilustrativos de demo",
  "Correos simulados mediante registro interno",
  "Persistencia local en navegador",
  "Admin protegido con credenciales de demostración",
] as const;

export const landingHighlights = [
  {
    title: "Atención cálida y humana",
    description: "Consultas online con escucha activa, orientación clara y acompañamiento médico cercano.",
    icon: "🤝",
  },
  {
    title: "Agenda inteligente",
    description: "El paciente solo ve días y horas realmente disponibles según la agenda del médico seleccionado.",
    icon: "📅",
  },
  {
    title: "Seguimiento administrativo",
    description: "Registro, pago, confirmación y notificaciones internas preparados dentro del mismo flujo.",
    icon: "✅",
  },
] as const;

export const careFlow = [
  {
    title: "1. Registro del paciente",
    description: "Completa tus datos, se calcula tu edad automáticamente y queda listo tu perfil para futuras citas.",
    icon: "📝",
  },
  {
    title: "2. Solicitud de cita",
    description: "Elige médico, día, hora disponible y agrega un breve resumen del motivo de consulta.",
    icon: "📱",
  },
  {
    title: "3. Pago y confirmación",
    description: "Selecciona tu medio de pago y el sistema genera confirmaciones para paciente y médico.",
    icon: "💳",
  },
] as const;

export const faqItems = [
  {
    question: "¿Es obligatorio registrarse antes de agendar?",
    answer:
      "Sí. El registro es obligatorio para identificar al paciente, guardar su información y habilitar la reserva de citas.",
  },
  {
    question: "¿Cómo se calculan las horas disponibles?",
    answer:
      "La plataforma cruza la agenda del médico con las citas ya tomadas y solo muestra horarios libres en tiempo real dentro de la app.",
  },
  {
    question: "¿El sistema ya envía correos reales?",
    answer:
      "En esta versión web se deja preparado el flujo de notificación y se registra cada envío. Para correos reales se conectará después un backend o proveedor de email.",
  },
  {
    question: "¿Dónde quedan guardados los registros y las citas?",
    answer:
      "Actualmente quedan persistidos en el navegador mediante almacenamiento local. Esto permite probar el flujo completo mientras se define una base de datos centralizada.",
  },
  {
    question: "¿Se pueden agregar otros médicos y especialidades?",
    answer:
      "Sí. El módulo admin permite crear nuevos médicos y desde ese momento quedan visibles en la cartilla y disponibles para ser elegidos al agendar.",
  },
  {
    question: "¿El módulo admin está protegido?",
    answer:
      "Sí. En esta demo el acceso admin requiere credenciales de administrador antes de habilitar la gestión de médicos. En una versión productiva esto debe conectarse a autenticación real con roles y sesión segura.",
  },
  {
    question: "¿Los testimonios y comentarios son reales?",
    answer:
      "No en esta etapa. Los testimonios visibles actualmente son contenido ilustrativo de demo para mostrar cómo se vería la presentación del médico. Luego pueden reemplazarse por opiniones reales verificadas o integradas desde una fuente externa.",
  },
] as const;

export const primaryDoctorSeed = [
  {
    id: "doctor-claudia-ossa",
    name: "Dra. Claudia Ossa",
    specialty: "Medicina familiar",
    secondarySpecialty: "Ecografista",
    email: "claudia.ossa@medify.com",
    city: "Buenos Aires",
    country: "Argentina",
    yearsExperience: 10,
    about: "Especialista en medicina familiar con enfoque integral y preventivo.",
    consultationFee: 40,
    languages: ["Español"],
    availableWeekdays: [1, 2, 3, 4],
    timeSlots: ["09:00", "10:30", "12:00", "15:00", "16:30"],
    imageUrl: "/ossa.jpg",
    servicios: [
      { tipo: 'online', precio: 50000, activo: true },
      { tipo: 'domicilio', precio: 80000, activo: true },
      { tipo: 'consultorio', precio: 45000, activo: true, direccionConsultorio: 'Av. Principal 123, Buenos Aires' },
      { tipo: 'ecografia', precio: 120000, activo: true },
    ],
  },
  {
    id: "doctor-valeria",
    name: "Dra. Valeria Pérez",
    specialty: "Pediatría",
    email: "valeria@medify.com",
    city: "Bogotá",
    country: "Colombia",
    yearsExperience: 8,
    about: "Pediatra con especialización en desarrollo infantil.",
    consultationFee: 50,
    languages: ["Español", "Inglés"],
    availableWeekdays: [1, 2, 3, 4, 5],
    timeSlots: ["08:00", "09:30", "11:00", "14:00", "15:30"],
    imageUrl: "/ossa.jpg",
    servicios: [
      { tipo: 'online', precio: 60000, activo: true },
      { tipo: 'domicilio', precio: 90000, activo: true },
      { tipo: 'consultorio', precio: 55000, activo: true, direccionConsultorio: 'Clínica Infantil' },
    ],
  },
  {
    id: "doctor-mario",
    name: "Dr. Mario González",
    specialty: "Cardiología",
    email: "mario@medify.com",
    city: "Medellín",
    country: "Colombia",
    yearsExperience: 15,
    about: "Cardiólogo intervencionista con más de 15 años de experiencia.",
    consultationFee: 80,
    languages: ["Español"],
    availableWeekdays: [2, 3, 4, 5],
    timeSlots: ["07:00", "08:30", "10:00", "13:00"],
    imageUrl: "/ossa.jpg",
    servicios: [
      { tipo: 'online', precio: 100000, activo: true },
      { tipo: 'consultorio', precio: 120000, activo: true, direccionConsultorio: 'Centro Cardiovascular' },
    ],
  },
  {
    id: "doctor-ana",
    name: "Dra. Ana Martínez",
    specialty: "Dermatología",
    email: "ana@medify.com",
    city: "Cali",
    country: "Colombia",
    yearsExperience: 6,
    about: "Dermatóloga especializada en estética y procedimientos.",
    consultationFee: 60,
    languages: ["Español"],
    availableWeekdays: [1, 2, 4, 5],
    timeSlots: ["09:00", "11:00", "14:00", "16:00"],
    imageUrl: "/ossa.jpg",
    servicios: [
      { tipo: 'online', precio: 70000, activo: true },
      { tipo: 'consultorio', precio: 80000, activo: true, direccionConsultorio: 'Centro dermatológico' },
    ],
  },
] as const;

export const appointmentTypes = [
  { id: 'online', name: 'Consulta Online', price: 40 },
  { id: 'domicilio', name: 'Consulta a Domicilio', price: 60 },
  { id: 'ecografia', name: 'Ecografía a Domicilio', price: 80 },
  { id: 'consultorio', name: 'Consultorio', price: 50 },
];

export const healthNews = [
  {
    id: "news-1",
    title: "Beneficios de la Dieta Mediterránea",
    summary: "Descubre cómo esta dieta puede mejorar tu salud cardiovascular y tu bienestar general.",
    content: "La dieta mediterránea se caracteriza por un alto consumo de vegetales, frutas, legumbres y aceite de oliva, y un moderado consumo de pescado y aves. Diversos estudios han demostrado que seguir este patrón alimenticio reduce significativamente el riesgo de enfermedades del corazón, mejora la función cognitiva y contribuye a una mayor longevidad. Es importante acompañarla con actividad física regular para maximizar sus beneficios.",
    imageUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=400",
    date: "25 Mar 2026",
  },
  {
    id: "news-2",
    title: "Importancia del Sueño para tu Sistema Inmunológico",
    summary: "Dormir las horas recomendadas es clave para mantener un sistema inmunológico fuerte.",
    content: "Dormir al menos 7-8 horas diarias no solo te ayuda a descansar, sino que permite a tu cuerpo regenerarse y fortalecer su sistema de defensa contra infecciones corporales y virus. La falta prolongada de sueño reduce la cantidad de anticuerpos y células que combaten las enfermedades en tu cuerpo, dejándote más vulnerable a resfriados y gripes.",
    imageUrl: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&q=80&w=400",
    date: "21 Mar 2026",
  },
  {
    id: "news-3",
    title: "Cómo Manejar el Estrés en el Trabajo",
    summary: "Técnicas sencilla para reducir la ansiedad y mejorar tu salud mental durante la jornada laboral.",
    content: "El estrés laboral constante puede desencadenar una serie de problemas de salud, desde dolores de cabeza y tensión muscular hasta problemas cardíacos a largo plazo. Aprender a tomar pausas activas, practicar la respiración profunda durante 5 minutos e implementar límites saludables entre la vida personal y laboral, son pequeños pasos que marcarán una gran diferencia en tu tranquilidad diaria.",
    imageUrl: "https://images.unsplash.com/photo-1493836512294-502baa1986e2?auto=format&fit=crop&q=80&w=400",
    date: "10 Mar 2026",
  },
];
