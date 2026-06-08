import { useState, useEffect } from 'react';
import { countryOptions, countryPhoneCodes } from './data/medicalData';
import { apiClient, PATIENT_TOKEN_KEY, PATIENT_EMAIL_KEY } from './api/apiClient';
import TermsAndConditions from './components/TermsAndConditions';
import PrivacyPolicy from './components/PrivacyPolicy';
import DataPolicy from './components/DataPolicy';
import ConsentimientoInformado from './components/ConsentimientoInformado';
import NotificacionSettings from './components/NotificacionSettings';
import { ConsentimientoModal } from './components/ConsentimientoModal';
import MedicalRecordForm from './components/MedicalRecordForm';

type Page = 'landing' | 'register' | 'login' | 'patient-portal' | 'admin-portal' | 'doctor-portal' | 'confirmar' | 'booking' | 'terms' | 'privacy' | 'news-detail' | 'validate-booking' | 'data-policy' | 'consentimiento' | 'booking-flow' | 'nosotros';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  specialtyId?: number;
  secondarySpecialty?: string;
  email: string;
  phone?: string;
  city: string;
  country: string;
  yearsExperience: number;
  about: string;
  consultationFee: string;
  languages: string[];
  availableWeekdays: number[];
  timeSlots: string[];
  imageUrl: string;
  activo: number;
  servicios: { tipo: string; precio: number; direccionConsultorio?: string; activo: boolean }[];
  matriculaNacionalFront?: string;
  matriculaNacionalBack?: string;
  matriculaProvincialFront?: string;
  matriculaProvincialBack?: string;
  documentoAdicional1?: string;
  documentoAdicional2?: string;
}

interface Patient {
  id: string;
  nombre_completo: string;
  documento_identidad: string;
  email: string;
  telefono?: string;
  fecha_nacimiento?: string;
  sexo?: string;
  estado_civil?: string;
  pais?: string;
  direccion?: string;
  contacto_emergencia?: string;
}

interface Appointment {
  id: number;
  patientId: number;
  doctorId: number;
  date: string;
  time: string;
  pathologySummary?: string;
  status: string;
  patientName: string;
  doctorName: string;
  address?: string;
}

const App = () => {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [currentPatient, setCurrentPatient] = useState<Patient | null>(null);
  const [currentDoctor, setCurrentDoctor] = useState<Doctor | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Booking states
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [appointmentReason, setAppointmentReason] = useState('');
  const [appointmentAddress, setAppointmentAddress] = useState('');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showConsentimiento, setShowConsentimiento] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showRegistrationSuccess, setShowRegistrationSuccess] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginErrorVisible, setLoginErrorVisible] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [doctorPortalTab, setDoctorPortalTab] = useState<'patients' | 'appointments' | 'settings'>('patients');
  const [patientPortalTab, setPatientPortalTab] = useState<'citas' | 'history' | 'images' | 'privacidad'>('citas');
  const [showDoctorLoginModal, setShowDoctorLoginModal] = useState(false);
  const [doctorEmail, setDoctorEmail] = useState('');
  const [adminTab, setAdminTab] = useState<'dashboard' | 'doctores' | 'pacientes' | 'citas' | 'reembolsos' | 'notificaciones'>('dashboard');
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [doctorLoginError, setDoctorLoginError] = useState('');
  const [adminLoginError, setAdminLoginError] = useState('');
  const [registerError, setRegisterError] = useState('');
  const [doctorForm, setDoctorForm] = useState({
    name: '', specialty: '', secondarySpecialty: '', email: '', phone: '', city: '', country: 'Colombia',
    yearsExperience: '', consultationFee: '', about: '', username: '', password: '', imageUrl: '',
    timezone: 'America/Bogota',
    matriculaNacionalFront: '', matriculaNacionalBack: '',
    matriculaProvincialFront: '', matriculaProvincialBack: '',
    documentoAdicional1: '', documentoAdicional2: '',
    servicios: [
      { tipo: 'online', precio: '', direccionConsultorio: '', direccionConsultorio2: '', activo: true },
      { tipo: 'consultorio', precio: '', direccionConsultorio: '', direccionConsultorio2: '', activo: false },
      { tipo: 'domicilio', precio: '', direccionConsultorio: '', direccionConsultorio2: '', activo: false }
    ]
  });
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const [showDoctorFormModal, setShowDoctorFormModal] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [newsCarouselIndex, setNewsCarouselIndex] = useState(0);
  const [specialtyFilter, setSpecialtyFilter] = useState('todas');

  const [pageViews, setPageViews] = useState(0);
  const [patientAppointments, setPatientAppointments] = useState<Appointment[]>([]);
  const [appointmentsWithHistory, setAppointmentsWithHistory] = useState<any[]>([]);
  const [selectedPatientHistory, setSelectedPatientHistory] = useState<any[]>([]);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState('');

  // Privacy Modales
  const [showPrivacyDataModal, setShowPrivacyDataModal] = useState(false);
  const [showPrivacyEditModal, setShowPrivacyEditModal] = useState(false);
  const [showPrivacyDeleteModal, setShowPrivacyDeleteModal] = useState(false);
  const [privacyEditForm, setPrivacyEditForm] = useState<any>({});
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [imageDescription, setImageDescription] = useState('');
  const [selectedImageFile, setSelectedImageFile] = useState('');
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', phone: '', docType: 'cc', document: '', birthDate: '', country: 'Colombia', sexo: '', estadoCivil: '', contactoEmergencia: '', password: '', confirmPassword: '' });
  const [adminSearchTerm, setAdminSearchTerm] = useState('');
  const [adminFilterStatus, setAdminFilterStatus] = useState('todos');
  const [adminFilterDoctor, setAdminFilterDoctor] = useState('todos');
  const [adminFilterDateStart, setAdminFilterDateStart] = useState('');
  const [adminFilterDateEnd, setAdminFilterDateEnd] = useState('');
  const [selectedAdminPatient, setSelectedAdminPatient] = useState<Patient | null>(null);
  const [selectedAdminAppointment, setSelectedAdminAppointment] = useState<Appointment | null>(null);
  const [showEditPatientForm, setShowEditPatientForm] = useState(false);
  const [editPatientData, setEditPatientData] = useState<any>(null);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);
  const [appointmentClinicalData, setAppointmentClinicalData] = useState<any>(null);
  const [showPatientHistoryModal, setShowPatientHistoryModal] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [patientHistoryLoading, setPatientHistoryLoading] = useState(false);
  const [patientHistoryData, setPatientHistoryData] = useState<any[]>([]);
  const [pendingRegisterData, setPendingRegisterData] = useState<any>(null);
  const [selectedNews, setSelectedNews] = useState<any>(null);
  const [notifSelectedDoctorId, setNotifSelectedDoctorId] = useState<number | null>(null);
  const [clinicalRecord, setClinicalRecord] = useState<any>(null);
  const [previewFichaId, setPreviewFichaId] = useState<number | null>(null);
  const [bookingEmail, setBookingEmail] = useState('');
  const [bookingPassword, setBookingPassword] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [selectedHistoryModal, setSelectedHistoryModal] = useState<any>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedCancelAppointment, setSelectedCancelAppointment] = useState<any>(null);
  const [pendingProposals, setPendingProposals] = useState<any[]>([]);
  const [adminSelectedAppointment, setAdminSelectedAppointment] = useState<any>(null);
  const [paymentGateway, setPaymentGateway] = useState<string>('stripe');
  const [paymentApiKey, setPaymentApiKey] = useState('');
  const [paymentSecretKey, setPaymentSecretKey] = useState('');
  const [paymentTestMode, setPaymentTestMode] = useState(true);

  // Booking Flow states
  const [bookingStep, setBookingStep] = useState<'specialty' | 'doctor' | 'datetime' | 'summary' | 'payment' | 'confirmation' | 'patient-login'>('patient-login');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('');
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [selectedBookingDoctor, setSelectedBookingDoctor] = useState<Doctor | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [cancellationAccepted, setCancellationAccepted] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [pendingAppointments, setPendingAppointments] = useState<Appointment[]>([]);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showProposeDateModal, setShowProposeDateModal] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [proposedDate, setProposedDate] = useState('');
  const [proposedTime, setProposedTime] = useState('');
  const [selectedAppointmentType, setSelectedAppointmentType] = useState<string>('online');
  const [selectedAddress, setSelectedAddress] = useState<string>('');
  const [bookingSymptoms, setBookingSymptoms] = useState('');

  // Load data from API
  useEffect(() => {
    const loadWithErrorHandling = async () => {
      try {
        await loadInitialData();
      } catch (e) {
        console.error('Error loading initial data:', e);
        setDoctors([]);
        setPatients([]);
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    };
    loadWithErrorHandling();
  }, []);

  const loadInitialData = async () => {
    try {
      const views = localStorage.getItem('draOssa_page_views');
      setPageViews(views ? parseInt(views, 10) : 0);
      localStorage.setItem('draOssa_page_views', String((views ? parseInt(views, 10) : 0) + 1));

      // Load doctors from API
      try {
        const doctorsData = await apiClient.get('/doctores');
        setDoctors(doctorsData);
      } catch (e) {
        console.error('Error loading doctors:', e);
        setDoctors([]);
      }

      // Load news from API
      try {
        const newsData = await apiClient.get('/noticias');
        setNews(newsData);
      } catch (e) {
        setNews([]);
      }

      // Load patients from API
      try {
        const patientsData = await apiClient.get('/pacientes');
        console.log('Patients data received:', JSON.stringify(patientsData.slice(0, 3)));
        console.log('First patient fields:', Object.keys(patientsData[0] || {}));
        setPatients(patientsData);
      } catch (e) {
        console.error('Error loading patients:', e);
        setPatients([]);
      }

      // Load all appointments from API (for admin)
      try {
        const appointmentsData = await apiClient.get('/citas');
        setAppointments(appointmentsData);
      } catch (e) {
        console.error('Error loading appointments:', e);
        setAppointments([]);
      }

       // Load patient session if token exists
       const savedPatientEmail = localStorage.getItem(PATIENT_EMAIL_KEY);
       const savedToken = localStorage.getItem(PATIENT_TOKEN_KEY);

       if (savedPatientEmail && savedToken) {
         try {
           const patientData = await apiClient.get(`/pacientes?email=${encodeURIComponent(savedPatientEmail)}`, true);
           if (patientData.length > 0) {
             setCurrentPatient(patientData[0]);
             const appts = await apiClient.get(`/pacientes/${patientData[0].id}/citas`, true);
             setPatientAppointments(appts);
             const apptsHistory = await apiClient.get(`/pacientes/${patientData[0].id}/citas-con-historia`, true);
             setAppointmentsWithHistory(apptsHistory);
             try {
               const proposals = await apiClient.get(`/pacientes/${patientData[0].id}/propuestas-pendientes`, true);
               setPendingProposals(proposals);
             } catch (proposalError) {
               console.log('Error loading proposals (non-critical):', proposalError);
               setPendingProposals([]);
             }
           }
         } catch (e) {
           console.error('Error loading patient data:', e);
           apiClient.clearPatientAuth();
         }
       }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const exportAppointmentsToExcel = (filteredData: any[]) => {
    const headers = ['Ref', 'Paciente', 'Doctor', 'Fecha', 'Hora', 'Estado', 'Monto Pago', 'Tipo Cita'];
    const csvContent = [
      headers.join(','),
      ...filteredData.map(apt => [
        `#${apt.id}`,
        `"${apt.patientName}"`,
        `"${apt.doctorName}"`,
        apt.date,
        apt.time,
        apt.status,
        apt.paymentAmount || 0,
        apt.appointmentType
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `reporte_citas_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLogin = async (email: string, pass: string) => {
    setLoginError('');
    setLoginErrorVisible(false);
    try {
      const response = await apiClient.post('/auth/patient/login', { email, password: pass });
      if (response && response.id) {
        setCurrentPatient(response);
        apiClient.setPatientAuth(response.email, response.token);

        setShowLoginModal(false);
        setLoginEmail('');
        setLoginPassword('');
        setLoginError('');

        try {
          const appts = await apiClient.get(`/pacientes/${response.id}/citas`, true);
          setPatientAppointments(appts);
          const apptsHistory = await apiClient.get(`/pacientes/${response.id}/citas-con-historia`, true);
          setAppointmentsWithHistory(apptsHistory);
          const proposals = await apiClient.get(`/pacientes/${response.id}/propuestas-pendientes`, true);
          setPendingProposals(proposals);
        } catch (apptsError: any) {
          console.error('Error cargando citas:', apptsError);
          setPatientAppointments([]);
        }

        setCurrentPage('patient-portal');
      }
    } catch (error: any) {
      console.log('Login failed with error:', error.message);
      setLoginError('Error: correo o contraseña incorrectos');
      setLoginErrorVisible(true);
    }
  };

  const [doctorPassword, setDoctorPassword] = useState('');

  const handleDoctorLogin = async () => {
    setDoctorLoginError('');
    
    if (!doctorEmail.trim() || !doctorPassword.trim()) {
      setDoctorLoginError('El usuario y la contraseña son requeridos');
      return;
    }

    try {
      const data = await apiClient.post('/doctores/login', { username: doctorEmail, password: doctorPassword });
      if (data.token) {
        apiClient.setDoctorAuth(data.token);
      }
      let doctorSpecialtyId = 1;
      try {
        const doctorsData = await apiClient.get('/doctores');
        const myDoctor = doctorsData.find((d: any) => d.id === data.id);
        if (myDoctor && myDoctor.especialidad_id) {
          doctorSpecialtyId = myDoctor.especialidad_id;
        }
      } catch (e) {
        console.log('Error obteniendo doctor completo');
      }

      setCurrentDoctor({
        id: data.id,
        name: data.name,
        specialty: data.specialty,
        specialtyId: doctorSpecialtyId,
        email: data.email,
        city: '',
        country: '',
        yearsExperience: 0,
        about: '',
        consultationFee: '0',
        languages: [],
        availableWeekdays: [],
        timeSlots: [],
        imageUrl: '',
        activo: 1
      });
      setShowDoctorLoginModal(false);
      setDoctorEmail('');
      setDoctorPassword('');
      
      try {
        const appointmentsData = await apiClient.get('/citas');
        setAppointments(appointmentsData);
      } catch (e) {
        console.error('Error loading appointments on doctor login:', e);
      }

      setCurrentPage('doctor-portal');
    } catch (error: any) {
      setDoctorLoginError(error.message || 'Credenciales incorrectas');
    }
  };

  const handleAdminLogin = (password: string) => {
    setAdminLoginError('');
    if (password === 'Admin123!') {
      setIsAdmin(true);
      setShowAdminModal(false);
      setAdminPassword('');
      setCurrentPage('admin-portal');
    } else {
      setAdminLoginError('Contraseña incorrecta');
    }
  };

  const handleRegister = async (patientData: any) => {
    try {
      setRegisterError('');
      const { confirmPassword, ...dataToSend } = patientData;
      dataToSend.consentimiento = {
        tipo: 'registro',
        version: '1.0',
        texto: 'Consentimiento informado para tratamiento de datos personales y de salud',
      };
      const newPatient = await apiClient.post('/pacientes', dataToSend);
      setCurrentPatient(newPatient);
      localStorage.setItem('draOssa_patient_email', newPatient.email);
      setPatients([...patients, newPatient]);
      setShowRegistrationSuccess(true);
    } catch (error: any) {
      setRegisterError(error.message || 'Error al registrar paciente');
    }
  };

  const handleAcceptConsentAndRegister = async () => {
    setConsentChecked(true);
    setShowConsentimiento(false);
    if (pendingRegisterData) {
      await handleRegister(pendingRegisterData);
      setPendingRegisterData(null);
    }
  };

  const handleValidateBookingEmail = async () => {
    setBookingError('');

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!bookingEmail || !emailRegex.test(bookingEmail)) {
      setBookingError('Por favor ingresa un correo electrónico válido');
      return;
    }

    if (!bookingPassword) {
      setBookingError('Por favor ingresa tu contraseña');
      return;
    }

    try {
      // Usar el endpoint de login del backend que maneja la verificación de contraseña
      const response = await apiClient.post('/auth/patient/login', {
        email: bookingEmail,
        password: bookingPassword
      });

      const patient = response;
      setCurrentPatient(patient);
      apiClient.setPatientAuth(patient.email, patient.token);
      setCurrentPage('booking');
    } catch (error: any) {
      console.error('Error en login:', error);
      if (error.status === 401) {
        setBookingError(error.message || 'Error: correo o contraseña incorrectos');
      } else if (error.status === 400) {
        setBookingError(error.message || 'Datos incompletos para iniciar sesión');
      } else if (!error.status) {
        // Error de red o de conexión
        setBookingError('Error de conexión. Por favor verifica tu internet e intenta de nuevo');
      } else {
        // Error del servidor (500, etc.)
        setBookingError(error.message || 'Error del servidor. Por favor intenta de nuevo más tarde');
      }
    }
  };

  const handlePatientLoginForBooking = async () => {
    setBookingError('');

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!bookingEmail || !emailRegex.test(bookingEmail)) {
      setBookingError('Por favor ingresa un correo electrónico válido');
      return;
    }

    if (!bookingPassword) {
      setBookingError('Por favor ingresa tu contraseña');
      return;
    }

    try {
      // Usar el endpoint de login del backend que maneja la verificación de contraseña
      const response = await apiClient.post('/auth/patient/login', {
        email: bookingEmail,
        password: bookingPassword
      });

      const patient = response;
      setCurrentPatient(patient);
      apiClient.setPatientAuth(patient.email, patient.token);
      // Avanzar al siguiente paso en el flujo de reserva (especialidad)
      setBookingStep('specialty');
      // Limpiar los campos de entrada por seguridad
      setBookingEmail('');
      setBookingPassword('');
    } catch (error: any) {
      console.error('Error en login para reserva:', error);
      if (error.status === 401) {
        setBookingError(error.message || 'Error: correo o contraseña incorrectos');
      } else if (error.status === 400) {
        setBookingError(error.message || 'Datos incompletos para iniciar sesión');
      } else if (!error.status) {
        // Error de red o de conexión
        setBookingError('Error de conexión. Por favor verifica tu internet e intenta de nuevo');
      } else {
        // Error del servidor (500, etc.)
        setBookingError(error.message || 'Error del servidor. Por favor intenta de nuevo más tarde');
      }
    }
  };

  const renderValidateBooking = () => (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white py-12">
      <div className="mx-auto max-w-md px-4">
        <button onClick={() => { setCurrentPage('landing'); setBookingEmail(''); setBookingPassword(''); setBookingError(''); }} className="text-emerald-600 hover:text-emerald-700 font-medium mb-4">
          ← Volver al inicio
        </button>
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="text-center mb-6">
            <span className="text-5xl">📅</span>
            <h2 className="mt-4 text-2xl font-bold text-gray-900">Agendar una Cita</h2>
            <p className="mt-2 text-gray-600">Ingresa tus credenciales para continuar</p>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Correo electrónico</label>
              <input
                type="email"
                value={bookingEmail}
                onChange={e => { setBookingEmail(e.target.value); setBookingError(''); }}
                className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500"
                placeholder="tucorreo@ejemplo.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Contraseña</label>
              <input
                type="password"
                value={bookingPassword}
                onChange={e => { setBookingPassword(e.target.value); setBookingError(''); }}
                className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500"
                placeholder="••••••••"
              />
            </div>
            {bookingError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-red-600">{bookingError}</p>
              </div>
            )}
            <button onClick={handleValidateBookingEmail} className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition">
              Continuar
            </button>
            <div className="text-center">
              <p className="text-sm text-gray-500">¿No tienes cuenta?</p>
              <button onClick={() => { setCurrentPage('register'); setBookingEmail(''); setBookingPassword(''); setBookingError(''); }} className="mt-2 text-emerald-600 font-medium">Regístrate aquí</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const handleCreateDoctor = async () => {
    if (!doctorForm.name || !doctorForm.specialty) {
      alert('Por favor complete el nombre y la especialidad');
      return;
    }

    try {
      const serviciosActivos = doctorForm.servicios
        .filter(s => s.activo && s.precio)
        .map(s => ({
          tipo: s.tipo,
          precio: s.precio,
          direccionConsultorio: s.direccionConsultorio || null,
          direccionConsultorio2: s.direccionConsultorio2 || null,
          activo: true
        }));

      const doctorData = {
        name: doctorForm.name,
        specialty: doctorForm.specialty,
        secondarySpecialty: doctorForm.secondarySpecialty || null,
        email: doctorForm.email || null,
        phone: doctorForm.phone || null,
        city: doctorForm.city || 'Bogotá',
        country: doctorForm.country || 'Colombia',
        yearsExperience: parseInt(String(doctorForm.yearsExperience)) || 0,
        consultationFee: doctorForm.consultationFee || '0',
        about: doctorForm.about || '',
        username: doctorForm.username || null,
        password: doctorForm.password || null,
        imageUrl: doctorForm.imageUrl || '/doctor-valeria.svg',
        timezone: doctorForm.timezone || 'America/Bogota',
        matriculaNacionalFront: doctorForm.matriculaNacionalFront || null,
        matriculaNacionalBack: doctorForm.matriculaNacionalBack || null,
        matriculaProvincialFront: doctorForm.matriculaProvincialFront || null,
        matriculaProvincialBack: doctorForm.matriculaProvincialBack || null,
        documentoAdicional1: doctorForm.documentoAdicional1 || null,
        documentoAdicional2: doctorForm.documentoAdicional2 || null,
        availableWeekdays: [1, 2, 3, 4, 5],
        timeSlots: ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00'],
        languages: ['Español'],
        activo: 1,
        servicios: serviciosActivos
      };

      console.log('Doctor data being sent:', JSON.stringify(doctorData, null, 2));

      if (editingDoctorId) {
        const doctorId = parseInt(String(editingDoctorId));
        const updatedDoctor = await apiClient.put(`/doctores/${doctorId}`, doctorData);
        setDoctors(doctors.map(d => d.id === editingDoctorId ? updatedDoctor : d));
        alert('Médico actualizado exitosamente');
      } else {
        if (!doctorData.password) {
          alert('La contraseña es obligatoria para crear un médico');
          return;
        }
        const newDoctor = await apiClient.post('/doctores', doctorData);
        setDoctors([...doctors, newDoctor]);
        alert('Médico creado exitosamente');
      }

      setShowDoctorFormModal(false);
      setEditingDoctorId(null);
      setDoctorForm({
        name: '', specialty: '', secondarySpecialty: '', email: '', phone: '', city: '', country: 'Colombia', yearsExperience: '', consultationFee: '', about: '', username: '', password: '', imageUrl: '',
        timezone: 'America/Bogota',
        matriculaNacionalFront: '', matriculaNacionalBack: '',
        matriculaProvincialFront: '', matriculaProvincialBack: '',
        documentoAdicional1: '', documentoAdicional2: '',
        servicios: [
          { tipo: 'online', precio: '', direccionConsultorio: '', direccionConsultorio2: '', activo: true },
          { tipo: 'consultorio', precio: '', direccionConsultorio: '', direccionConsultorio2: '', activo: false },
          { tipo: 'domicilio', precio: '', direccionConsultorio: '', direccionConsultorio2: '', activo: false }
        ]
      });
    } catch (error: any) {
      console.error('Error al guardar médico:', error);
      console.error('Error response:', error.response);
      console.error('Error status:', error.response?.status);
      console.error('Error data:', error.response?.data);
      alert('Error al guardar el médico: ' + (error.response?.data?.error || error.response?.data?.message || error.message || 'Error desconocido'));
    }
  };

  const getAvailableSlots = (doctor: Doctor, date: string) => {
    if (!date || !doctor || !doctor.timeSlots) return [];
    const dayOfWeek = new Date(date).getDay();
    if (!doctor.availableWeekdays.includes(dayOfWeek)) return [];
    return doctor.timeSlots;
  };

  const handleBookAppointment = async () => {
    if (!selectedDoctor || !selectedDate || !selectedTime || !selectedType || !currentPatient) {
      alert('Por favor complete todos los campos');
      return;
    }

    try {
      await apiClient.post('/citas', {
        patientId: currentPatient.id,
        doctorId: selectedDoctor.id,
        date: selectedDate,
        time: selectedTime,
        pathologySummary: appointmentReason,
        appointmentType: selectedType,
        address: selectedType === 'domicilio' ? appointmentAddress : undefined,
        paymentMethod: 'card'
      });

      setShowSuccessModal(true);
      setSelectedDoctor(null);
      setSelectedDate('');
      setSelectedTime('');
      setSelectedType('');
      setAppointmentReason('');
      setAppointmentAddress('');
    } catch (error: any) {
      alert(error.message || 'Error al agendar la cita');
    }
  };

  const fileToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleUploadImage = async () => {
    if (!selectedImageFile || !currentPatient) return;
    // Image upload would go here
    setUploadModalOpen(false);
  };

  const handleDownloadPDF = async () => {
    if (!currentPatient || appointmentsWithHistory.length === 0) {
      alert('No hay datos de historia clínica disponibles para generar el PDF.');
      return;
    }

    try {
      const { jsPDF } = await import('jspdf');
      await import('jspdf-autotable');
      const doc = new jsPDF();

      // Colors
      const emerald = [16, 185, 129];
      const emeraldDark = [5, 150, 105];
      const gray50 = [249, 250, 251];
      const gray600 = [75, 85, 99];
      const gray900 = [17, 24, 39];

      let yPos = 50;

      // Header bar
      doc.setFillColor(...emerald);
      doc.rect(0, 0, 210, 40, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(255, 255, 255);
      doc.text('Historia Clínica', 14, 18);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text('Medify_Med - Telemedicina', 14, 26);
      doc.text(`Generado: ${new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}`, 14, 33);
      doc.setFontSize(8);
      doc.text('Documento confidencial - Uso exclusivo del paciente', 14, 38);

      // Patient Info
      yPos = 48;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(...emeraldDark);
      doc.text('Datos del Paciente', 14, yPos);
      doc.setLineWidth(0.5);
      doc.setDrawColor(...emerald);
      doc.line(14, yPos + 1, 196, yPos + 1);
      yPos += 8;

      const patientName = currentPatient.nombre_completo || currentPatient.fullName || '';
      const patientEmail = currentPatient.email || '';
      const patientPhone = currentPatient.telefono || currentPatient.phone || '';
      const patientDoc = currentPatient.documento_identidad || '';

      const patientFields = [
        ['Nombre:', patientName],
        ['Email:', patientEmail],
        ['Teléfono:', patientPhone],
        ['Documento:', patientDoc],
      ];

      patientFields.forEach(([label, value]) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(...gray600);
        doc.text(label, 14, yPos);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...gray900);
        doc.text(String(value), 50, yPos);
        yPos += 6;
      });

      // Medical History
      yPos += 6;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(...emeraldDark);
      doc.text('Historial de Consultas', 14, yPos);
      doc.line(14, yPos + 1, 196, yPos + 1);
      yPos += 10;

      const sortedAppointments = [...appointmentsWithHistory].sort((a, b) => (b.id as number) - (a.id as number));

      sortedAppointments.forEach((apt, index) => {
        if (yPos > 240) {
          doc.addPage();
          yPos = 20;
        }

        // Consultation header
        doc.setFillColor(...gray50);
        doc.roundedRect(14, yPos - 4, 182, 10, 2, 2, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(...emeraldDark);
        doc.text(`Consulta #${apt.id}`, 16, yPos + 2);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(...gray600);
        const doctorInfo = `${apt.doctorName}${apt.doctorSpecialty ? ' - ' + apt.doctorSpecialty : ''}`;
        doc.text(`${apt.date} ${apt.time} | ${doctorInfo}`, 100, yPos + 2);
        yPos += 10;

        const fields: { label: string; value: string | null }[] = [
          { label: 'Motivo de Consulta', value: apt.historyReason },
          { label: 'Tiempo de Evolución', value: apt.historyEvolution },
          { label: 'Síntomas Principales', value: apt.historySymptoms },
          { label: 'Antecedentes Patológicos', value: apt.historyPathological },
          { label: 'Antecedentes Familiares', value: apt.historyFamily },
          { label: 'Medicamentos Actuales', value: apt.historyCurrentMeds },
          { label: 'Automedicación', value: apt.historySelfMedication },
          { label: 'Hallazgos Relevantes', value: apt.historyFindings },
          { label: 'Diagnóstico Presuntivo', value: apt.historyDiagnosis },
          { label: 'Diagnóstico Diferencial', value: apt.historyDifferential },
          { label: 'Estudios Solicitados', value: apt.historyStudies },
          { label: 'Tratamiento Indicado', value: apt.historyTreatment },
          { label: 'Medicación Recetada', value: apt.historyPrescribed },
          { label: 'Recomendaciones', value: apt.historyRecommendations },
          { label: 'Seguimiento', value: apt.historyFollowUp },
        ];

        fields.forEach(field => {
          if (field.value) {
            if (yPos > 260) {
              doc.addPage();
              yPos = 20;
            }
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8);
            doc.setTextColor(...gray600);
            doc.text(`${field.label}:`, 16, yPos);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...gray900);
            const lines = doc.splitTextToSize(String(field.value), 150);
            doc.text(lines, 16, yPos + 4);
            yPos += 4 + (lines.length * 4);
          }
        });

        // Vital Signs
        const vitals: { label: string; value: string | null }[] = [
          { label: 'P/A', value: (apt.historyPaSystolic && apt.historyPaDiastolic) ? `${apt.historyPaSystolic}/${apt.historyPaDiastolic}` : null },
          { label: 'FC', value: apt.historyHeartRate ? `${apt.historyHeartRate} lpm` : null },
          { label: 'Temp', value: apt.historyTemperature ? `${apt.historyTemperature}°C` : null },
          { label: 'SpO2', value: apt.historyO2Saturation ? `${apt.historyO2Saturation}%` : null },
        ];

        const hasVitals = vitals.some(v => v.value);
        if (hasVitals) {
          if (yPos > 250) {
            doc.addPage();
            yPos = 20;
          }
          doc.setFillColor(236, 253, 245);
          doc.roundedRect(16, yPos - 4, 178, 10, 1, 1, 'F');
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7);
          doc.setTextColor(...emeraldDark);
          let vitalX = 20;
          vitals.forEach(v => {
            if (v.value) {
              doc.text(`${v.label}: ${v.value}`, vitalX, yPos + 2);
              vitalX += 45;
            }
          });
          yPos += 12;
        }

        if (index < sortedAppointments.length - 1) {
          yPos += 2;
          doc.setLineWidth(0.3);
          doc.setDrawColor(200, 200, 200);
          doc.line(14, yPos, 196, yPos);
          yPos += 6;
        }
      });

      // Footer on all pages
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(150, 150, 150);
        doc.text('Medify_Med - Documento generado electrónicamente', 14, 285);
        doc.text(`Página ${i} de ${totalPages}`, 150, 285);
      }

      const fileName = `Historia_Clinica_${patientName || 'Paciente'}_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
    } catch (error) {
      console.error('Error generando PDF:', error);
      alert('Error al generar el PDF. Por favor, intenta de nuevo.');
    }
  };

  const handleDeleteAccount = () => {
    if (confirm('¿Está seguro de eliminar su cuenta?')) {
      setPatients(patients.filter(p => p.id !== currentPatient?.id));
      setCurrentPatient(null);
      apiClient.clearPatientAuth();
      setCurrentPage('landing');
    }
  };

  const handlePrivacyDelete = async () => {
    if (!currentPatient) return;
    try {
      await apiClient.post(`/pacientes/${currentPatient.id}/solicitar-baja`, { motivo: 'Solicitud de supresión vía portal (Derechos ARCO)' });
      setShowPrivacyDeleteModal(false);
      setCurrentPatient(null);
      apiClient.clearPatientAuth();
      setCurrentPage('landing');
      alert('Tu solicitud ha sido registrada. Tu cuenta ha sido desactivada y los datos serán eliminados definitivamente en el plazo de 48 horas.');
    } catch (error) {
      alert('Error al solicitar la eliminación de cuenta.');
    }
  };

  const handlePrivacyEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPatient) return;
    try {
      await apiClient.put(`/pacientes/${currentPatient.id}`, {
        fullName: privacyEditForm.nombre_completo,
        email: privacyEditForm.email,
        phone: privacyEditForm.telefono,
        direccion: privacyEditForm.direccion,
        documentId: privacyEditForm.documento_identidad
      });
      setCurrentPatient({ ...currentPatient, ...privacyEditForm });
      setShowPrivacyEditModal(false);
      alert('Datos actualizados correctamente.');
    } catch (error) {
      alert('Error al actualizar los datos. Asegúrate de llenar los campos obligatorios.');
    }
  };

  // RENDER FUNCTIONS
  const renderHeader = () => (
    <header className="bg-white shadow-sm sticky top-0 z-40">
      <nav className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏥</span>
          <span className="text-xl font-bold text-emerald-700">Medify_Med</span>
        </div>
        <div className="hidden md:flex items-center gap-4">
            <button onClick={() => { setCurrentPage('nosotros'); setShowMobileMenu(false); }} className="text-gray-500 hover:text-emerald-600 font-medium transition">
              Nosotros
            </button>
          <button onClick={() => { setCurrentPage('register'); setShowMobileMenu(false); }} className="text-gray-600 hover:text-emerald-600 font-medium transition">
            Registrarse
          </button>
          <button onClick={() => { setCurrentPage('login'); setShowMobileMenu(false); }} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition">
            Soy Paciente
          </button>
          <div className="w-px h-6 bg-gray-300 mx-2"></div>
          <button onClick={() => { setCurrentPage('doctor-portal'); setShowMobileMenu(false); }} className="text-gray-500 hover:text-emerald-600 font-medium transition">
            Portal Médico
          </button>
          <button onClick={() => { setCurrentPage('admin-portal'); setShowMobileMenu(false); }} className="text-gray-500 hover:text-emerald-600 font-medium transition">
            Admin
          </button>
        </div>
        <div className="md:hidden flex items-center gap-2">
          <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="p-2 text-gray-600 hover:text-emerald-600 transition">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {showMobileMenu ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>
      {showMobileMenu && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg animate-in">
          <div className="px-4 py-3 space-y-2">
            <button onClick={() => { setCurrentPage('nosotros'); setShowMobileMenu(false); }} className="block w-full text-left px-4 py-3 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl font-medium transition">
              Nosotros
            </button>
            <button onClick={() => { setCurrentPage('register'); setShowMobileMenu(false); }} className="block w-full text-left px-4 py-3 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl font-medium transition">
              Registrarse
            </button>
            <button onClick={() => { setCurrentPage('login'); setShowMobileMenu(false); }} className="block w-full text-left px-4 py-3 text-emerald-600 bg-emerald-50 rounded-xl font-bold transition">
              Soy Paciente — Iniciar Sesión
            </button>
            <div className="border-t border-gray-100 my-2"></div>
            <button onClick={() => { setCurrentPage('doctor-portal'); setShowMobileMenu(false); }} className="block w-full text-left px-4 py-3 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl font-medium transition">
              Portal Médico
            </button>
            <button onClick={() => { setCurrentPage('admin-portal'); setShowMobileMenu(false); }} className="block w-full text-left px-4 py-3 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl font-medium transition">
              Admin
            </button>
          </div>
        </div>
      )}
    </header>
  );

  const renderLanding = () => (
    <div className="min-h-screen bg-slate-50">
      {renderHeader()}

      <main className="animate-in">
        {/* HERO - Fondo con gradiente verde */}
        <section className="relative bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-800 py-24 px-4 overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1cmwoI2dyaWQpIj48cGF0dGVybiBwb2ludHM9IjAsMCA2MCwwIDYwLDYwIDAsNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMSUiIHN0cm9rZS1vcGFjaXR5PSIwLjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20"></div>
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl"></div>

          <div className="relative max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
              <span className="text-white text-sm font-medium">🏥 Plataforma médica certificada</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Tu salud,<br className="sm:hidden" />
              <span className="text-emerald-200">simplificada</span>
            </h1>
            <p className="text-lg sm:text-xl text-emerald-100 max-w-2xl mx-auto mb-10 leading-relaxed">
              Agenda citas con médicos especializados de forma rápida y segura. Paga online, confirma al instante.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
               <button onClick={() => { setCurrentPage('booking-flow'); setBookingStep(currentPatient ? 'specialty' : 'patient-login'); }} className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-2xl hover:shadow-xl transition-all hover:-translate-y-1 active:scale-95">
                 Agendar mi cita
              </button>
              <button onClick={() => setCurrentPage('login')} className="px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-xl hover:bg-white/10 transition-all hover:-translate-y-1 active:scale-95">
                Ya tengo cuenta
              </button>
            </div>
          </div>
        </section>

        {/* CONTADORES - Fondo blanco con sombra */}
        <section className="relative -mt-8 mx-4">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 max-w-5xl mx-auto">
            <div className="grid grid-cols-3 gap-6 text-center">
              <div className="group">
                <p className="text-4xl sm:text-5xl font-extrabold text-emerald-600 mb-1 group-hover:scale-105 transition-transform">{doctors?.length || 0}</p>
                <p className="text-sm text-gray-500 font-medium">Médicos</p>
              </div>
              <div className="group border-l border-r border-gray-100">
                <p className="text-4xl sm:text-5xl font-extrabold text-emerald-600 mb-1 group-hover:scale-105 transition-transform">{patients?.length || 0}</p>
                <p className="text-sm text-gray-500 font-medium">Pacientes</p>
              </div>
              <div className="group">
                <p className="text-4xl sm:text-5xl font-extrabold text-emerald-600 mb-1 group-hover:scale-105 transition-transform">{appointments?.length > 0 ? appointments.length : (pageViews || 0)}</p>
                <p className="text-sm text-gray-500 font-medium">Citas</p>
              </div>
            </div>
          </div>
        </section>

        {/* CÓMO FUNCIONA - Fondo blanco */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-emerald-600 text-sm font-semibold uppercase tracking-wider">Proceso simple</span>
              <h2 className="text-3xl font-bold text-gray-900 mt-2">¿Cómo funciona?</h2>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              <div className="relative bg-gradient-to-br from-slate-50 to-white rounded-2xl p-6 border border-gray-100 hover:border-emerald-200 hover:shadow-lg transition-all group">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 text-2xl font-bold mb-5 group-hover:scale-110 transition-transform">1</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Regístrate</h3>
                <p className="text-gray-600 text-sm leading-relaxed">Crea tu cuenta en minutos. Solo necesitas tu correo y algunos datos básicos.</p>
              </div>
              <div className="relative bg-gradient-to-br from-slate-50 to-white rounded-2xl p-6 border border-gray-100 hover:border-emerald-200 hover:shadow-lg transition-all group">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 text-2xl font-bold mb-5 group-hover:scale-110 transition-transform">2</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Elige tu médico</h3>
                <p className="text-gray-600 text-sm leading-relaxed">Busca por especialidad, revisa disponibilidad y selecciona el profesional que prefieras.</p>
              </div>
              <div className="relative bg-gradient-to-br from-slate-50 to-white rounded-2xl p-6 border border-gray-100 hover:border-emerald-200 hover:shadow-lg transition-all group">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 text-2xl font-bold mb-5 group-hover:scale-110 transition-transform">3</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Paga y confirma</h3>
                <p className="text-gray-600 text-sm leading-relaxed">Realiza el pago de forma segura. Tu médico aprobará la cita y recibirás la confirmación.</p>
              </div>
            </div>
          </div>
        </section>

        {/* POR QUÉ ELEGIRNOS - Fondo gris claro */}
        <section className="py-16 px-4 bg-slate-100">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-emerald-600 text-sm font-semibold uppercase tracking-wider">Beneficios</span>
              <h2 className="text-3xl font-bold text-gray-900 mt-2">¿Por qué elegir Medify_Med?</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-emerald-200 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">⚡</div>
                <h3 className="font-bold text-gray-900 mb-2">Agendamiento rápido</h3>
                <p className="text-sm text-gray-600">Agenda tu cita en minutos, sin llamadas ni esperas.</p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-emerald-200 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">🔒</div>
                <h3 className="font-bold text-gray-900 mb-2">Pago seguro</h3>
                <p className="text-sm text-gray-600">Pagos 100% seguros con múltiples opciones.</p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-emerald-200 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">✓</div>
                <h3 className="font-bold text-gray-900 mb-2">Médicos verificados</h3>
                <p className="text-sm text-gray-600">Todos nuestros profesionales están certificados.</p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-emerald-200 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">🔔</div>
                <h3 className="font-bold text-gray-900 mb-2">Notificaciones</h3>
                <p className="text-sm text-gray-600">Recibe recordatorios por email y WhatsApp.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ESPECIALIDADES - Fondo verde con gradiente */}
        <section className="py-20 px-4 bg-gradient-to-br from-emerald-600 to-emerald-700">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-10">
              <span className="text-emerald-200 text-sm font-semibold uppercase tracking-wider">Categorías</span>
              <h2 className="text-3xl font-bold text-white mt-2">Especialidades disponibles</h2>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-3">
              {[
                { nombre: 'Medicina Familiar', icono: '👨‍👩‍👧‍👦' },
                { nombre: 'Medicina General', icono: '🩺' },
                { nombre: 'Pediatría', icono: '👶' },
                { nombre: 'Cardiología', icono: '❤️' },
                { nombre: 'Dermatología', icono: '🧴' },
                { nombre: 'Psiquiatría', icono: '🧠' },
                { nombre: 'Psicología', icono: '💭' },
                { nombre: 'Ortopedia', icono: '🦴' },
                { nombre: 'Otorrino', icono: '👂' },
                { nombre: 'Oftalmología', icono: '👁️' },
                { nombre: 'Urología', icono: '💧' },
                { nombre: 'Gastro', icono: '🔬' },
                { nombre: 'Endocrino', icono: '🧪' },
                { nombre: 'Neurología', icono: '⚡' },
                { nombre: 'Nutrición', icono: '🥗' },
                { nombre: 'Fisiatría', icono: '💪' },
                { nombre: 'Med. Interna', icono: '📋' },
                { nombre: 'Neumología', icono: '🫁' },
                { nombre: 'Reumatología', icono: '🦾' },
                { nombre: 'Oncología', icono: '🎗️' },
                { nombre: 'Nefrología', icono: '🫘' },
                { nombre: 'Geriatría', icono: '👴' },
                { nombre: 'Ginecología', icono: '♀️' },
                { nombre: 'Ecografía', icono: '📺' },
                { nombre: 'Hematología', icono: '🩸' },
                { nombre: 'Infectología', icono: '🦠' },
              ].map((spec) => (
                <button key={spec.nombre} onClick={() => { setCurrentPage('booking-flow'); setBookingStep(currentPatient ? 'specialty' : 'patient-login'); }} className="bg-white/15 backdrop-blur-sm hover:bg-white/25 rounded-xl p-4 text-center transition-all hover:scale-105 flex flex-col items-center gap-2 min-h-[100px] border border-white/20">
                  <span className="text-3xl">{spec.icono}</span>
                  <p className="text-xs font-medium text-white leading-tight">{spec.nombre}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="py-16 px-4 bg-white text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">¿Listo para agendar tu cita?</h2>
            <p className="text-gray-600 mb-8">Únete a miles de pacientes que ya confían en Medify_Med para su salud.</p>
            <button onClick={() => { setCurrentPage('booking-flow'); setBookingStep(currentPatient ? 'specialty' : 'patient-login'); }} className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
              Agendar ahora
            </button>
          </div>
        </section>

        {/* PRESENCIA INTERNACIONAL - Fondo gris claro */}
        <section className="py-16 px-4 bg-slate-100">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-emerald-600 text-sm font-semibold uppercase tracking-wider">Presencia Global</span>
              <h2 className="text-3xl font-bold text-gray-900 mt-2">Nuestra Presencia Internacional</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-emerald-200 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">🇦🇷</div>
                <h3 className="font-bold text-gray-900 mb-2">Argentina</h3>
                <p className="text-sm text-gray-600">Servicios disponibles en Buenos Aires, Córdoba, Rosario, Mendoza y otras ciudades principales.</p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-emerald-200 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">🇪🇸</div>
                <h3 className="font-bold text-gray-900 mb-2">España</h3>
                <p className="text-sm text-gray-600">Atención médica en Madrid, Barcelona, Valencia, Sevilla y otras comunidades autónomas.</p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-emerald-200 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">🇲🇽</div>
                <h3 className="font-bold text-gray-900 mb-2">México</h3>
                <p className="text-sm text-gray-600">Cobertura en Ciudad de México, Guadalajara, Monterrey, Puebla y otras ciudades importantes.</p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-emerald-200 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">🇺🇾</div>
                <h3 className="font-bold text-gray-900 mb-2">Uruguay</h3>
                <p className="text-sm text-gray-600">Servicios disponibles en Montevideo, Punta del Este y otras localidades del país.</p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-emerald-200 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">🇻🇪</div>
                <h3 className="font-bold text-gray-900 mb-2">Venezuela</h3>
                <p className="text-sm text-gray-600">Atención médica en Caracas, Maracaibo, Valencia y otras ciudades principales.</p>
              </div>
            </div>
          </div>
        </section>


        <footer className="bg-gray-900 text-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid gap-8 md:grid-cols-4">
              {/* Logo y descripción */}
              <div className="md:col-span-1">
                <div className="flex items-center gap-2">
                  <span className="text-3xl">🏥</span>
                  <span className="text-xl font-bold">Medify_Med</span>
                </div>
                <p className="mt-3 text-sm text-gray-400">Tu salud, simplificada. Agenda citas médicas online con especialistas certificados.</p>
              </div>

              {/* Servicios */}
              <div>
                <h3 className="font-semibold text-sm uppercase tracking-wide text-gray-300">Servicios</h3>
                <ul className="mt-3 space-y-2">
                  <li><button onClick={() => setCurrentPage('register')} className="text-sm text-gray-400 hover:text-white transition text-left">Agendar Cita</button></li>
                  <li><button onClick={() => setCurrentPage('login')} className="text-sm text-gray-400 hover:text-white transition text-left">Portal del Paciente</button></li>
                  <li><button onClick={() => setCurrentPage('doctor-portal')} className="text-sm text-gray-400 hover:text-white transition text-left">Portal Médico</button></li>
                  <li><button onClick={() => currentPatient ? setCurrentPage('patient-portal') : setCurrentPage('login')} className="text-sm text-gray-400 hover:text-white transition text-left">Mi Historia Clínica</button></li>
                </ul>
              </div>

              {/* Legal */}
              <div>
                <h3 className="font-semibold text-sm uppercase tracking-wide text-gray-300">Legal</h3>
                <ul className="mt-3 space-y-2">
                  <li><button onClick={() => setCurrentPage('terms')} className="text-sm text-gray-400 hover:text-white transition text-left">Términos y Condiciones</button></li>
                  <li><button onClick={() => setCurrentPage('privacy')} className="text-sm text-gray-400 hover:text-white transition text-left">Política de Privacidad</button></li>
                  <li><button onClick={() => setCurrentPage('data-policy')} className="text-sm text-gray-400 hover:text-white transition text-left">Política de Datos</button></li>
                  <li><button onClick={() => setCurrentPage('consentimiento')} className="text-sm text-gray-400 hover:text-white transition text-left">Consentimiento Informado</button></li>
                </ul>
              </div>

              {/* Contacto */}
              <div>
                <h3 className="font-semibold text-sm uppercase tracking-wide text-gray-300">Contacto</h3>
                <ul className="mt-3 space-y-2">
                  <li className="text-sm text-gray-400">📧 contacto@medifymed.com</li>
                  <li className="text-sm text-gray-400">📞 +57 300 123 4567</li>
                  <li className="text-sm text-gray-400">🌍 Presencia en: Argentina, España, México, Uruguay y Venezuela</li>
                </ul>
                <div className="mt-4 flex gap-3">
                  <button className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-emerald-600 hover:text-white transition text-sm">f</button>
                  <button className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-emerald-600 hover:text-white transition text-sm">in</button>
                  <button className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-emerald-600 hover:text-white transition text-sm">tw</button>
                </div>
              </div>
            </div>

            {/* Copyright */}
            <div className="mt-10 pt-6 border-t border-gray-800 text-center">
              <p className="text-sm text-gray-500">© 2026 Medify_Med. Todos los derechos reservados.</p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );

  const renderRegister = () => {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(registerForm.email)) {
        setRegisterError('Por favor ingresa un correo electrónico válido');
        return;
      }
      if (registerForm.password && registerForm.password !== registerForm.confirmPassword) {
        setRegisterError('Las contraseñas no coinciden');
        return;
      }
      const prefix = countryPhoneCodes[registerForm.country] || '';
      const fullPhone = `${prefix} ${registerForm.phone}`.trim();
      const formData = { ...registerForm, phone: fullPhone };
      const apiBase = `${window.location.protocol}//${window.location.hostname}:3000/api`;
      const checkRes = await fetch(`${apiBase}/pacientes/exists?email=${encodeURIComponent(registerForm.email)}`);
      const checkData = await checkRes.json();
      if (checkData.exists) {
        setRegisterError('Ya existe un paciente registrado con este correo electrónico');
        return;
      }
      if (registerForm.document) {
        const docRes = await fetch(`${apiBase}/pacientes/exists?document=${encodeURIComponent(registerForm.document)}`);
        const docData = await docRes.json();
        if (docData.exists) {
          setRegisterError('Ya existe un paciente registrado con este número de documento');
          return;
        }
      }
      if (!consentChecked) {
        setPendingRegisterData(formData);
        setShowConsentimiento(true);
        return;
      }
      handleRegister(formData);
    };

    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white py-12">
        <div className="mx-auto max-w-md px-4">
          <button onClick={() => setCurrentPage('landing')} className="text-emerald-600 hover:text-emerald-700 font-medium mb-4">
            ← Volver al inicio
          </button>
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Regístrate para agendar tu cita</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Nombre completo</label>
                <input required type="text" value={registerForm.name} onChange={e => setRegisterForm({ ...registerForm, name: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Correo electrónico</label>
                <input required type="email" value={registerForm.email} onChange={e => setRegisterForm({ ...registerForm, email: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">País</label>
                <select value={registerForm.country} onChange={e => setRegisterForm({ ...registerForm, country: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500">
                  {countryOptions.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Teléfono</label>
                <div className="mt-1 flex rounded-xl border border-gray-200 focus-within:border-emerald-500 overflow-hidden">
                  <span className="flex items-center px-3 bg-gray-50 text-gray-500 text-sm font-medium border-r border-gray-200">
                    {countryPhoneCodes[registerForm.country] || '+XX'}
                  </span>
                  <input required type="tel" value={registerForm.phone} onChange={e => setRegisterForm({ ...registerForm, phone: e.target.value })} placeholder="Número de teléfono" className="flex-1 px-4 py-3 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Fecha de nacimiento</label>
                <input required type="date" value={registerForm.birthDate} onChange={e => setRegisterForm({ ...registerForm, birthDate: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Tipo de documento</label>
                  <select value={registerForm.docType} onChange={e => setRegisterForm({ ...registerForm, docType: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500">
                    <option value="cc">C.C.</option>
                    <option value="ce">C.E.</option>
                    <option value="pasaporte">Pasaporte</option>
                    <option value="dni">DNI</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Número</label>
                  <input required type="text" value={registerForm.document} onChange={e => setRegisterForm({ ...registerForm, document: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Sexo</label>
                <select value={registerForm.sexo} onChange={e => setRegisterForm({ ...registerForm, sexo: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500">
                  <option value="">Seleccionar...</option>
                  <option value="masculino">Masculino</option>
                  <option value="femenino">Femenino</option>
                  <option value="otro">Otro</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Estado civil</label>
                <select value={registerForm.estadoCivil} onChange={e => setRegisterForm({ ...registerForm, estadoCivil: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500">
                  <option value="">Seleccionar...</option>
                  <option value="soltero">Soltero/a</option>
                  <option value="casado">Casado/a</option>
                  <option value="divorciado">Divorciado/a</option>
                  <option value="viudo">Viudo/a</option>
                  <option value="union_libre">Unión Libre</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Contacto de emergencia</label>
                <input type="text" value={registerForm.contactoEmergencia} onChange={e => setRegisterForm({ ...registerForm, contactoEmergencia: e.target.value })} placeholder="Nombre y teléfono del contacto" className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Contraseña</label>
                <input required type="password" value={registerForm.password} onChange={e => setRegisterForm({ ...registerForm, password: e.target.value })} placeholder="Crea una contraseña" className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Confirmar contraseña</label>
                <input required type="password" value={registerForm.confirmPassword} onChange={e => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })} placeholder="Repite la contraseña" className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500" />
              </div>
              {registerError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-sm text-red-600">{registerError}</p>
                </div>
              )}
              <button type="submit" className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition">
                Continuar
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  };

  const renderLogin = () => (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white py-12">
      <div className="mx-auto max-w-md px-4">
        <button onClick={() => setCurrentPage('landing')} className="text-emerald-600 hover:text-emerald-700 font-medium mb-4">
          ← Volver al inicio
        </button>
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Portal del Paciente</h1>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Correo electrónico</label>
              <input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Contraseña</label>
              <input type="password" value={loginPassword} onChange={e => { setLoginPassword(e.target.value); setLoginError(''); setLoginErrorVisible(false); }} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500" />
            </div>
            {loginErrorVisible && loginError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-red-600">{loginError}</p>
              </div>
            )}
            <button onClick={() => handleLogin(loginEmail, loginPassword)} className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition">
              Iniciar sesión
            </button>
            <p className="text-center text-sm text-gray-500">
              ¿No tienes cuenta? <button onClick={() => setCurrentPage('register')} className="text-emerald-600 font-medium">Regístrate</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPatientPortal = () => {
    if (!currentPatient) {
      return (
        <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white py-12">
          <div className="mx-auto max-w-md px-4">
            <button onClick={() => setCurrentPage('landing')} className="text-emerald-600 hover:text-emerald-700 font-medium mb-4">
              ← Volver al inicio
            </button>
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
              <div className="text-center mb-6">
                <span className="text-5xl">🔒</span>
                <h2 className="mt-4 text-xl font-bold text-gray-900">Acceso Restringido</h2>
                <p className="mt-2 text-gray-600">Debes iniciar sesión para acceder al portal de pacientes.</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Correo electrónico</label>
                  <input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500" placeholder="tucorreo@ejemplo.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Contraseña</label>
                  <input type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500" placeholder="••••••••" />
                </div>
                <button onClick={() => handleLogin(loginEmail, loginPassword)} className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition">
                  Iniciar sesión
                </button>
                <div className="text-center">
                  <p className="text-sm text-gray-500">¿No tienes cuenta?</p>
                  <button onClick={() => { setLoginEmail(''); setLoginPassword(''); setCurrentPage('register'); }} className="mt-2 text-emerald-600 font-medium">Regístrate aquí</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    const myAppointments = patientAppointments;

    return (
      <div className="min-h-screen bg-[#fcfdfd]">
        <header className="glass sticky top-0 z-40">
          <nav className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200">
                <span className="text-white text-xl">🏥</span>
              </div>
              <span className="text-xl font-extrabold tracking-tight text-emerald-800">Medify<span className="text-emerald-500">_Portal</span></span>
            </div>
            <div className="flex items-center gap-6">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Paciente</p>
                <p className="text-sm font-bold text-gray-900">{currentPatient?.nombre_completo}</p>
              </div>
              <button onClick={() => { setCurrentPatient(null); apiClient.clearPatientAuth(); setCurrentPage('landing'); }} className="px-4 py-2 bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-600 text-sm font-bold rounded-xl transition-all active:scale-95">
                Salir
              </button>
            </div>
          </nav>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 animate-in">
          <div className="flex flex-col lg:flex-row gap-8">
            <aside className="lg:w-72 shrink-0">
              <div className="glass rounded-[2rem] p-6 sticky top-24">
                <nav className="space-y-3">
                  {[
                    { key: 'citas', label: 'Mis Citas', icon: '📅' },
                    { key: 'history', label: 'Historia Clínica', icon: '📋' },
                    { key: 'privacidad', label: 'Privacidad y Datos', icon: '🔒' }
                  ].map(item => (
                    <button key={item.key} onClick={() => setPatientPortalTab(item.key as any)} className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl font-bold transition-all ${patientPortalTab === item.key ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 -translate-y-0.5' : 'text-gray-500 hover:bg-emerald-50 hover:text-emerald-600'}`}>
                      <span className="text-xl">{item.icon}</span>
                      <span className="text-sm">{item.label}</span>
                    </button>
                  ))}
                </nav>
              </div>
            </aside>

            <div className="flex-1">
              <div className="glass rounded-[2.5rem] p-8 min-h-[600px]">
                {patientPortalTab === 'citas' && (
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-bold text-gray-900">Mis Citas</h2>
                      <button onClick={() => { setCurrentPage('booking-flow'); setBookingStep('specialty'); }} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg">
                        Nueva Cita
                      </button>
                    </div>

                    {/* Citas Pendientes de Aprobación */}
                    {myAppointments.filter(a => a.status === 'pendiente_aprobacion').length > 0 && (
                      <div className="mb-6">
                        <h3 className="text-sm font-semibold text-amber-700 mb-3 flex items-center gap-2">
                          <span>⏳</span> Pendientes de Aprobación
                        </h3>
                        <div className="space-y-3">
                          {myAppointments.filter(a => a.status === 'pendiente_aprobacion').map(apt => (
                            <div key={apt.id} className="p-4 rounded-xl bg-amber-50 border-2 border-amber-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">Pendiente</span>
                                <span className="text-xs text-amber-600">Hace menos de 5 horas</span>
                              </div>
                              <div className="mb-3">
                                <p className="font-bold text-gray-900">{apt.doctorName}</p>
                                <p className="text-sm text-gray-500">{apt.date} a las {apt.time}</p>
                              </div>
                              <p className="text-xs text-amber-700 bg-amber-100 p-2 rounded-lg">
                                ⏱️ Si el médico no responde en 5 horas, la cita se aprobará automáticamente.
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Propuestas de Fecha Pendientes */}
                    {pendingProposals.length > 0 && (
                      <div className="mb-6">
                        <h3 className="text-sm font-semibold text-blue-700 mb-3 flex items-center gap-2">
                          <span>📅</span> Nuevas Fechas Propuestas
                        </h3>
                        <div className="space-y-3">
                          {pendingProposals.map((proposal) => (
                            <div key={proposal.id} className="p-4 rounded-xl bg-blue-50 border-2 border-blue-200">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">Propuesta</span>
                              </div>
                              <p className="font-bold text-gray-900">Dr. {proposal.doctorName}</p>
                              <p className="text-lg font-bold text-blue-600">{proposal.fechaPropuesta}</p>
                              {proposal.mensaje && <p className="text-sm text-gray-600 mt-2">{proposal.mensaje}</p>}
                              <div className="flex gap-2 mt-3">
                                <button
                                  onClick={async () => {
                                    try {
                                      await apiClient.put(`/citas/${proposal.citaId}/respuesta-propuesta`, { proposalId: proposal.id, accept: true });
                                      setPendingProposals(pendingProposals.filter(p => p.id !== proposal.id));
                                      alert('Fecha aceptada. Tu cita ha sido confirmada.');
                                    } catch (error) {
                                      alert('Error al aceptar fecha');
                                    }
                                  }}
                                  className="flex-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg"
                                >
                                  Aceptar
                                </button>
                                <button
                                  onClick={async () => {
                                    try {
                                      await apiClient.put(`/citas/${proposal.citaId}/respuesta-propuesta`, { proposalId: proposal.id, accept: false });
                                      setPendingProposals(pendingProposals.filter(p => p.id !== proposal.id));
                                      alert('Fecha rechazada.');
                                    } catch (error) {
                                      alert('Error al rechazar fecha');
                                    }
                                  }}
                                  className="px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-bold rounded-lg"
                                >
                                  Rechazar
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Citas Confirmadas y Pasadas */}
                    {myAppointments.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">No tienes citas agendadas.</p>
                    ) : (
                      <div className="space-y-4">
                        {[...myAppointments].filter(a => !['pendiente_aprobacion'].includes(a.status)).sort((a, b) => (b.id as number) - (a.id as number)).map(apt => (
                          <div key={apt.id} className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Cita #{apt.id}</span>
                              <span className={`px-3 py-1 rounded-full text-xs font-bold ${apt.status === 'confirmada' ? 'bg-green-100 text-green-700' :
                                  apt.status === 'completada' ? 'bg-blue-100 text-blue-700' :
                                    apt.status === 'cancelada_paciente' || apt.status === 'cancelada_medico' ? 'bg-red-100 text-red-700' :
                                      'bg-yellow-100 text-yellow-700'
                                }`}>
                                {apt.status === 'cancelada_paciente' ? 'Cancelada por ti' :
                                  apt.status === 'cancelada_medico' ? 'Cancelada por médico' :
                                    apt.status}
                              </span>
                            </div>
                            <div className="mb-2">
                              <p className="font-bold text-gray-900">{apt.doctorName}</p>
                              <p className="text-sm text-gray-500">{apt.date} a las {apt.time}</p>
                            </div>
                            {['confirmada', 'pendiente_aprobacion'].includes(apt.status) && (
                              <button
                                onClick={() => {
                                  setSelectedCancelAppointment(apt);
                                  setShowCancelModal(true);
                                }}
                                className="mt-2 px-3 py-1 bg-red-100 text-red-600 text-xs font-medium rounded-lg hover:bg-red-200 transition"
                              >
                                Cancelar cita
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {patientPortalTab === 'history' && (
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Historia Clínica</h2>
                    <div className="space-y-4">
                      <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                        <h3 className="font-bold text-emerald-900">📋 Descargar Historia Clínica</h3>
                        <p className="text-sm text-gray-600 mt-1">Obtén un PDF con todas tus consultas y diagnósticos.</p>
                        <button onClick={handleDownloadPDF} className="mt-3 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg">
                          📄 Descargar PDF
                        </button>
                      </div>
                      {[...appointmentsWithHistory].sort((a, b) => (b.id as number) - (a.id as number)).map(apt => (
                        <div key={apt.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Cita #{apt.id}</span>
                          </div>
                          <p className="font-bold text-gray-900">{apt.doctorName}</p>
                          <p className="text-sm text-gray-500">{apt.date} - {apt.time}</p>
                          <button
                            onClick={() => setSelectedHistoryModal(apt)}
                            className="mt-2 px-3 py-1 bg-emerald-600 text-white text-xs rounded-lg hover:bg-emerald-700 transition-colors"
                          >
                            Ver historia
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {patientPortalTab === 'privacidad' && (
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Derechos ARCO</h2>
                    <p className="text-sm text-gray-500 mb-4">Protección de Datos Personales</p>
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50">
                        <h3 className="font-bold text-emerald-900">🔍 Acceso</h3>
                        <p className="text-sm text-gray-600 mt-1">Ver todos tus datos personales almacenados.</p>
                        <button onClick={() => setShowPrivacyDataModal(true)} className="mt-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors">Ver mis datos</button>
                      </div>
                      <div className="p-4 rounded-xl border border-blue-200 bg-blue-50">
                        <h3 className="font-bold text-blue-900">✏️ Rectificación</h3>
                        <p className="text-sm text-gray-600 mt-1">Corrige datos incorrectos o incompletos.</p>
                        <button onClick={() => { setPrivacyEditForm(currentPatient || {}); setShowPrivacyEditModal(true); }} className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">Editar datos</button>
                      </div>
                      <div className="p-4 rounded-xl border border-red-200 bg-red-50">
                        <h3 className="font-bold text-red-900">🗑️ Supresión</h3>
                        <p className="text-sm text-gray-600 mt-1">Solicita la eliminación de tu cuenta. Plazo de borrado definitivo: 48 horas.</p>
                        <button onClick={() => setShowPrivacyDeleteModal(true)} className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors">Solicitar eliminación</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>

        <>
          {showPrivacyDataModal && currentPatient && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-gray-900">Datos Personales Almacenados</h3>
                  <button onClick={() => setShowPrivacyDataModal(false)} className="text-gray-500 hover:text-gray-700 text-xl">✕</button>
                </div>
                <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <div className="grid grid-cols-3"><span className="font-semibold text-gray-700">Nombre:</span> <span className="col-span-2 text-gray-900">{currentPatient.nombre_completo}</span></div>
                  <div className="grid grid-cols-3"><span className="font-semibold text-gray-700">Email:</span> <span className="col-span-2 text-gray-900">{currentPatient.email}</span></div>
                  <div className="grid grid-cols-3"><span className="font-semibold text-gray-700">Teléfono:</span> <span className="col-span-2 text-gray-900">{currentPatient.telefono || '-'}</span></div>
                  <div className="grid grid-cols-3"><span className="font-semibold text-gray-700">Documento:</span> <span className="col-span-2 text-gray-900">{currentPatient.documento_identidad || '-'}</span></div>
                  <div className="grid grid-cols-3"><span className="font-semibold text-gray-700">Dirección:</span> <span className="col-span-2 text-gray-900">{currentPatient.direccion || '-'}</span></div>
                  <div className="grid grid-cols-3"><span className="font-semibold text-gray-700">Nacimiento:</span> <span className="col-span-2 text-gray-900">{currentPatient.fecha_nacimiento ? currentPatient.fecha_nacimiento.split('T')[0] : '-'}</span></div>
                  <div className="grid grid-cols-3"><span className="font-semibold text-gray-700">Sexo:</span> <span className="col-span-2 text-gray-900">{currentPatient.sexo || '-'}</span></div>
                  <div className="grid grid-cols-3"><span className="font-semibold text-gray-700">Estado civil:</span> <span className="col-span-2 text-gray-900">{currentPatient.estado_civil || '-'}</span></div>
                  <div className="grid grid-cols-3"><span className="font-semibold text-gray-700">País:</span> <span className="col-span-2 text-gray-900">{currentPatient.pais || '-'}</span></div>
                  <div className="grid grid-cols-3"><span className="font-semibold text-gray-700">Contacto emergencia:</span> <span className="col-span-2 text-gray-900">{currentPatient.contacto_emergencia || '-'}</span></div>
                </div>
                <button onClick={() => setShowPrivacyDataModal(false)} className="mt-6 w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium rounded-xl transition">Cerrar</button>
              </div>
            </div>
          )}

          {showPrivacyEditModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-gray-900">Rectificación de Datos</h3>
                  <button onClick={() => setShowPrivacyEditModal(false)} className="text-gray-500 hover:text-gray-700 text-xl">✕</button>
                </div>
                <form onSubmit={handlePrivacyEditSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nombre completo <span className="text-red-500">*</span></label>
                    <input type="text" value={privacyEditForm.nombre_completo || ''} onChange={e => setPrivacyEditForm({ ...privacyEditForm, nombre_completo: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-blue-500" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email <span className="text-red-500">*</span></label>
                    <input type="email" value={privacyEditForm.email || ''} onChange={e => setPrivacyEditForm({ ...privacyEditForm, email: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-blue-500" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Teléfono</label>
                    <input type="text" value={privacyEditForm.telefono || ''} onChange={e => setPrivacyEditForm({ ...privacyEditForm, telefono: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Documento de Identidad</label>
                    <input type="text" value={privacyEditForm.documento_identidad || ''} onChange={e => setPrivacyEditForm({ ...privacyEditForm, documento_identidad: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Dirección</label>
                    <input type="text" value={privacyEditForm.direccion || ''} onChange={e => setPrivacyEditForm({ ...privacyEditForm, direccion: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Contacto de emergencia</label>
                    <input type="text" value={privacyEditForm.contacto_emergencia || ''} onChange={e => setPrivacyEditForm({ ...privacyEditForm, contacto_emergencia: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-blue-500" />
                  </div>
                  <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
                    <button type="button" onClick={() => setShowPrivacyEditModal(false)} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition">Cancelar</button>
                    <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition">Guardar Cambios</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showPrivacyDeleteModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl">
                <div className="text-center">
                  <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto text-4xl mb-4 ring-8 ring-red-50/50">⚠️</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Solicitar Supresión</h3>
                  <p className="text-gray-600 text-sm mb-6 leading-relaxed">Al confirmar, tu cuenta será <span className="font-bold text-gray-900">desactivada inmediatamente</span> y todos tus datos personales, incluyendo tu historial médico y citas, serán <span className="font-bold text-red-600">eliminados de forma definitiva e irreversible</span> en un plazo máximo de 48 horas.</p>
                  <div className="flex flex-col gap-3">
                    <button onClick={handlePrivacyDelete} className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition shadow-sm hover:shadow-md hover:-translate-y-0.5">Sí, eliminar mis datos</button>
                    <button onClick={() => setShowPrivacyDeleteModal(false)} className="w-full py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold rounded-xl transition">Cancelar</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showCancelModal && selectedCancelAppointment && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Cancelar Cita</h3>
                <p className="text-gray-600 mb-4">¿Estás seguro de que deseas cancelar tu cita con <strong>Dr. {selectedCancelAppointment.doctorName}</strong>?</p>
                <p className="text-sm text-gray-500 mb-4">Fecha: {selectedCancelAppointment.date} a las {selectedCancelAppointment.time}</p>
                <div className="p-3 bg-amber-50 rounded-lg mb-4">
                  <p className="text-sm text-amber-700">⚠️ <strong>Importante:</strong> Si cancelas con menos de 24 horas de anticipación, se aplicará una penalización del 15% del valor pagado.</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => { setShowCancelModal(false); setSelectedCancelAppointment(null); }} className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-lg">No, mantener cita</button>
                  <button onClick={async () => {
                    try {
                      await apiClient.post(`/citas/${selectedCancelAppointment.id}/cancelar`, { patientId: currentPatient?.id });
                      setShowCancelModal(false);
                      setSelectedCancelAppointment(null);
                      setPatientAppointments(patientAppointments.map(a => a.id === selectedCancelAppointment.id ? { ...a, status: 'cancelada_paciente' } : a));
                    } catch (error) { alert('Error al cancelar la cita.'); }
                  }} className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg">Sí, cancelar</button>
                </div>
              </div>
            </div>
          )}
        </>
      </div>
    );
  };


const renderNosotros = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      <header className="bg-white shadow-sm">
        <nav className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏥</span>
            <span className="text-xl font-bold text-emerald-700">Medify_Med</span>
          </div>
          <button onClick={() => setCurrentPage('landing')} className="text-emerald-600 hover:text-emerald-700 font-medium">
            ← Volver al inicio
          </button>
        </nav>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-20">
        <h1 className="text-3xl font-bold text-gray-900 mb-10 text-center">
          Sobre Nosotros
        </h1>
        
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Nuestra Presencia Internacional</h2>
          <p className="text-gray-600 mb-8">
            Medify_Med está comprometida con brindar acceso a atención médica de calidad en múltiples países de América Latina y Europa. Nuestra plataforma conecta pacientes con médicos especializados certificados, eliminando barreras geográficas y horarias.
          </p>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-200">
              <h3 className="font-bold text-emerald-800 mb-3">🇦🇷 Argentina</h3>
              <p className="text-gray-600">Servicios disponibles en Buenos Aires, Córdoba, Rosario, Mendoza y otras ciudades principales.</p>
            </div>
            <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-200">
              <h3 className="font-bold text-emerald-800 mb-3">🇪🇸 España</h3>
              <p className="text-gray-600">Atención médica en Madrid, Barcelona, Valencia, Sevilla y otras comunidades autónomas.</p>
            </div>
            <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-200">
              <h3 className="font-bold text-emerald-800 mb-3">🇲🇽 México</h3>
              <p className="text-gray-600">Cobertura en Ciudad de México, Guadalajara, Monterrey, Puebla y otras ciudades importantes.</p>
            </div>
            <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-200">
              <h3 className="font-bold text-emerald-800 mb-3">🇺🇾 Uruguay</h3>
              <p className="text-gray-600">Servicios disponibles en Montevideo, Punta del Este y otras localidades del país.</p>
            </div>
            <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-200">
              <h3 className="font-bold text-emerald-800 mb-3">🇻🇪 Venezuela</h3>
              <p className="text-gray-600">Atención médica en Caracas, Maracaibo, Valencia y otras ciudades principales.</p>
            </div>
          </div>
          
          <div className="mt-10 text-center">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Misión y Valores</h2>
            <p className="text-gray-600 mb-6">
              Nuestra misión es democratizar el acceso a la atención médica de calidad mediante tecnología innovadora, manteniendo los más altos estándares de profesionalismo, empatía y confidencialidad.
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center p-6 bg-gray-50 rounded-xl">
                <span className="text-3xl">👨‍⚕️</span>
                <h3 className="font-bold text-gray-900 mb-2">Excelencia Médica</h3>
                <p className="text-sm text-gray-600">Médicos certificados y constantemente actualizados.</p>
              </div>
              <div className="text-center p-6 bg-gray-50 rounded-xl">
                <span className="text-3xl">🔒</span>
                <h3 className="font-bold text-gray-900 mb-2">Privacidad y Seguridad</h3>
                <p className="text-sm text-gray-600">Protección de datos según estándares internacionales.</p>
              </div>
              <div className="text-center p-6 bg-gray-50 rounded-xl">
                <span className="text-3xl">💙</span>
                <h3 className="font-bold text-gray-900 mb-2">Atención Humana</h3>
                <p className="text-sm text-gray-600">Enfoque centrado en el paciente y su bienestar integral.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-gray-900 text-white mt-auto">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            {/* Logo y descripción */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-2">
                <span className="text-3xl">🏥</span>
                <span className="text-xl font-bold">Medify_Med</span>
              </div>
              <p className="mt-3 text-sm text-gray-400">Tu salud, simplificada. Agenda citas médicas online con especialistas certificados.</p>
            </div>

            {/* Servicios */}
            <div>
              <h3 className="font-semibold text-sm uppercase tracking-wide text-gray-300">Servicios</h3>
              <ul className="mt-3 space-y-2">
                <li><button onClick={() => setCurrentPage('register')} className="text-sm text-gray-400 hover:text-white transition text-left">Agendar Cita</button></li>
                <li><button onClick={() => setCurrentPage('login')} className="text-sm text-gray-400 hover:text-white transition text-left">Portal del Paciente</button></li>
                <li><button onClick={() => setCurrentPage('doctor-portal')} className="text-sm text-gray-400 hover:text-white transition text-left">Portal Médico</button></li>
                <li><button onClick={() => currentPatient ? setCurrentPage('patient-portal') : setCurrentPage('login')} className="text-sm text-gray-400 hover:text-white transition text-left">Mi Historia Clínica</button></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h3 className="font-semibold text-sm uppercase tracking-wide text-gray-300">Legal</h3>
              <ul className="mt-3 space-y-2">
                <li><button onClick={() => setCurrentPage('terms')} className="text-sm text-gray-400 hover:text-white transition text-left">Términos y Condiciones</button></li>
                <li><button onClick={() => setCurrentPage('privacy')} className="text-sm text-gray-400 hover:text-white transition text-left">Política de Privacidad</button></li>
                <li><button onClick={() => setCurrentPage('data-policy')} className="text-sm text-gray-400 hover:text-white transition text-left">Política de Datos</button></li>
                <li><button onClick={() => setCurrentPage('consentimiento')} className="text-sm text-gray-400 hover:text-white transition text-left">Consentimiento Informado</button></li>
              </ul>
            </div>

            {/* Contacto */}
            <div>
              <h3 className="font-semibold text-sm uppercase tracking-wide text-gray-300">Contacto</h3>
              <ul className="mt-3 space-y-2">
                <li className="text-sm text-gray-400">📧 contacto@medifymed.com</li>
                <li className="text-sm text-gray-400">📞 +57 300 123 4567</li>
                <li className="text-sm text-gray-400">🌍 Presencia en: Argentina, España, México, Uruguay y Venezuela</li>
              </ul>
            </div>
          </div>

          {/* Copyright */}
          <div className="mt-10 pt-6 border-t border-gray-800 text-center">
            <p className="text-sm text-gray-500">© 2026 Medify_Med. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

  const renderBooking = () => {
    const availableSlots = selectedDoctor && selectedDate ? getAvailableSlots(selectedDoctor, selectedDate) : [];
    const selectedTypeInfo = selectedDoctor?.servicios?.find(s => s.tipo === selectedType);

    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
        <header className="bg-white shadow-sm">
          <nav className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🏥</span>
              <span className="text-xl font-bold text-emerald-700">Medify_Med</span>
            </div>
            <button onClick={() => { setSelectedDoctor(null); setSelectedDate(''); setSelectedTime(''); setSelectedType(''); setCurrentPage('landing'); }} className="text-emerald-600 hover:text-emerald-700 font-medium">
              ← Volver al inicio
            </button>
          </nav>
        </header>

        <div className="mx-auto max-w-3xl px-4 py-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Agenda tu cita</h1>

          {!selectedDoctor ? (
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Selecciona un médico</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {doctors.filter(d => d.activo === 1 || d.activo === true).map(d => (
                  <button key={d.id} onClick={() => setSelectedDoctor(d)} className="text-left p-4 rounded-xl border border-gray-200 hover:border-emerald-500 hover:bg-emerald-50 transition">
                    <div className="flex items-center gap-3">
                      {d.imageUrl ? (
                        <img src={d.imageUrl} alt={d.name} className="h-12 w-12 rounded-full object-cover" />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center font-bold text-emerald-700">
                          {d.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-gray-900">{d.name}</p>
                        <p className="text-sm text-gray-500">{d.specialty}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : !selectedDate ? (
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Selecciona fecha</h2>
                <button onClick={() => setSelectedDoctor(null)} className="text-sm text-gray-500">Cambiar médico</button>
              </div>
              <input type="date" value={selectedDate} onChange={e => { setSelectedDate(e.target.value); setSelectedTime(''); }} className="w-full p-3 rounded-xl border border-gray-200" min={new Date().toISOString().split('T')[0]} />
            </div>
          ) : !selectedTime ? (
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Selecciona hora</h2>
                <button onClick={() => setSelectedDate('')} className="text-sm text-gray-500">Cambiar fecha</button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {availableSlots.map(slot => (
                  <button key={slot} onClick={() => setSelectedTime(slot)} className="py-3 rounded-xl border border-gray-200 hover:border-emerald-500 hover:bg-emerald-50 font-medium transition">
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          ) : !selectedType ? (
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Tipo de consulta</h2>
                <button onClick={() => setSelectedTime('')} className="text-sm text-gray-500">Cambiar</button>
              </div>
              <div className="space-y-3">
                {selectedDoctor.servicios?.filter(s => s.activo).map(s => (
                  <button key={s.tipo} onClick={() => setSelectedType(s.tipo)} className="w-full text-left p-4 rounded-xl border border-gray-200 hover:border-emerald-500 hover:bg-emerald-50 transition">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-gray-900">{s.tipo.charAt(0).toUpperCase() + s.tipo.slice(1)}</p>
                        {s.direccionConsultorio && <p className="text-sm text-gray-500">{s.direccionConsultorio}</p>}
                      </div>
                      <p className="text-emerald-600 font-bold">${s.precio}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Confirma tu cita</h2>
              <div className="bg-emerald-50 p-4 rounded-xl mb-4">
                <p className="font-bold text-gray-900">{selectedDoctor.name}</p>
                <p className="text-gray-500">{selectedDate} a las {selectedTime}</p>
                <p className="text-emerald-600 font-bold">{selectedType} - ${selectedTypeInfo?.precio}</p>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Motivo de consulta</label>
                <textarea value={appointmentReason} onChange={e => setAppointmentReason(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200 mt-1" rows={3} placeholder="Describe brevemente tu motivo de consulta..." />
              </div>
              {selectedType === 'domicilio' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700">Dirección</label>
                  <input type="text" value={appointmentAddress} onChange={e => setAppointmentAddress(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200 mt-1" placeholder="Dirección donde te atendemos" />
                </div>
              )}
              <button onClick={handleBookAppointment} className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition">
                Confirmar Cita
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderDoctorPortal = () => {
    if (!currentDoctor) {
      return (
        <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white py-12">
          <div className="mx-auto max-w-md px-4">
            <button onClick={() => setCurrentPage('landing')} className="text-emerald-600 hover:text-emerald-700 font-medium mb-4">
              ← Volver al inicio
            </button>
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
              <div className="text-center mb-6">
                <span className="text-5xl">👨‍⚕️</span>
                <h2 className="mt-4 text-xl font-bold text-gray-900">Portal del Médico</h2>
                <p className="mt-2 text-gray-600">Ingresa tus credenciales para acceder.</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Usuario</label>
                  <input type="text" value={doctorEmail} onChange={e => { setDoctorEmail(e.target.value); setDoctorLoginError(''); }} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500" placeholder="tuusuario" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Contraseña</label>
                  <input type="password" value={doctorPassword} onChange={e => { setDoctorPassword(e.target.value); setDoctorLoginError(''); }} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500" placeholder="••••••" />
                </div>
                {doctorLoginError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-sm text-red-600">{doctorLoginError}</p>
                  </div>
                )}
                <button onClick={handleDoctorLogin} className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition">
                  Iniciar sesión
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    const myAppointments = appointments.filter(a => a.doctorId === parseInt(currentDoctor.id));
    const myPendingAppointments = myAppointments.filter(a => a.status === 'pendiente_aprobacion' || a.status === 'pendiente');

    return (
      <div className="min-h-screen bg-slate-50">
        <header className="glass-dark sticky top-0 z-40">
          <nav className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <span className="text-white text-2xl">👨‍⚕️</span>
              </div>
              <div>
                <span className="block text-lg font-bold text-white leading-tight">Dr. {currentDoctor.name}</span>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">{currentDoctor.specialty}</span>
              </div>
            </div>
            <button onClick={() => { setCurrentDoctor(null); setDoctorEmail(''); setDoctorPassword(''); apiClient.clearDoctorAuth(); setCurrentPage('landing'); }} className="px-5 py-2.5 bg-white/10 hover:bg-red-500/20 hover:text-red-400 text-white text-sm font-bold rounded-xl backdrop-blur-md border border-white/10 transition-all active:scale-95">
              Cerrar Sesión
            </button>
          </nav>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 animate-in">
          {/* Tabs */}
          <div className="flex gap-4 mb-10 overflow-x-auto pb-2 no-scrollbar">
            {[
              { key: 'patients', label: 'Mis Pacientes', icon: '👥' },
              { key: 'appointments', label: 'Agenda de Citas', icon: '📅' },
              { key: 'settings', label: 'Mi Perfil Profesional', icon: '⚙️' }
            ].map(item => (
              <button key={item.key} onClick={() => setDoctorPortalTab(item.key as any)} className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-bold whitespace-nowrap transition-all ${doctorPortalTab === item.key ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-200 -translate-y-1' : 'bg-white text-gray-500 hover:bg-emerald-50 shadow-sm'}`}>
                <span className="text-xl">{item.icon}</span>
                <span className="text-sm">{item.label}</span>
              </button>
            ))}
          </div>

          {/* Pacientes */}
          {doctorPortalTab === 'patients' && (
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Mis Pacientes Atendidos</h2>
              {myAppointments.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No tienes pacientes aún.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 border-b">
                        <th className="pb-3">Paciente</th>
                        <th className="pb-3">Fecha</th>
                        <th className="pb-3">Hora</th>
                        <th className="pb-3">Estado</th>
                        <th className="pb-3">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myAppointments.map(apt => (
                        <tr key={apt.id} className="border-b last:border-0">
                          <td className="py-3">{apt.patientName}</td>
                          <td className="py-3">{apt.date}</td>
                          <td className="py-3">{apt.time}</td>
                          <td className="py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${apt.status === 'confirmada' ? 'bg-green-100 text-green-700' : apt.status === 'cancelada' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                              {apt.status}
                            </span>
                          </td>
                          <td className="py-3">
                            <button
                              onClick={() => {
                                setSelectedAdminPatient({
                                  id: String(apt.patientId),
                                  nombre_completo: apt.patientName,
                                  email: '',
                                  telefono: '',
                                  documento_identidad: '',
                                  fecha_nacimiento: '',
                                  direccion: ''
                                });
                              }}
                              className="text-emerald-600 hover:text-emerald-800"
                            >
                              Ver Historia
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Citas */}
          {doctorPortalTab === 'appointments' && (
            <div className="space-y-6">
              {/* Solicitudes Pendientes */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900">Solicitudes Pendientes</h2>
                  <button
                    onClick={async () => {
                      try {
                        const appointmentsData = await apiClient.get('/citas');
                        setAppointments(appointmentsData);
                      } catch (error) {
                        console.error('Error loading appointments in doctor portal:', error);
                      }
                    }}
                    className="px-4 py-2 bg-emerald-100 text-emerald-700 text-sm font-medium rounded-lg hover:bg-emerald-200 transition"
                  >
                    Actualizar
                  </button>
                </div>
                {myPendingAppointments.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No hay solicitudes pendientes.</p>
                ) : (
                  <div className="space-y-4">
                    {myPendingAppointments.map(apt => (
                      <div key={apt.id} className="p-4 rounded-xl border-2 border-amber-200 bg-amber-50">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="font-bold text-gray-900">{apt.patientName}</p>
                            <p className="text-sm text-gray-600">{apt.date} a las {apt.time}</p>
                            {apt.patientTimezone && apt.doctorTimezone && apt.patientTimezone !== apt.doctorTimezone && (
                              <p className="text-xs text-amber-600 mt-1">Paciente en {apt.patientTimezone.replace('_', ' ').split('/').pop()} ({apt.patientTimezone})</p>
                            )}
                            {apt.patientEmail && <p className="text-xs text-gray-500">{apt.patientEmail}</p>}
                          </div>
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-200 text-amber-800">
                            Pendiente
                          </span>
                        </div>
                        {apt.pathologySummary && (
                          <p className="text-sm text-gray-600 mb-4 p-2 bg-white rounded-lg">Motivo: {apt.pathologySummary}</p>
                        )}
                        <div className="flex gap-2">
                          <button
                            onClick={async () => {
                              try {
                                await apiClient.put(`/citas/${apt.id}/aprobar`, { doctorId: currentDoctor.id });
                                setAppointments(appointments.map(a => a.id === apt.id ? { ...a, status: 'confirmada' } : a));
                                alert('Cita aprobada. El paciente será notificado.');
                              } catch (error) {
                                alert('Error al aprobar la cita');
                              }
                            }}
                            className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg transition"
                          >
                            Aprobar
                          </button>
                          <button
                            onClick={() => {
                              setSelectedAppointmentId(apt.id);
                              setShowRejectModal(true);
                            }}
                            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-bold rounded-lg transition"
                          >
                            Rechazar
                          </button>
                          <button
                            onClick={() => {
                              setSelectedAppointmentId(apt.id);
                              setShowProposeDateModal(true);
                            }}
                            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-bold rounded-lg transition"
                          >
                            Proponer Fecha
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Todas las citas */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Todas mis Citas ({myAppointments.length})</h2>
                {myAppointments.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No hay citas agendadas.</p>
                ) : (
                  <div className="space-y-4">
                    {myAppointments.map(apt => (
                      <div key={apt.id} className="p-4 rounded-xl border border-gray-100 bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-bold text-gray-900">{apt.patientName}</p>
                            <p className="text-sm text-gray-500">{apt.date} a las {apt.time}</p>
                            {apt.patientTimezone && apt.doctorTimezone && apt.patientTimezone !== apt.doctorTimezone && (
                              <p className="text-xs text-amber-600 mt-1">Paciente en {apt.patientTimezone.split('/').pop()!.replace('_', ' ')}</p>
                            )}
                            {apt.pathologySummary && <p className="text-xs text-gray-400 mt-1">Motivo: {apt.pathologySummary}</p>}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${apt.status === 'confirmada' ? 'bg-green-100 text-green-700' : apt.status === 'pendiente_aprobacion' ? 'bg-amber-100 text-amber-700' : apt.status === 'rechazada' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                              {apt.status === 'pendiente_aprobacion' ? 'Pendiente' : apt.status}
                            </span>
                            {apt.status === 'confirmada' && (
                              <button
                                onClick={() => {
                                  const specialtyId = currentDoctor?.specialtyId || 2;
                                  setClinicalRecord({
                                    appointmentId: apt.id,
                                    patientId: apt.patientId,
                                    patientName: apt.patientName,
                                    date: apt.date,
                                    time: apt.time,
                                    doctorId: apt.doctorId,
                                    specialtyId: specialtyId
                                  });
                                }}
                                className="px-3 py-1 bg-emerald-600 text-white text-xs rounded-lg hover:bg-emerald-700 transition-colors"
                              >
                                Atender
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Configuración */}
          {doctorPortalTab === 'settings' && (
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Mi Perfil</h2>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nombre</label>
                    <input type="text" value={currentDoctor.name} readOnly className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 bg-gray-50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Especialidad</label>
                    <input type="text" value={currentDoctor.specialty} readOnly className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 bg-gray-50" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input type="email" value={currentDoctor.email} readOnly className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 bg-gray-50" />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Ciudad</label>
                    <input type="text" value={currentDoctor.city} readOnly className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 bg-gray-50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Precio Consulta</label>
                    <input type="text" value={`$${currentDoctor.consultationFee}`} readOnly className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 bg-gray-50" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  };

  const renderAdminPortal = () => {
    if (!isAdmin) {
      return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-50 blur-[100px] rounded-full -z-10"></div>
          <div className="max-w-md w-full glass rounded-[2.5rem] p-10 shadow-2xl animate-in text-center">
            <div className="w-20 h-20 bg-gray-900 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-gray-200">
              <span className="text-3xl">🔐</span>
            </div>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Administración</h2>
            <p className="text-gray-500 mb-8 text-sm font-medium">Solo personal autorizado</p>
            <div className="space-y-4">
              <input
                type="password"
                placeholder="Contraseña Maestra"
                value={adminPassword}
                onChange={e => { setAdminPassword(e.target.value); setAdminLoginError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleAdminLogin(adminPassword)}
                className="w-full p-4 rounded-2xl border border-gray-100 bg-white shadow-inner outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-center tracking-[0.5em]"
              />
              {adminLoginError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-sm text-red-600 text-center">{adminLoginError}</p>
                </div>
              )}
              <button
                onClick={() => handleAdminLogin(adminPassword)}
                className="w-full py-4 bg-gray-900 hover:bg-black text-white font-bold rounded-2xl shadow-lg transition-all active:scale-[0.98]"
              >
                Acceder al Panel
              </button>
              <button
                onClick={() => setCurrentPage('landing')}
                className="w-full py-2 text-gray-400 text-sm font-bold hover:text-gray-600 transition"
              >
                Cancelar y Salir
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <header className="glass sticky top-0 z-40">
          <nav className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center">
                <span className="text-white text-xl">🛡️</span>
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight text-gray-900">Admin<span className="text-emerald-600">Panel</span></span>
                <span className="hidden sm:inline-block ml-2 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-md uppercase tracking-wider">Sistema Central</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="h-8 w-px bg-gray-200"></div>
              <button onClick={() => { setIsAdmin(false); setCurrentPage('landing'); }} className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-900 text-sm font-bold rounded-xl transition-all active:scale-95">
                Cerrar Sesión
              </button>
            </div>
          </nav>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 animate-in">
          {/* Tabs */}
          <div className="flex gap-3 mb-10 overflow-x-auto pb-2 no-scrollbar">
            {[
              { key: 'dashboard', label: 'Resumen Global', icon: '📊' },
              { key: 'doctores', label: 'Staff Médico', icon: '👨‍⚕️' },
              { key: 'pacientes', label: 'Base Pacientes', icon: '👥' },
              { key: 'citas', label: 'Gestión Citas', icon: '📅' },
              { key: 'reembolsos', label: 'Reembolsos', icon: '💰' },
              { key: 'notificaciones', label: 'Notificaciones', icon: '🔔' }
            ].map(tab => (
              <button key={tab.key} onClick={() => setAdminTab(tab.key as any)} className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-bold whitespace-nowrap transition-all ${adminTab === tab.key ? 'bg-gray-900 text-white shadow-xl shadow-gray-200 -translate-y-1' : 'bg-white text-gray-500 hover:bg-gray-50 shadow-sm'}`}>
                <span className="text-xl">{tab.icon}</span>
                <span className="text-sm">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Dashboard */}
          {adminTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid gap-6 md:grid-cols-4">
                <div className="rounded-[2rem] p-6 text-center hover:shadow-xl hover:-translate-y-1 transition-all border-b-4 border-b-emerald-500">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Médicos Activos</p>
                  <p className="text-4xl font-black text-gray-900">{doctors.filter(d => d.activo === 1 || d.activo === true).length}</p>
                </div>
                <div className="rounded-[2rem] p-6 text-center hover:shadow-xl hover:-translate-y-1 transition-all border-b-4 border-b-blue-500">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Total Pacientes</p>
                  <p className="text-4xl font-black text-gray-900">{patients.length}</p>
                </div>
                <div className="rounded-[2rem] p-6 text-center hover:shadow-xl hover:-translate-y-1 transition-all border-b-4 border-b-purple-500">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Total Citas</p>
                  <p className="text-4xl font-black text-gray-900">{appointments.length}</p>
                </div>
                <div className="rounded-[2rem] p-6 text-center hover:shadow-xl hover:-translate-y-1 transition-all border-b-4 border-b-amber-500">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Citas Hoy</p>
                  <p className="text-4xl font-black text-gray-900">
                    {appointments.filter(a => a.date === new Date().toISOString().split('T')[0]).length}
                  </p>
                </div>
              </div>

              {/* Financial Stats */}
              <div className="grid gap-6 md:grid-cols-3">
                <div className="rounded-[2rem] p-6 text-center hover:shadow-xl hover:-translate-y-1 transition-all border-b-4 border-b-emerald-500">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Ingresos Confirmados</p>
                  <p className="text-3xl font-black text-emerald-600">${Number(appointments.filter(a => a.status === 'confirmada' || a.status === 'completada').reduce((sum, a) => sum + Number(a.paymentAmount || 0), 0)).toFixed(0)}</p>
                  <p className="text-xs text-gray-400 mt-1">{appointments.filter(a => a.status === 'confirmada' || a.status === 'completada').length} citas</p>
                </div>
                <div className="rounded-[2rem] p-6 text-center hover:shadow-xl hover:-translate-y-1 transition-all border-b-4 border-b-amber-500">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Pendiente Aprobación</p>
                  <p className="text-3xl font-black text-amber-600">{appointments.filter(a => a.status === 'pendiente_aprobacion').length}</p>
                  <p className="text-xs text-gray-400 mt-1">requieren acción</p>
                </div>
                <div className="rounded-[2rem] p-6 text-center hover:shadow-xl hover:-translate-y-1 transition-all border-b-4 border-b-red-500">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Canceladas/Rechazadas</p>
                  <p className="text-3xl font-black text-red-600">{appointments.filter(a => ['cancelada_paciente', 'cancelada_medico', 'rechazada'].includes(a.status)).length}</p>
                  <p className="text-xs text-gray-400 mt-1">con reembolsos pendientes</p>
                </div>
              </div>

              {/* Pending Approvals Alert */}
              {appointments.filter(a => a.status === 'pendiente_aprobacion').length > 0 && (
                <div className="glass rounded-[2rem] p-6 border-2 border-amber-200 bg-amber-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-2xl">⏳</div>
                      <div>
                        <h3 className="font-bold text-amber-800">Citas Pendientes de Aprobación</h3>
                        <p className="text-sm text-amber-600">{appointments.filter(a => a.status === 'pendiente_aprobacion').length} citas esperando respuesta del médico</p>
                      </div>
                    </div>
                    <button
                      onClick={() => { setAdminTab('citas'); setAdminFilterStatus('pendiente_aprobacion'); }}
                      className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl transition"
                    >
                      Revisar →
                    </button>
                  </div>
                </div>
              )}

              {/* Lista de Citas Recientes */}
              <div className="glass rounded-[2.5rem] p-8">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-3xl font-black text-gray-900 font-serif">Últimas Citas</h2>
                    <p className="text-gray-500 text-sm">Monitoreo en tiempo real de la actividad clínica</p>
                  </div>
                  <button onClick={() => setAdminTab('citas')} className="text-emerald-600 font-bold text-sm hover:underline">Ver todas →</button>
                </div>

                {appointments.length === 0 ? (
                  <div className="py-20 text-center">
                    <span className="text-6xl grayscale opacity-20">📭</span>
                    <p className="mt-4 text-gray-400 font-medium">No hay actividad reciente registrada</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] border-b border-gray-100">
                          <th className="pb-4">Paciente</th>
                          <th className="pb-4">Profesional</th>
                          <th className="pb-4">Fecha / Hora</th>
                          <th className="pb-4">Estado</th>
                          <th className="pb-4 text-right">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {appointments.slice(0, 8).map(apt => (
                          <tr key={apt.id} className="group hover:bg-gray-50/50 transition-colors">
                            <td className="py-5">
                              <p className="font-bold text-gray-900">{apt.patientName}</p>
                              <p className="text-[10px] text-gray-400 font-medium">{apt.patientEmail || 'Sin email'}</p>
                            </td>
                            <td className="py-5">
                              <p className="text-sm font-bold text-gray-700">Dr. {apt.doctorName}</p>
                            </td>
                            <td className="py-5">
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-gray-900">{apt.date}</span>
                                <span className="text-[10px] font-bold text-emerald-600">{apt.time}</span>
                              </div>
                            </td>
                            <td className="py-5">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${apt.status === 'confirmada' ? 'bg-emerald-100 text-emerald-700' :
                                apt.status === 'cancelada' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                                }`}>
                                {apt.status}
                              </span>
                            </td>
                            <td className="py-5 text-right">
                              <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all">✓</button>
                                <button className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all">✕</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {showCancelModal && selectedCancelAppointment && (
            <div className="space-y-6">
              <div className="glass rounded-[2rem] p-8">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-black text-gray-900">Configuración de Pagos</h2>
                    <p className="text-gray-500 text-sm">Selecciona y configura tu pasarela de pagos favorita</p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3 mb-8">
                  <div className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${paymentGateway === 'stripe' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 bg-white hover:border-emerald-300'}`}
                    onClick={() => setPaymentGateway('stripe')}>
                    <div className="text-4xl mb-3">💳</div>
                    <h3 className="font-bold text-gray-900">Stripe</h3>
                    <p className="text-xs text-gray-500 mt-1">Pagos internacionales con tarjeta</p>
                    <span className="inline-block mt-2 px-2 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">MÁS POPULAR</span>
                  </div>
                  <div className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${paymentGateway === 'paypal' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-300'}`}
                    onClick={() => setPaymentGateway('paypal')}>
                    <div className="text-4xl mb-3">🅿️</div>
                    <h3 className="font-bold text-gray-900">PayPal</h3>
                    <p className="text-xs text-gray-500 mt-1">Pagos con cuenta PayPal</p>
                    <span className="inline-block mt-2 px-2 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-full">INTERNACIONAL</span>
                  </div>
                  <div className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${paymentGateway === 'mercadopago' ? 'border-amber-500 bg-amber-50' : 'border-gray-200 bg-white hover:border-amber-300'}`}
                    onClick={() => setPaymentGateway('mercadopago')}>
                    <div className="text-4xl mb-3">💸</div>
                    <h3 className="font-bold text-gray-900">MercadoPago</h3>
                    <p className="text-xs text-gray-500 mt-1">Ideal para Latinoamérica</p>
                    <span className="inline-block mt-2 px-2 py-1 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-full">LATAM</span>
                  </div>
                </div>

                <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200">
                  <h3 className="font-bold text-gray-900 mb-4">Configuración de {paymentGateway === 'stripe' ? 'Stripe' : paymentGateway === 'paypal' ? 'PayPal' : 'MercadoPago'}</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">API Key / Client ID</label>
                      <input
                        type="text"
                        value={paymentApiKey}
                        onChange={(e) => setPaymentApiKey(e.target.value)}
                        placeholder="sk_live_..."
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Secret Key / Client Secret</label>
                      <input
                        type="password"
                        value={paymentSecretKey}
                        onChange={(e) => setPaymentSecretKey(e.target.value)}
                        placeholder="••••••••••••••••"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={paymentTestMode}
                        onChange={(e) => setPaymentTestMode(e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-sm font-medium text-gray-700">Modo pruebas (sandbox)</span>
                    </label>
                    <button
                      onClick={() => {
                        localStorage.setItem('medify_payment_config', JSON.stringify({
                          gateway: paymentGateway,
                          apiKey: paymentApiKey,
                          secretKey: paymentSecretKey,
                          testMode: paymentTestMode
                        }));
                        alert('Configuración guardada correctamente');
                      }}
                      className="ml-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition"
                    >
                      Guardar Configuración
                    </button>
                  </div>
                </div>
              </div>

              <div className="glass rounded-[2rem] p-8">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Transacciones Recientes</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-gray-400 text-[10px] font-black uppercase tracking-widest border-b border-gray-100">
                        <th className="pb-4">ID</th>
                        <th className="pb-4">Fecha</th>
                        <th className="pb-4">Paciente</th>
                        <th className="pb-4">Monto</th>
                        <th className="pb-4">Método</th>
                        <th className="pb-4">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {appointments.filter(a => a.paymentAmount).map(apt => (
                        <tr key={apt.id}>
                          <td className="py-4 text-sm font-bold text-gray-900">#{apt.id}</td>
                          <td className="py-4 text-sm text-gray-900">{apt.date}</td>
                          <td className="py-4 font-medium text-gray-900">{apt.patientName}</td>
                          <td className="py-4 text-sm font-bold text-emerald-600">${apt.paymentAmount}</td>
                          <td className="py-4 text-xs text-gray-600">{apt.paymentMethod || 'Tarjeta'}</td>
                          <td className="py-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${apt.status === 'pendiente_aprobacion' ? 'bg-amber-100 text-amber-700' :
                                ['confirmada', 'completada'].includes(apt.status) ? 'bg-emerald-100 text-emerald-700' :
                                  'bg-gray-100 text-gray-700'
                              }`}>
                              {apt.status === 'pendiente_aprobacion' ? 'Pendiente' : 'Completado'}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {appointments.filter(a => a.paymentAmount).length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-gray-400">No hay transacciones registradas</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Staff Médico */}
          {adminTab === 'doctores' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-gray-900">Staff Médico</h2>
                  <p className="text-gray-500 text-sm">Gestión de profesionales de la salud</p>
                </div>
                <button onClick={() => {
                  setEditingDoctorId(null); setDoctorForm({
                    name: '', specialty: '', secondarySpecialty: '', email: '', phone: '', city: '', country: 'Colombia', yearsExperience: '', consultationFee: '', about: '', username: '', password: '', imageUrl: '',
                    matriculaNacionalFront: '', matriculaNacionalBack: '',
                    matriculaProvincialFront: '', matriculaProvincialBack: '',
                    documentoAdicional1: '', documentoAdicional2: '',
                    servicios: [
                      { tipo: 'online', precio: '', direccionConsultorio: '', direccionConsultorio2: '', activo: true },
                      { tipo: 'consultorio', precio: '', direccionConsultorio: '', direccionConsultorio2: '', activo: false },
                      { tipo: 'domicilio', precio: '', direccionConsultorio: '', direccionConsultorio2: '', activo: false }
                    ]
                  }); setShowDoctorFormModal(true);
                }} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition">
                  + Agregar Médico
                </button>
              </div>

              {doctors.length === 0 ? (
                <div className="glass rounded-[2.5rem] p-20 text-center border-2 border-dashed border-gray-100">
                  <div className="text-6xl mb-6 grayscale opacity-20">👨‍⚕️</div>
                  <h3 className="text-xl font-bold text-gray-400">No hay médicos registrados</h3>
                  <p className="text-gray-300 text-sm mt-2">Agrega tu primer médico para comenzar</p>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {doctors.map(d => {
                    const docItems = [
                      { label: 'Matr. Nac. Frente', src: d.matriculaNacionalFront },
                      { label: 'Matr. Nac. Reverso', src: d.matriculaNacionalBack },
                      { label: 'Matr. Prov. Frente', src: d.matriculaProvincialFront },
                      { label: 'Matr. Prov. Reverso', src: d.matriculaProvincialBack },
                      { label: 'Doc. Adicional 1', src: d.documentoAdicional1 },
                      { label: 'Doc. Adicional 2', src: d.documentoAdicional2 },
                    ].filter(doc => doc.src && doc.src.length > 10);
                    return (
                      <div key={d.id} className={`bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all ${d.activo === 1 ? 'border-l-[6px] border-l-emerald-500' : 'border-l-[6px] border-l-gray-200'}`}>
                        <div className="p-5 space-y-4">
                          {/* Header */}
                          <div className="flex items-center gap-4">
                            {d.imageUrl && d.imageUrl !== '/doctor-valeria.svg' ? (
                              <img src={d.imageUrl} alt={d.name} className="w-14 h-14 rounded-full object-cover ring-2 ring-emerald-200 shadow-sm" />
                            ) : (
                              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center font-bold text-white text-lg shadow-md">
                                {d.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-gray-900 truncate">{d.name}</p>
                              <p className="text-sm text-gray-500">{d.specialty}</p>
                              <span className={`inline-block mt-1.5 px-2.5 py-1 text-[10px] font-black rounded-full uppercase tracking-wider border ${
                                d.activo === 1 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-600 border-red-200'
                              }`}>{d.activo === 1 ? 'Activo' : 'Inactivo'}</span>
                            </div>
                          </div>

                          <div className="border-t border-gray-100" />

                          {/* Info */}
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Email</p>
                              <p className="text-gray-700 truncate">{d.email}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Teléfono</p>
                              <p className="text-gray-700">{d.phone || 'No registrado'}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Ubicación</p>
                              <p className="text-gray-700">{d.city}, {d.country}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Honorarios</p>
                              <p className="text-emerald-600 font-bold">${d.consultationFee || 0} / consulta</p>
                            </div>
                          </div>

                          <div className="border-t border-gray-100" />

                          {/* Documents section */}
                          {docItems.length > 0 ? (
                            <div className="space-y-2">
                              <p className="text-xs font-black text-gray-400 uppercase tracking-widest">📄 Documentos ({docItems.length})</p>
                              <div className="grid grid-cols-3 gap-2">
                                {docItems.map((doc, idx) => (
                                  <button
                                    key={idx}
                                    onClick={() => setFullScreenImage(doc.src!)}
                                    title={`Ver: ${doc.label}`}
                                    className="group relative aspect-square rounded-xl overflow-hidden border-2 border-gray-100 hover:border-emerald-400 transition-all shadow-sm hover:shadow-md"
                                  >
                                    <img
                                      src={doc.src!}
                                      alt={doc.label}
                                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center">
                                      <span className="text-white text-lg opacity-0 group-hover:opacity-100 transition-opacity">🔍</span>
                                    </div>
                                    <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-1 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <p className="text-white text-[9px] font-bold truncate text-center">{doc.label}</p>
                                    </div>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-100 rounded-xl">
                              <span className="text-amber-400 text-sm">⚠️</span>
                              <p className="text-xs text-amber-600 font-medium">Sin documentos adjuntos</p>
                            </div>
                          )}

                          <div className="border-t border-gray-100" />

                          {/* Actions */}
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => { setPreviewFichaId(d.specialtyId || 2); }}
                              className="py-2.5 bg-white border border-gray-200 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700 text-gray-600 font-bold rounded-xl text-sm transition"
                            >
                              📋 Ver ficha
                            </button>
                            <button
                              onClick={() => { setEditingDoctorId(d.id); setDoctorForm(d); setShowDoctorFormModal(true); }}
                              className="py-2.5 bg-white border border-gray-200 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-700 text-gray-600 font-bold rounded-xl text-sm transition"
                            >
                              ✏️ Editar
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Base Pacientes */}
          {adminTab === 'pacientes' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-gray-900">Base de Pacientes</h2>
                  <p className="text-gray-500 text-sm">{patients.length} pacientes registrados</p>
                </div>
              </div>

              {patients.length === 0 ? (
                <div className="glass rounded-[2.5rem] p-20 text-center border-2 border-dashed border-gray-100">
                  <div className="text-6xl mb-6 grayscale opacity-20">👥</div>
                  <h3 className="text-xl font-bold text-gray-400">No hay pacientes registrados</h3>
                  <p className="text-gray-300 text-sm mt-2">Los pacientes se registrarán cuando agenden su primera cita</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-gray-400 text-[10px] font-black uppercase tracking-widest border-b border-gray-100">
                        <th className="pb-4">Nombre</th>
                        <th className="pb-4">Email</th>
                        <th className="pb-4">Teléfono</th>
                        <th className="pb-4">Documento</th>
                        <th className="pb-4">Estado</th>
                        <th className="pb-4">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {patients.map(p => (
                        <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="py-4">
                            <p className="font-bold text-gray-900">{p.fullName || p.nombre_completo}</p>
                          </td>
                          <td className="py-4 text-sm text-gray-600">{p.email}</td>
                          <td className="py-4 text-sm text-gray-600">{p.phone || p.telefono || '-'}</td>
                          <td className="py-4 text-sm text-gray-600">{p.documentId || p.documento_identidad || '-'}</td>
                          <td className="py-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${p.activo === 1 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                              }`}>
                              {p.activo === 1 ? 'Activo' : 'Inactivo'}
                            </span>
                          </td>
                          <td className="py-4">
                            <button
                              onClick={async () => {
                                setSelectedPatientId(p.id);
                                setPatientHistoryLoading(true);
                                try {
                                  const historyData = await apiClient.get(`/pacientes/${p.id}/historia`);
                                  setPatientHistoryData(historyData || []);
                                } catch (error) {
                                  console.error('Error fetching patient history:', error);
                                  setPatientHistoryData([]);
                                } finally {
                                  setPatientHistoryLoading(false);
                                  setShowPatientHistoryModal(true);
                                }
                              }}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-full transition"
                              disabled={patientHistoryLoading}
                            >
                              {patientHistoryLoading ? 'Cargando...' : 'Ver historial'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Gestión Citas */}
          {adminTab === 'citas' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-gray-900">Gestión de Citas</h2>
                  <p className="text-gray-500 text-sm">{appointments.length} citas registradas</p>
                </div>
                <div className="flex gap-4">
                  <select
                    value={adminFilterStatus}
                    onChange={e => setAdminFilterStatus(e.target.value)}
                    className="px-4 py-2 rounded-xl border border-gray-200 text-sm"
                  >
                    <option value="todos">Todos los estados</option>
                    <option value="pendiente_aprobacion">Pendiente Aprobación</option>
                    <option value="confirmada">Confirmada</option>
                    <option value="completada">Completada</option>
                    <option value="cancelada_paciente">Cancelada por Paciente</option>
                    <option value="cancelada_medico">Cancelada por Médico</option>
                    <option value="rechazada">Rechazada</option>
                  </select>
                </div>
              </div>

              {appointments.length === 0 ? (
                <div className="glass rounded-[2.5rem] p-20 text-center border-2 border-dashed border-gray-100">
                  <div className="text-6xl mb-6 grayscale opacity-20">📅</div>
                  <h3 className="text-xl font-bold text-gray-400">No hay citas registradas</h3>
                  <p className="text-gray-300 text-sm mt-2">Las citas aparecerán cuando los pacientes agenden</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-gray-400 text-[10px] font-black uppercase tracking-widest border-b border-gray-100">
                        <th className="pb-4">ID</th>
                        <th className="pb-4">Paciente</th>
                        <th className="pb-4">Médico</th>
                        <th className="pb-4">Fecha / Hora</th>
                        <th className="pb-4">Tipo</th>
                        <th className="pb-4">Estado</th>
                        <th className="pb-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {appointments
                        .filter(a => adminFilterStatus === 'todos' || a.status === adminFilterStatus)
                        .map(apt => (
                          <tr key={apt.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="py-4">
                              <span className="text-sm font-bold text-gray-900">#{apt.id}</span>
                            </td>
                            <td className="py-4">
                              <p className="font-bold text-gray-900">{apt.patientName}</p>
                              <p className="text-[10px] text-gray-400">{apt.patientEmail}</p>
                            </td>
                            <td className="py-4">
                              <p className="text-sm font-bold text-emerald-700">Dr. {apt.doctorName}</p>
                            </td>
                            <td className="py-4">
                              <span className="text-sm font-bold text-gray-900">{apt.date}</span>
                              <span className="text-[10px] font-bold text-emerald-600 ml-1">{apt.time}</span>
                            </td>
                            <td className="py-4 text-sm text-gray-600">{apt.appointmentType || 'online'}</td>
                            <td className="py-4">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${apt.status === 'confirmada' ? 'bg-emerald-100 text-emerald-700' :
                                  apt.status === 'pendiente_aprobacion' ? 'bg-amber-100 text-amber-700' :
                                    apt.status === 'completada' ? 'bg-blue-100 text-blue-700' :
                                      'bg-red-100 text-red-700'
                                }`}>
                                {apt.status.replace(/_/g, ' ')}
                              </span>
                            </td>
                            <td className="py-4 text-right">
                              <button
                                onClick={async () => {
                                  setSelectedPatientId(apt.patientId);
                                  setPatientHistoryLoading(true);
                                  try {
                                    const historyData = await apiClient.get(`/pacientes/${apt.patientId}/historia`);
                                    const record = (historyData || []).filter(
                                      (h: any) => h.cita_id === apt.id || h.appointmentId === apt.id
                                    );
                                    setPatientHistoryData(record);
                                  } catch (error) {
                                    console.error('Error fetching history:', error);
                                    setPatientHistoryData([]);
                                  } finally {
                                    setPatientHistoryLoading(false);
                                    setShowPatientHistoryModal(true);
                                  }
                                }}
                                className="px-3 py-1 bg-gray-600 text-white text-xs rounded-lg hover:bg-gray-700 transition-colors"
                              >
                                Ver Detalle
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Notificaciones */}
          {adminTab === 'notificaciones' && (
            <div className="space-y-6">
              <div className="glass rounded-[2rem] p-8 border border-emerald-100 bg-emerald-50/20">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <h2 className="text-2xl font-black text-gray-900">Gestión de Alertas</h2>
                    <p className="text-gray-500 text-sm">Selecciona un médico para configurar su flujo de comunicación</p>
                  </div>
                  <div className="flex items-center gap-4 bg-white p-2 rounded-2xl border border-gray-200 shadow-sm">
                    <span className="text-xs font-black text-gray-400 uppercase tracking-widest ml-3">Médico:</span>
                    <select
                      value={notifSelectedDoctorId || ''}
                      onChange={(e) => setNotifSelectedDoctorId(Number(e.target.value))}
                      className="bg-transparent border-none outline-none text-sm font-bold text-emerald-700 pr-8"
                    >
                      <option value="">Seleccionar profesional...</option>
                      {doctors.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {notifSelectedDoctorId ? (
                <NotificacionSettings doctorId={notifSelectedDoctorId} />
              ) : (
                <div className="bg-white rounded-[2.5rem] p-20 text-center border-2 border-dashed border-gray-100">
                  <div className="text-6xl mb-6 grayscale opacity-20">👨‍⚕️</div>
                  <h3 className="text-xl font-bold text-gray-400">Selecciona un médico arriba para comenzar</h3>
                  <p className="text-gray-300 text-sm mt-2">Cada profesional tiene su propia configuración de alertas y recordatorios</p>
                </div>
              )}
            </div>
          )}

          {/* Reembolsos */}
          {adminTab === 'reembolsos' && (
            <div className="space-y-6">
              <div className="glass rounded-[2rem] p-8">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-black text-gray-900">Gestión de Reembolsos</h2>
                    <p className="text-gray-500 text-sm">Seguimiento de reembolsos procesados y pendientes</p>
                  </div>
                  <button
                    onClick={() => apiClient.post('/citas/auto-approve-timeout').then(() => alert('Timeout processes executed')).catch(() => alert('Error'))}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold rounded-xl transition"
                  >
                    Procesar Timeouts (5h)
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-3 mb-8">
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                    <p className="text-xs font-bold text-emerald-600 uppercase mb-1">Completados</p>
                    <p className="text-2xl font-black text-emerald-700">{appointments.filter(a => ['cancelada_paciente', 'cancelada_medico', 'rechazada'].includes(a.status)).length}</p>
                  </div>
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                    <p className="text-xs font-bold text-amber-600 uppercase mb-1">Pendiente Aprobación</p>
                    <p className="text-2xl font-black text-amber-700">{appointments.filter(a => a.status === 'pendiente_aprobacion').length}</p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                    <p className="text-xs font-bold text-blue-600 uppercase mb-1">Total Reembolsado</p>
                    <p className="text-2xl font-black text-blue-700">${Number(appointments.filter(a => ['cancelada_paciente', 'cancelada_medico', 'rechazada'].includes(a.status)).reduce((sum, a) => sum + Number(a.paymentAmount || 0), 0)).toFixed(0)}</p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-gray-400 text-[10px] font-black uppercase tracking-widest border-b border-gray-100">
                        <th className="pb-4">ID Cita</th>
                        <th className="pb-4">Paciente</th>
                        <th className="pb-4">Médico</th>
                        <th className="pb-4">Fecha Original</th>
                        <th className="pb-4">Monto Original</th>
                        <th className="pb-4">Estado Cita</th>
                        <th className="pb-4 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {appointments
                        .filter(a => ['cancelada_paciente', 'cancelada_medico', 'rechazada', 'pendiente_aprobacion'].includes(a.status))
                        .map(apt => (
                          <tr key={apt.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="py-4">
                              <span className="text-sm font-bold text-gray-900">#{apt.id}</span>
                            </td>
                            <td className="py-4">
                              <p className="font-medium text-gray-900">{apt.patientName}</p>
                            </td>
                            <td className="py-4">
                              <p className="text-sm text-emerald-700">{apt.doctorName}</p>
                            </td>
                            <td className="py-4">
                              <p className="text-sm text-gray-900">{apt.date}</p>
                              <p className="text-[10px] text-gray-400">{apt.time}</p>
                            </td>
                            <td className="py-4">
                              <p className="text-sm font-bold text-emerald-600">${apt.paymentAmount || 0}</p>
                            </td>
                            <td className="py-4">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${apt.status === 'pendiente_aprobacion' ? 'bg-amber-100 text-amber-700' :
                                  'bg-red-100 text-red-700'
                                }`}>
                                {apt.status.replace(/_/g, ' ')}
                              </span>
                            </td>
                            <td className="py-4 text-right">
                              <button
                                onClick={() => setAdminSelectedAppointment(apt)}
                                className="px-3 py-1 bg-gray-600 text-white text-xs rounded-lg hover:bg-gray-700 transition-colors"
                              >
                                Ver Detalle
                              </button>
                            </td>
                          </tr>
                        ))}
                      {appointments.filter(a => ['cancelada_paciente', 'cancelada_medico', 'rechazada', 'pendiente_aprobacion'].includes(a.status)).length === 0 && (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-gray-400">
                            No hay reembolsos pendientes
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  };

  // Doctor Form Modal
  const renderDoctorFormModal = () => {
    if (!showDoctorFormModal) return null;

    const allSpecialties = [
      'Medicina General', 'Medicina Familiar', 'Pediatría', 'Ginecología', 'Obstetricia',
      'Cirugía General', 'Cirugía Plástica', 'Ortopedia', 'Traumatología', 'Neurología',
      'Neurocirugía', 'Cardiología', 'Dermatología', 'Oftalmología', 'Otorrinolaringología',
      'Psiquiatría', 'Psicología', 'Endocrinología', 'Gastroenterología', 'Urología',
      'Nefrología', 'Pneumología', 'Reumatología', 'Oncología', 'Hematología',
      'Geriatría', 'Medicina Interna', 'Alergología', 'Infectología', 'Medicina del Trabajo',
      'Medicina Legal', 'Fisiatría', 'Medicina Deportiva', 'Nutrición', 'Odontología'
    ];

    const allCountries = [
      { name: 'Colombia', cities: ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena', 'Cúcuta', 'Bucaramanga', 'Pereira', 'Manizales', 'Ibagué', 'Pasto', 'Neiva', 'Villavicencio', 'Armenia', 'Santa Marta', 'Montería', 'Sincelejo', 'Popayán', 'Valledupar', 'Tunja', 'Riohacha', 'Quibdó', 'Floridablanca', 'Buenaventura', 'Tuluá', 'Cartago', 'Girardot', 'Buga', 'Sogamoso', 'Facatativá', 'Los Andes'] },
      { name: 'Argentina', cities: ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza', 'La Plata', 'Tucumán', 'Salta', 'Santa Fe', 'Mar del Plata', 'San Juan', 'Resistencia', 'Neuquén', 'Santiago del Estero', 'Corrientes', 'San Salvador de Jujuy', 'Bahía Blanca', 'Posadas', 'Formosa', 'San Luis', 'Catamarca', 'La Rioja', 'Río Cuarto', 'San Rafael', 'Comodoro Rivadavia', 'Concordia', 'San Fernando del Valle de Catamarca'] },
      { name: 'Chile', cities: ['Santiago', 'Puente Alto', 'Maipú', 'La Florida', 'Las Condes', 'Providencia', 'Ñuñoa', 'San Bernardo', 'Pudahuel', 'Peñalolén', 'La Pintana', 'Ñiquén', 'Concón', 'Valparaíso', 'Viña del Mar', 'Talcahuano', 'Concepción', 'Temuco', 'Rancagua', 'Arica', 'Talca', 'Chillán', 'Coquimbo', 'Puerto Montt', 'Puerto Varas', 'Osorno'] },
      { name: 'México', cities: ['Ciudad de México', 'Guadalajara', 'Monterrey', 'Puebla', 'Tijuana', 'León', 'Juárez', 'Zapopan', 'Mérida', 'San Luis Potosí', 'Querétaro', 'Mérida', 'Aguascalientes', 'Hermosillo', 'Saltillo', 'Mexicali', 'Culiacán', 'Cancún', 'Querétaro', 'Morelia', 'Chihuahua', 'Tampico', 'Pachuca', 'Toluca', 'Durango', 'Veracruz', 'Xalapa'] },
      { name: 'Perú', cities: ['Lima', 'Arequipa', 'Trujillo', 'Chiclayo', 'Piura', 'Iquitos', 'Cusco', 'Chimbote', 'Huánuco', 'Tarapoto', 'Ica', 'Juliaca', 'Ayacucho', 'Chincha Alta', 'Cajamarca', 'Pucallpa', 'Tumbes', 'Huacho', 'Tarifa', 'Moquegua', 'Abancay', 'Nazca', 'Pisco', 'Yurimaguas', 'Tarma', 'Cerro de Pasco'] },
      { name: 'Venezuela', cities: ['Caracas', 'Maracaibo', 'Valencia', 'Barquisimeto', 'Maracay', 'Ciudad Guayana', 'Barcelona', 'Maturín', 'Petare', 'Turmero', 'Barinas', 'Ciudad Bolívar', 'Cumaná', 'Mérida', 'Cabimas', 'Baruta', 'Los Teques', 'Puerto La Cruz', 'Punto Fijo', 'Guarenas', 'Acarigua', 'San Cristóbal', 'Guatire', 'Ciudad Ojeda', 'Coro', 'Calabozo'] },
      { name: 'Ecuador', cities: ['Quito', 'Guayaquil', 'Cuenca', 'Santo Domingo', 'Ambato', 'Portoviejo', 'Loja', 'Esmeraldas', 'Riobamba', 'Ibarra', 'Quevedo', 'Latacunga', 'Riobamba', 'Milagro', 'El Oro', 'Zamora', 'Puyo', 'Tulcán', 'Santa Elena', 'Macas', 'Zhuta', 'Galapagos'] },
      { name: 'Panamá', cities: ['Ciudad de Panamá', 'San Miguelito', 'Tocumen', 'David', 'Colón', 'Las Cumbres', 'La Chorrera', 'Puerto Pilón', 'Santiago', 'Bugaba', 'Capira', 'Arraiján', 'Chame', 'San Carlos', 'Antón', 'Penonomé', 'Alcalde Díaz', 'Pacora', 'Cañitas', 'Vista Hermosa'] },
      { name: 'Costa Rica', cities: ['San José', 'Alajuela', 'Cartago', 'Heredia', 'Liberia', 'Puntarenas', 'Limón', 'San Ramón', 'Curridabat', 'Desamparados', 'Turrialba', 'Quepos', 'San Vicente', 'San Marcos', 'Santa Cruz', 'Nicoya', 'Golfito', 'Bocas del Toro', 'Palmar', 'Cipreses'] },
      { name: 'Uruguay', cities: ['Montevideo', 'Salto', 'Maldonado', 'Paysandú', 'Las Piedras', 'Rivera', 'Melo', 'Artigas', 'Durazno', 'Tacuarembó', 'Mercedes', 'San José de Mayo', 'Cerro Largo', 'Florida', 'Santana do Livramento', 'Trinidad', 'San Bautista', 'Canelones', 'Rocha', 'Lago Merín'] },
      { name: 'España', cities: ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Zaragoza', 'Málaga', 'Murcia', 'Palma de Mallorca', 'Las Palmas de Gran Canaria', 'Bilbao', 'Alicante', 'Córdoba', 'Valladolid', 'Vigo', 'Gijón', 'Granada', 'Elche', 'Oviedo', 'Santa Cruz de Tenerife', 'Santander', 'Toledo', 'Salamanca', 'Santiago de Compostela', 'San Sebastián', 'Cádiz', 'Segovia'] },
      { name: 'Estados Unidos', cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville', 'Fort Worth', 'Columbus', 'Charlotte', 'San Francisco', 'Indianapolis', 'Seattle', 'Denver', 'Washington', 'Boston', 'Detroit', 'Nashville', 'Memphis', 'Portland', 'Las Vegas'] },
      { name: 'Otro', cities: ['Otra ciudad'] }
    ];

    const selectedCountryData = allCountries.find(c => c.name === doctorForm.country) || allCountries[0];
    const citiesForCountry = selectedCountryData.cities;

    const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setDoctorForm({ ...doctorForm, imageUrl: reader.result as string });
        };
        reader.readAsDataURL(file);
      }
    };

    const handleCountryChange = (country: string) => {
      const countryData = allCountries.find(c => c.name === country);
      setDoctorForm({ ...doctorForm, country, city: countryData?.cities[0] || '' });
    };

    const handleMatriculaNacionalFrontChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setDoctorForm({ ...doctorForm, matriculaNacionalFront: reader.result as string });
        };
        reader.readAsDataURL(file);
      }
    };

    const handleMatriculaNacionalBackChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setDoctorForm({ ...doctorForm, matriculaNacionalBack: reader.result as string });
        };
        reader.readAsDataURL(file);
      }
    };

    const handleMatriculaProvincialFrontChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setDoctorForm({ ...doctorForm, matriculaProvincialFront: reader.result as string });
        };
        reader.readAsDataURL(file);
      }
    };

    const handleMatriculaProvincialBackChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setDoctorForm({ ...doctorForm, matriculaProvincialBack: reader.result as string });
        };
        reader.readAsDataURL(file);
      }
    };

    const handleDocumentoAdicional1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setDoctorForm({ ...doctorForm, documentoAdicional1: reader.result as string });
        };
        reader.readAsDataURL(file);
      }
    };

    const handleDocumentoAdicional2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setDoctorForm({ ...doctorForm, documentoAdicional2: reader.result as string });
        };
        reader.readAsDataURL(file);
      }
    };

    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-900/80 backdrop-blur-md p-4 animate-in">
        <div className="max-w-2xl w-full bg-white rounded-[2.5rem] p-8 shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-black text-gray-900">{editingDoctorId ? 'Editar Médico' : 'Agregar Médico'}</h3>
            <button onClick={() => setShowDoctorFormModal(false)} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 text-xl">✕</button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-1">Nombre Completo *</label>
              <input type="text" value={doctorForm.name} onChange={e => setDoctorForm({ ...doctorForm, name: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500" required />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">País</label>
              <select value={doctorForm.country} onChange={e => handleCountryChange(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500 bg-white">
                {allCountries.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Ciudad</label>
              <select value={doctorForm.city} onChange={e => setDoctorForm({ ...doctorForm, city: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500 bg-white">
                <option value="">Seleccionar ciudad...</option>
                {citiesForCountry.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Especialidad *</label>
              <select value={doctorForm.specialty} onChange={e => setDoctorForm({ ...doctorForm, specialty: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500 bg-white" required>
                <option value="">Seleccionar especialidad...</option>
                {allSpecialties.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Segunda Especialidad</label>
              <select value={doctorForm.secondarySpecialty || ''} onChange={e => setDoctorForm({ ...doctorForm, secondarySpecialty: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500 bg-white">
                <option value="">Ninguna</option>
                {allSpecialties.filter(s => s !== doctorForm.specialty).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Email *</label>
              <input type="email" value={doctorForm.email} onChange={e => setDoctorForm({ ...doctorForm, email: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500" required />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Teléfono</label>
              <input type="text" value={doctorForm.phone} onChange={e => setDoctorForm({ ...doctorForm, phone: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Años de Experiencia</label>
              <input type="number" value={doctorForm.yearsExperience} onChange={e => setDoctorForm({ ...doctorForm, yearsExperience: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500" min="0" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Precio Consulta (USD)</label>
              <input type="text" value={doctorForm.consultationFee} onChange={e => setDoctorForm({ ...doctorForm, consultationFee: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500" placeholder="50" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Usuario (login)</label>
              <input type="text" value={doctorForm.username} onChange={e => setDoctorForm({ ...doctorForm, username: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Zona Horaria</label>
              <select value={doctorForm.timezone} onChange={e => setDoctorForm({ ...doctorForm, timezone: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500 bg-white">
                {(() => {
                  try {
                    const zones = Intl.supportedValuesOf('timeZone');
                    const now = new Date();
                    return zones.map(tz => {
                      const offset = new Intl.DateTimeFormat('es', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(now).find(p => p.type === 'timeZoneName')?.value || '';
                      const label = tz.split('/').pop()!.replace(/_/g, ' ');
                      return <option key={tz} value={tz}>{label} ({offset}) — {tz}</option>;
                    });
                  } catch {
                    return <option value="America/Bogota">América/Bogotá (UTC-5)</option>;
                  }
                })()}
              </select>
              <p className="text-xs text-gray-400 mt-1">Selecciona la zona horaria del médico. Se usa para mostrar las citas en su hora local.</p>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">{editingDoctorId ? 'Nueva Contraseña (dejar vacío para no cambiar)' : 'Contraseña *'}</label>
              <input type="password" value={doctorForm.password} onChange={e => setDoctorForm({ ...doctorForm, password: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500" placeholder={editingDoctorId ? '••••••••' : ''} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-1">Foto de Perfil</label>
              <div className="flex items-center gap-4">
                <label className="px-4 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 font-bold rounded-xl cursor-pointer transition">
                  📁 Examinar...
                  <input type="file" accept="image/*" onChange={handleImageFileChange} className="hidden" />
                </label>
                {doctorForm.imageUrl && (
                  <img src={doctorForm.imageUrl} alt="Preview" className="w-12 h-12 rounded-full object-cover" />
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">JPEG, PNG o JPG. Máx 2MB</p>
            </div>

            {/* Documentos Adicionales */}
            <div className="md:col-span-2 mt-4">
              <label className="block text-sm font-bold text-gray-700 mb-3">Documentos Adicionales</label>
              
              <div className="grid md:grid-cols-2 gap-4">
                {/* Matrícula Nacional - Frente */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Matrícula Nacional - Frente</label>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-xs font-bold rounded-lg cursor-pointer transition">
                      📁 Examinar
                      <input type="file" accept="image/*" onChange={handleMatriculaNacionalFrontChange} className="hidden" />
                    </label>
                    {doctorForm.matriculaNacionalFront && (
                      <span className="text-xs text-green-600">✓</span>
                    )}
                  </div>
                </div>

                {/* Matrícula Nacional - Reverso */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Matrícula Nacional - Reverso</label>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-xs font-bold rounded-lg cursor-pointer transition">
                      📁 Examinar
                      <input type="file" accept="image/*" onChange={handleMatriculaNacionalBackChange} className="hidden" />
                    </label>
                    {doctorForm.matriculaNacionalBack && (
                      <span className="text-xs text-green-600">✓</span>
                    )}
                  </div>
                </div>

                {/* Matrícula Provincial - Frente */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Matrícula Provincial - Frente</label>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-xs font-bold rounded-lg cursor-pointer transition">
                      📁 Examinar
                      <input type="file" accept="image/*" onChange={handleMatriculaProvincialFrontChange} className="hidden" />
                    </label>
                    {doctorForm.matriculaProvincialFront && (
                      <span className="text-xs text-green-600">✓</span>
                    )}
                  </div>
                </div>

                {/* Matrícula Provincial - Reverso */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Matrícula Provincial - Reverso</label>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-xs font-bold rounded-lg cursor-pointer transition">
                      📁 Examinar
                      <input type="file" accept="image/*" onChange={handleMatriculaProvincialBackChange} className="hidden" />
                    </label>
                    {doctorForm.matriculaProvincialBack && (
                      <span className="text-xs text-green-600">✓</span>
                    )}
                  </div>
                </div>

                {/* Documento Adicional 1 - Opcional */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Documento Adicional 1 (Opcional)</label>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg cursor-pointer transition">
                      📁 Examinar
                      <input type="file" accept="image/*" onChange={handleDocumentoAdicional1Change} className="hidden" />
                    </label>
                    {doctorForm.documentoAdicional1 && (
                      <span className="text-xs text-green-600">✓</span>
                    )}
                  </div>
                </div>

                {/* Documento Adicional 2 - Opcional */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Documento Adicional 2 (Opcional)</label>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg cursor-pointer transition">
                      📁 Examinar
                      <input type="file" accept="image/*" onChange={handleDocumentoAdicional2Change} className="hidden" />
                    </label>
                    {doctorForm.documentoAdicional2 && (
                      <span className="text-xs text-green-600">✓</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Tipos de Consulta / Servicios */}
            <div className="md:col-span-2 mt-4">
              <label className="block text-sm font-bold text-gray-700 mb-3">Tipos de Consulta</label>
              <div className="space-y-3">
                {['online', 'consultorio', 'domicilio'].map((tipo) => {
                  const servicio = doctorForm.servicios.find(s => s.tipo === tipo);
                  const isActive = servicio?.activo || false;
                  const precio = servicio?.precio || '';
                  const direccion = servicio?.direccionConsultorio || '';

                  return (
                    <div key={tipo} className={`p-4 rounded-xl border ${isActive ? 'border-emerald-300 bg-emerald-50' : 'border-gray-200 bg-gray-50'}`}>
                      <div className="flex items-center gap-3 mb-2">
                        <input
                          type="checkbox"
                          checked={isActive}
                          onChange={(e) => {
                            const nuevosServicios = doctorForm.servicios.map(s =>
                              s.tipo === tipo ? { ...s, activo: e.target.checked } : s
                            );
                            setDoctorForm({ ...doctorForm, servicios: nuevosServicios });
                          }}
                          className="w-4 h-4 text-emerald-600 rounded"
                        />
                        <label className="font-bold text-gray-800 capitalize">
                          {tipo === 'online' ? '🖥️ Consulta Online' : tipo === 'consultorio' ? '🏥 Consulta en Consultorio' : '🏠 Visita a Domicilio'}
                        </label>
                      </div>
                      {isActive && (
                        <div className="grid gap-3 md:grid-cols-2 ml-7">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Precio (USD)</label>
                            <input
                              type="text"
                              value={precio}
                              onChange={(e) => {
                                const nuevosServicios = doctorForm.servicios.map(s =>
                                  s.tipo === tipo ? { ...s, precio: e.target.value } : s
                                );
                                setDoctorForm({ ...doctorForm, servicios: nuevosServicios });
                              }}
                              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                              placeholder="Ej: 50"
                            />
                          </div>
                          {tipo === 'consultorio' && (
                            <>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Dirección 1</label>
                                <input
                                  type="text"
                                  value={direccion}
                                  onChange={(e) => {
                                    const nuevosServicios = doctorForm.servicios.map(s =>
                                      s.tipo === tipo ? { ...s, direccionConsultorio: e.target.value } : s
                                    );
                                    setDoctorForm({ ...doctorForm, servicios: nuevosServicios });
                                  }}
                                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                  placeholder="Ej: Calle 123 #45-67"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Dirección 2 (opcional)</label>
                                <input
                                  type="text"
                                  value={servicio?.direccionConsultorio2 || ''}
                                  onChange={(e) => {
                                    const nuevosServicios = doctorForm.servicios.map(s =>
                                      s.tipo === tipo ? { ...s, direccionConsultorio2: e.target.value } : s
                                    );
                                    setDoctorForm({ ...doctorForm, servicios: nuevosServicios });
                                  }}
                                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                  placeholder="Ej: Cra 45 #67-89"
                                />
                              </div>
                            </>
                          )}
                          {tipo === 'domicilio' && (
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">Dirección del paciente</label>
                              <input
                                type="text"
                                value={direccion}
                                onChange={(e) => {
                                  const nuevosServicios = doctorForm.servicios.map(s =>
                                    s.tipo === tipo ? { ...s, direccionConsultorio: e.target.value } : s
                                  );
                                  setDoctorForm({ ...doctorForm, servicios: nuevosServicios });
                                }}
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                placeholder="El paciente la proporciona"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-1">Biografía / Acerca de</label>
              <textarea value={doctorForm.about} onChange={e => setDoctorForm({ ...doctorForm, about: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500" rows={3} />
            </div>
          </div>

          <div className="flex gap-4 mt-8">
            <button onClick={() => setShowDoctorFormModal(false)} className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition">Cancelar</button>
            <button onClick={handleCreateDoctor} className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition">{editingDoctorId ? 'Guardar Cambios' : 'Crear Médico'}</button>
          </div>
        </div>
      </div>
    );
  };

  // Admin Appointment Details Modal
  const renderAdminAppointmentModal = () => {
    if (!selectedAdminAppointment) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4" onClick={() => setSelectedAdminAppointment(null)}>
        <div className="relative max-w-4xl w-full bg-white rounded-2xl p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
          <button onClick={() => setSelectedAdminAppointment(null)} className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-xl">✕</button>

          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <p className="text-sm font-bold text-gray-700">Nombre del paciente</p>
                <p className="text-gray-900">{selectedAdminAppointment.patientName}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-bold text-gray-700">Fecha de la cita</p>
                <p className="text-gray-900">{selectedAdminAppointment.date} a las {selectedAdminAppointment.time}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-bold text-gray-700">Doctor asignado</p>
                <p className="text-gray-900">Dr. {selectedAdminAppointment.doctorName}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-bold text-gray-700">Estado</p>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${selectedAdminAppointment.status === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                    selectedAdminAppointment.status === 'confirmada' ? 'bg-emerald-100 text-emerald-800' :
                      selectedAdminAppointment.status === 'reprogramada' ? 'bg-blue-100 text-blue-800' :
                        selectedAdminAppointment.status === 'cancelada' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                  }`}>
                  {selectedAdminAppointment.status === 'pendiente' ? 'Pendiente' :
                    selectedAdminAppointment.status === 'confirmada' ? 'Confirmada' :
                      selectedAdminAppointment.status === 'reprogramada' ? 'Reprogramada' :
                        selectedAdminAppointment.status === 'cancelada' ? 'Cancelada' : 'Desconocido'}
                </span>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-bold text-gray-700">Tipo de consulta</p>
                <p className="text-gray-900">{selectedAdminAppointment.appointmentType === 'online' ? 'Consulta Virtual' : selectedAdminAppointment.appointmentType === 'consultorio' ? 'Consultorio Médico' : 'Visita a Domicilio'}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-bold text-gray-700">Método de pago</p>
                <p className="text-gray-900">{selectedAdminAppointment.paymentMethod === 'card' ? 'Tarjeta de Crédito/Débito' : selectedAdminAppointment.paymentMethod === 'transfer' ? 'Transferencia Bancaria' : selectedAdminAppointment.paymentMethod === 'mercadopago' ? 'Mercado Pago' : selectedAdminAppointment.paymentMethod === 'paypal' ? 'PayPal' : 'Efectivo'}</p>
              </div>
            </div>

            {selectedAdminAppointment.pathologySummary && (
              <div className="space-y-4">
                <p className="text-sm font-bold text-gray-700">Motivo de la consulta</p>
                <p className="text-gray-800">{selectedAdminAppointment.pathologySummary}</p>
              </div>
            )}

            {selectedAdminAppointment.imageData && (
              <div className="space-y-4">
                <p className="text-sm font-bold text-gray-700">Imágenes adjuntas / Exámenes</p>
                <div className="relative group cursor-zoom-in rounded-xl overflow-hidden border-2 border-emerald-100">
                  <img
                    src={selectedAdminAppointment.imageData}
                    alt="Examen médico adjunto"
                    className="w-full h-64 object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-white font-bold text-sm uppercase tracking-widest">Ampliar Imagen</span>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6">
              <button
                onClick={() => setSelectedAdminAppointment(null)}
                className="w-full py-3 bg-gray-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-gray-800 transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderPatientHistoryModal = () => {
    if (!showPatientHistoryModal || !selectedPatientId || patientHistoryLoading) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4" onClick={e => {
        if (e.target === e.currentTarget) {
          setShowPatientHistoryModal(false);
          setSelectedPatientId(null);
          setPatientHistoryLoading(false);
        }
      }}>
        <div className="relative max-w-4xl w-full max-h-[90vh] bg-white rounded-2xl p-6 shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
          <div className="flex justify-between items-start mb-6 no-print">
            <div>
              <span className="text-xs font-black text-emerald-600 uppercase tracking-widest">Historial Médico</span>
              <h3 className="text-2xl font-black text-gray-900 mb-2">Historia Clínica del Paciente</h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="text-gray-500 hover:text-gray-700 text-sm font-bold no-print"
              >
                🖨️ Imprimir
              </button>
              <button onClick={() => {
                setShowPatientHistoryModal(false);
                setSelectedPatientId(null);
                setPatientHistoryLoading(false);
              }} className="text-gray-500 hover:text-gray-700 text-2xl font-bold">✕</button>
            </div>
          </div>

          <div id="printable-patient-history" className="flex-1 overflow-y-auto px-4 py-4">
            {patientHistoryLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
              </div>
            ) : (
              <>
                {patientHistoryData && patientHistoryData.length > 0 ? (
                  patientHistoryData.map((historia, index) => (
                    <div key={historia.id || index} className="mb-8 last:mb-0">
                      <div className="flex items-center gap-3 mb-3 bg-emerald-50/50 px-4 py-2 rounded-lg">
                        <div className="flex-1 h-px bg-emerald-200" />
                        <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest whitespace-nowrap">
                          {historia.appointmentDate
                            ? new Date(historia.appointmentDate).toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
                            : 'Fecha no disponible'}
                        </span>
                        <div className="flex-1 h-px bg-emerald-200" />
                      </div>
                      <div className="border border-gray-200 rounded-xl bg-white shadow-sm p-5">
                      <div className="flex justify-between items-start mb-4 bg-emerald-50 -mx-5 -mt-5 px-5 py-3 rounded-t-xl border-b border-emerald-100">
                        <span className="text-xs font-black text-emerald-700 uppercase tracking-widest">Historia Clínica</span>
                        <span className="text-xs font-medium text-emerald-600">{historia.appointmentDate || 'Fecha no disponible'}</span>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-bold text-gray-700">Doctor:</p>
                        <p className="text-gray-800">Dr. {historia.doctorName || 'No especificado'} ({historia.doctorSpecialty || 'Especialidad no especificada'})</p>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-bold text-gray-700">Motivo de consulta:</p>
                        <p className="text-gray-800">{historia.reason || 'No especificado'}</p>
                      </div>

                      {historia.symptoms && (
                        <div className="space-y-2">
                          <p className="text-sm font-bold text-gray-700">Síntomas principales:</p>
                          <p className="text-gray-800">{historia.symptoms}</p>
                        </div>
                      )}

                      {historia.evolution && (
                        <div className="space-y-2">
                          <p className="text-sm font-bold text-gray-700">Tiempo de evolución:</p>
                          <p className="text-gray-800">{historia.evolution}</p>
                        </div>
                      )}

                      {historia.diagnosis && (
                        <div className="space-y-2">
                          <p className="text-sm font-bold text-gray-700">Diagnóstico presuntivo:</p>
                          <p className="text-gray-800">{historia.diagnosis}</p>
                        </div>
                      )}

                      {historia.treatment && (
                        <div className="space-y-2">
                          <p className="text-sm font-bold text-gray-700">Tratamiento indicado:</p>
                          <p className="text-gray-800">{historia.treatment}</p>
                        </div>
                      )}

                      {historia.prescribedMeds && (
                        <div className="space-y-2">
                          <p className="text-sm font-bold text-gray-700">Medicamentos recetados:</p>
                          <p className="text-gray-800">{historia.prescribedMeds}</p>
                        </div>
                      )}

                      {historia.recommendations && (
                        <div className="space-y-2">
                          <p className="text-sm font-bold text-gray-700">Recomendaciones:</p>
                          <p className="text-gray-800">{historia.recommendations}</p>
                        </div>
                      )}

                      {historia.followUp && (
                        <div className="space-y-2">
                          <p className="text-sm font-bold text-gray-700">Seguimiento:</p>
                          <p className="text-gray-800">{historia.followUp}</p>
                        </div>
                      )}

                      {historia.vitalSigns && Object.keys(historia.vitalSigns).length > 0 && (
                        <div className="space-y-4">
                          <p className="text-sm font-bold text-gray-700">Signos vitales:</p>
                          <div className="grid grid-cols-2 gap-4">
                            {historia.vitalSigns.bloodPressure && (
                              <div className="text-center">
                                <p className="text-xs font-medium text-gray-500">Presión arterial</p>
                                <p className="text-sm font-bold">{historia.vitalSigns.bloodPressure}</p>
                              </div>
                            )}
                            {historia.vitalSigns.heartRate && (
                              <div className="text-center">
                                <p className="text-xs font-medium text-gray-500">Frecuencia cardíaca</p>
                                <p className="text-sm font-bold">{historia.vitalSigns.heartRate} lpm</p>
                              </div>
                            )}
                            {historia.vitalSigns.temperature && (
                              <div className="text-center">
                                <p className="text-xs font-medium text-gray-500">Temperatura</p>
                                <p className="text-sm font-bold">{historia.vitalSigns.temperature} °C</p>
                              </div>
                            )}
                            {historia.vitalSigns.oxygenSaturation && (
                              <div className="text-center">
                                <p className="text-xs font-medium text-gray-500">Oxígeno en sangre</p>
                                <p className="text-sm font-bold">{historia.vitalSigns.oxygenSaturation}%</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-xs font-medium text-gray-500">Fecha de registro: {historia.createdAt ? new Date(historia.createdAt).toLocaleDateString() : 'No disponible'}</p>
                      </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No hay historial clínico disponible para este paciente.</p>
                  </div>
                )}

                {!patientHistoryData && !patientHistoryLoading && (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No se pudo cargar el historial clínico.</p>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="mt-4 no-print">
            <button
              onClick={() => {
                setShowPatientHistoryModal(false);
                setSelectedPatientId(null);
                setPatientHistoryLoading(false);
                setPatientHistoryData([]);
              }}
              className="w-full py-3 bg-gray-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-gray-800 transition"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  };

  // MODALS
  const renderNewsDetail = () => {
    if (!selectedNews) return null;
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
        {renderHeader()}
        <main className="mx-auto max-w-3xl px-4 py-8">
          <button onClick={() => setCurrentPage('landing')} className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-medium mb-6 transition">
            <span>←</span> Volver a Inicio
          </button>

          <article className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-emerald-100">
            <header className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full uppercase tracking-wider">
                  Noticia de Salud
                </span>
                <span className="text-gray-400 text-sm">{selectedNews.date}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
                {selectedNews.title}
              </h1>
            </header>

            {selectedNews.imageUrl && (
              <div className="relative h-64 sm:h-96 w-full mb-8 rounded-2xl overflow-hidden shadow-md">
                <img
                  src={selectedNews.imageUrl}
                  alt={selectedNews.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="prose prose-emerald max-w-none">
              <p className="text-lg text-gray-600 mb-6 leading-relaxed font-medium">
                {selectedNews.summary}
              </p>
              <div className="text-gray-800 leading-relaxed space-y-4 whitespace-pre-wrap">
                {selectedNews.content}
              </div>
            </div>

            <footer className="mt-12 pt-8 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold">
                  M
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">Equipo Médico Medify</p>
                  <p className="text-xs text-gray-500">Publicado el {selectedNews.date}</p>
                </div>
              </div>
              <button
                onClick={() => setCurrentPage('landing')}
                className="w-full sm:w-auto px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 transition-all active:scale-95"
              >
                Cerrar Noticia
              </button>
            </footer>
          </article>
        </main>
      </div>
    );
  };

  const handleUpdatePatient = async () => {
    if (!editPatientData) return;
    try {
      await apiClient.put(`/pacientes/${editPatientData.id}`, {
        fullName: editPatientData.nombre_completo || editPatientData.fullName,
        email: editPatientData.email,
        phone: editPatientData.telefono || editPatientData.phone,
        direccion: editPatientData.direccion,
        documentId: editPatientData.documento_identidad || editPatientData.documentId
      });
      alert('Paciente actualizado correctamente');
      setShowEditPatientForm(false);
      // Refresh data
      loadInitialData();
      if (selectedAdminPatient?.id === editPatientData.id) {
        setSelectedAdminPatient({ ...selectedAdminPatient, ...editPatientData });
      }
    } catch (e: any) {
      alert('Error al actualizar: ' + (e.message || 'Error desconocido'));
    }
  };

  const fetchClinicalData = async (appointmentId: number) => {
    try {
      const history = await apiClient.get(`/historias/${selectedAdminPatient?.id}`);
      const record = history.find((h: any) => h.cita_id === appointmentId || h.appointmentId === appointmentId);
      setAppointmentClinicalData(record || null);
    } catch (e) {
      setAppointmentClinicalData(null);
    }
  };

  useEffect(() => {
    if (selectedAdminAppointment) {
      fetchClinicalData(selectedAdminAppointment.id);
    } else {
      setAppointmentClinicalData(null);
    }
  }, [selectedAdminAppointment]);

  const renderModals = () => {
    return (
      <>
        {/* Login Modal */}
        {showLoginModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4 animate-in" onClick={() => { setShowLoginModal(false); setLoginError(''); setLoginErrorVisible(false); }}>
            <div className="max-w-md w-full bg-white rounded-[2.5rem] p-8 shadow-2xl" onClick={e => e.stopPropagation()}>
              <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Bienvenido</h2>
              <p className="text-gray-500 mb-8 text-sm">Ingresa tus credenciales de paciente</p>
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Email</label>
                  <input type="email" placeholder="ejemplo@correo.com" value={loginEmail} onChange={e => { setLoginEmail(e.target.value); setLoginError(''); }} className="w-full p-4 rounded-2xl border border-gray-100 bg-white shadow-inner outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Contraseña</label>
                  <input type="password" placeholder="••••••••" value={loginPassword} onChange={e => { setLoginPassword(e.target.value); setLoginError(''); setLoginErrorVisible(false); }} className="w-full p-4 rounded-2xl border border-gray-100 bg-white shadow-inner outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all" />
                </div>
                {loginErrorVisible && loginError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-sm text-red-600">{loginError}</p>
                  </div>
                )}
                <button onClick={() => handleLogin(loginEmail, loginPassword)} className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200 transition-all active:scale-[0.98]">
                  Entrar al Portal
                </button>
                <div className="text-center pt-4">
                  <button onClick={() => { setShowLoginModal(false); setCurrentPage('register'); }} className="text-emerald-600 font-bold text-sm hover:text-emerald-700 transition">¿Eres nuevo? Regístrate aquí</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Admin Modal */}
        {showAdminModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowAdminModal(false)}>
            <div className="max-w-md w-full rounded-2xl bg-white p-6" onClick={e => e.stopPropagation()}>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Admin</h2>
              <input type="password" placeholder="Contraseña" value={adminPassword} onChange={e => { setAdminPassword(e.target.value); setAdminLoginError(''); }} className="w-full p-3 rounded-xl border border-gray-200 mb-4" />
              {adminLoginError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl mb-4">
                  <p className="text-sm text-red-600">{adminLoginError}</p>
                </div>
              )}
              <button onClick={() => handleAdminLogin(adminPassword)} className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl">Entrar</button>
            </div>
          </div>
        )}

        {/* Doctor Login Modal */}
        {showDoctorLoginModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowDoctorLoginModal(false)}>
            <div className="max-w-md w-full rounded-2xl bg-white p-6" onClick={e => e.stopPropagation()}>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Soy Médico</h2>
              <div className="space-y-4">
                <input type="text" placeholder="Usuario" value={doctorEmail} onChange={e => { setDoctorEmail(e.target.value); setDoctorLoginError(''); }} className="w-full p-3 rounded-xl border border-gray-200" />
                <input type="password" placeholder="Contraseña" value={doctorPassword} onChange={e => { setDoctorPassword(e.target.value); setDoctorLoginError(''); }} className="w-full p-3 rounded-xl border border-gray-200" />
                {doctorLoginError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-sm text-red-600">{doctorLoginError}</p>
                  </div>
                )}
                <button onClick={handleDoctorLogin} className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl">Entrar</button>
              </div>
            </div>
          </div>
        )}

        {/* Success Modal */}
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => { setShowSuccessModal(false); setCurrentPage('patient-portal'); }}>
            <div className="max-w-md w-full rounded-2xl bg-white p-6 text-center">
              <div className="h-16 w-16 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
                <span className="text-3xl">✅</span>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">¡Cita Confirmada!</h2>
              <p className="text-gray-600 mb-4">Recibirás un correo de confirmación.</p>
              <button className="px-6 py-3 bg-emerald-600 text-white font-bold rounded-xl">Aceptar</button>
            </div>
          </div>
        )}

        {/* Registration Success Modal */}
        {showRegistrationSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => { setShowRegistrationSuccess(false); setCurrentPage('booking'); }}>
            <div className="max-w-md w-full rounded-2xl bg-white p-6 text-center shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="h-16 w-16 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
                <span className="text-3xl">✅</span>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">¡Registro exitoso!</h2>
              <p className="text-gray-600 mb-6">Tu cuenta ha sido creada correctamente. Ahora puedes agendar tu cita.</p>
              <button onClick={() => { setShowRegistrationSuccess(false); setCurrentPage('booking'); }} className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition">
                Ir a agendar cita
              </button>
            </div>
          </div>
        )}

        {/* Modal Rechazar Cita */}
        {showRejectModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4" onClick={() => setShowRejectModal(false)}>
            <div className="max-w-md w-full bg-white rounded-2xl p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Rechazar Solicitud</h3>
              <p className="text-gray-600 mb-4">¿Estás seguro de rechazar esta solicitud de cita? Se devolverá el dinero al paciente.</p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Motivo del rechazo (opcional)</label>
                  <textarea
                    value={rejectReason}
                    onChange={e => setRejectReason(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 resize-none"
                    rows={3}
                    placeholder="El médico puede indicar un motivo..."
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowRejectModal(false)}
                    className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={async () => {
                      if (selectedAppointmentId && currentDoctor) {
                        try {
                          await apiClient.put(`/citas/${selectedAppointmentId}/rechazar`, {
                            doctorId: currentDoctor.id,
                            causa_rechazo: rejectReason
                          });
                          setPendingAppointments(pendingAppointments.filter(a => a.id !== selectedAppointmentId));
                          setShowRejectModal(false);
                          setRejectReason('');
                          setSelectedAppointmentId(null);
                          alert('Solicitud rechazada. El paciente será notificado y se procesará el reembolso.');
                        } catch (error) {
                          alert('Error al rechazar la solicitud');
                        }
                      }
                    }}
                    className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition"
                  >
                    Rechazar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Proponer Fecha */}
        {showProposeDateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4" onClick={() => setShowProposeDateModal(false)}>
            <div className="max-w-md w-full bg-white rounded-2xl p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Proponer Nueva Fecha</h3>
              <p className="text-gray-600 mb-4">Selecciona una fecha y hora alternativa para la cita.</p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nueva Fecha</label>
                  <input
                    type="date"
                    value={proposedDate}
                    onChange={e => setProposedDate(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nueva Hora</label>
                  <select
                    value={proposedTime}
                    onChange={e => setProposedTime(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200"
                  >
                    <option value="">Selecciona una hora</option>
                    {['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'].map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mensaje (opcional)</label>
                  <textarea
                    value={rejectReason}
                    onChange={e => setRejectReason(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 resize-none"
                    rows={2}
                    placeholder="Mensaje adicional para el paciente..."
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowProposeDateModal(false);
                      setProposedDate('');
                      setProposedTime('');
                      setRejectReason('');
                      setSelectedAppointmentId(null);
                    }}
                    className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={async () => {
                      if (selectedAppointmentId && currentDoctor && proposedDate && proposedTime) {
                        try {
                          await apiClient.put(`/citas/${selectedAppointmentId}/proponer-fecha`, {
                            doctorId: currentDoctor.id,
                            fecha_propuesta: `${proposedDate} ${proposedTime}:00`,
                            mensaje: rejectReason || 'El médico propone esta nueva fecha para tu cita.'
                          });
                          setShowProposeDateModal(false);
                          setProposedDate('');
                          setProposedTime('');
                          setRejectReason('');
                          setSelectedAppointmentId(null);
                          alert('Fecha propuesta enviada al paciente.');
                        } catch (error) {
                          alert('Error al proponer fecha');
                        }
                      }
                    }}
                    disabled={!proposedDate || !proposedTime}
                    className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition disabled:opacity-50"
                  >
                    Enviar Propuesta
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

  // Admin Appointment Detail Modal
        {selectedAdminAppointment && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/80 backdrop-blur-md p-4 animate-in" onClick={() => setSelectedAdminAppointment(null)}>
            <div className="max-w-2xl w-full bg-white rounded-[2.5rem] p-0 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
              <div className="p-8 pb-0 flex justify-between items-start mb-6">
                <div>
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Detalle de Consulta #{selectedAdminAppointment.id}</span>
                  <h3 className="text-2xl font-black text-gray-900 mt-1">Información de la Cita</h3>
                </div>
                <button onClick={() => setSelectedAdminAppointment(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
              </div>

              <div className="p-8 pt-0 overflow-y-auto custom-scrollbar flex-1 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Fecha y Hora</p>
                    <p className="text-sm font-bold text-gray-900">{selectedAdminAppointment.date} a las {selectedAdminAppointment.time}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Doctor Asignado</p>
                    <p className="text-sm font-bold text-gray-900">Dr. {selectedAdminAppointment.doctorName}</p>
                  </div>
                </div>

                <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100">
                  <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-tighter mb-2">Motivo de Consulta</p>
                  <p className="text-sm text-gray-800 leading-relaxed italic">"{selectedAdminAppointment.pathologySummary || 'No se especificó motivo'}"</p>
                </div>

                {selectedAdminAppointment.imageData && (
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter mb-3 ml-1">Imágenes Adjuntas / Exámenes</p>
                    <div className="relative group cursor-zoom-in rounded-2xl overflow-hidden border-2 border-emerald-100">
                      <img
                        src={selectedAdminAppointment.imageData}
                        alt="Examen adjunto"
                        className="w-full h-48 object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-white font-bold text-xs uppercase tracking-widest">Ampliar Imagen</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${selectedAdminAppointment.status === 'confirmada' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                    <span className="text-xs font-bold text-gray-600 uppercase tracking-widest">{selectedAdminAppointment.status}</span>
                  </div>
                  <div className="flex gap-2">
                    {selectedAdminAppointment.imageData && (
                      <button
                        onClick={() => setFullScreenImage(selectedAdminAppointment.imageData)}
                        className="px-4 py-3 bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-emerald-200 transition-all"
                      >
                        Ampliar Imagen
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedAdminAppointment(null)}
                      className="px-6 py-3 bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-black transition-all"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>

                {appointmentClinicalData && (
                  <div className="mt-6 pt-6 border-t border-gray-100">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Datos Clínicos de la Consulta</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                        <p className="text-[9px] text-gray-400 font-bold uppercase">Tensión Arterial</p>
                        <p className="text-sm font-black text-emerald-600">{appointmentClinicalData.pa_sistolica || '—'}/{appointmentClinicalData.pa_diastolica || '—'} <span className="text-[10px] text-gray-400 font-normal">mmHg</span></p>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                        <p className="text-[9px] text-gray-400 font-bold uppercase">Frec. Cardíaca</p>
                        <p className="text-sm font-black text-emerald-600">{appointmentClinicalData.frecuencia_cardiaca || '—'} <span className="text-[10px] text-gray-400 font-normal">bpm</span></p>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                        <p className="text-[9px] text-gray-400 font-bold uppercase">Temperatura</p>
                        <p className="text-sm font-black text-emerald-600">{appointmentClinicalData.temperatura || '—'} <span className="text-[10px] text-gray-400 font-normal">°C</span></p>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                        <p className="text-[9px] text-gray-400 font-bold uppercase">Saturación O2</p>
                        <p className="text-sm font-black text-emerald-600">{appointmentClinicalData.saturacion_o2 || '—'} <span className="text-[10px] text-gray-400 font-normal">%</span></p>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mt-4">
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Síntomas Principales</p>
                        <p className="text-xs text-gray-700 leading-relaxed">{appointmentClinicalData.sintomas_principales || 'No registrados'}</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Antecedentes</p>
                        <p className="text-xs text-gray-700 leading-relaxed">
                          <span className="font-bold">Patológicos:</span> {appointmentClinicalData.antecedentes_patologicos || 'Ninguno'}<br />
                          <span className="font-bold">Familiares:</span> {appointmentClinicalData.antecedentes_familiares || 'Ninguno'}
                        </p>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mt-4">
                      <div className="p-4 bg-emerald-50/30 rounded-2xl border border-emerald-100">
                        <p className="text-[10px] text-emerald-600 font-bold uppercase mb-1">Tratamiento e Indicaciones</p>
                        <p className="text-xs text-gray-700 leading-relaxed">{appointmentClinicalData.tratamiento_indicado || 'Sin tratamiento registrado'}</p>
                      </div>
                      <div className="p-4 bg-emerald-50/30 rounded-2xl border border-emerald-100">
                        <p className="text-[10px] text-emerald-600 font-bold uppercase mb-1">Medicación Recetada</p>
                        <p className="text-xs text-gray-700 leading-relaxed">{appointmentClinicalData.medicacion_recetada || 'Sin medicación'}</p>
                      </div>
                    </div>

                    <div className="mt-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Diagnóstico / Hallazgos Relevantes</p>
                      <p className="text-xs text-gray-700 leading-relaxed">{appointmentClinicalData.hallazgos_relevantes || appointmentClinicalData.diagnostico_presuntivo || 'Sin hallazgos registrados.'}</p>
                    </div>

                    {appointmentClinicalData.recomendaciones && (
                      <div className="mt-4 p-4 border-l-4 border-emerald-500 bg-emerald-50 rounded-r-2xl">
                        <p className="text-[10px] text-emerald-700 font-bold uppercase mb-1">Recomendaciones Adicionales</p>
                        <p className="text-xs text-gray-700 leading-relaxed">{appointmentClinicalData.recomendaciones}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Admin Patient Detail Modal */}
        {selectedAdminPatient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-md p-4 animate-in" onClick={() => setSelectedAdminPatient(null)}>
            <div className="max-w-4xl w-full bg-white rounded-[3rem] p-0 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
              <div className="bg-gray-900 p-8 text-white relative">
                <button onClick={() => setSelectedAdminPatient(null)} className="absolute top-6 right-6 text-white/50 hover:text-white text-2xl">✕</button>
                <div className="flex items-end gap-6">
                  <div className="w-24 h-24 bg-emerald-500 rounded-3xl flex items-center justify-center text-4xl shadow-xl shadow-emerald-900/20">
                    {selectedAdminPatient.nombre_completo?.[0] || selectedAdminPatient.fullName?.[0]}
                  </div>
                  <div>
                    <h2 className="text-3xl font-black">{selectedAdminPatient.nombre_completo || selectedAdminPatient.fullName}</h2>
                    <p className="text-emerald-400 font-bold tracking-widest uppercase text-xs mt-1">Ficha Clínica Centralizada</p>
                  </div>
                </div>
              </div>

              <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
                <div className="grid md:grid-cols-3 gap-8">
                  {/* Info General */}
                  <div className="md:col-span-1 space-y-6">
                    <div>
                      <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Información de Contacto</h3>
                      <div className="space-y-3 bg-gray-50 p-5 rounded-2xl border border-gray-100">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400 font-bold">Email</span>
                          <span className="text-sm font-bold text-gray-900">{selectedAdminPatient.email}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400 font-bold">Teléfono</span>
                          <span className="text-sm font-bold text-gray-900">{selectedAdminPatient.telefono || selectedAdminPatient.phone || 'N/A'}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400 font-bold">Documento</span>
                          <span className="text-sm font-mono text-gray-600">{selectedAdminPatient.documento_identidad || selectedAdminPatient.documentId || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Datos Personales</h3>
                      <div className="space-y-3 bg-gray-50 p-5 rounded-2xl border border-gray-100">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400 font-bold">Fecha Nacimiento</span>
                          <span className="text-sm font-bold text-gray-900">{selectedAdminPatient.fecha_nacimiento || selectedAdminPatient.birthDate || 'N/A'}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400 font-bold">Dirección</span>
                          <span className="text-sm font-bold text-gray-900">{selectedAdminPatient.direccion || 'No registrada'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Historial de Visitas */}
                  <div className="md:col-span-2">
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Historial de Visitas / Citas</h3>
                    <div className="space-y-4">
                      {appointments.filter(a => a.patientId === parseInt(selectedAdminPatient.id)).length === 0 ? (
                        <div className="text-center py-10 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                          <p className="text-gray-400 text-sm italic">No registra visitas en el sistema</p>
                        </div>
                      ) : (
                        appointments
                          .filter(a => a.patientId === parseInt(selectedAdminPatient.id))
                          .map(visit => (
                            <div key={visit.id} className="glass p-5 rounded-2xl flex items-center justify-between hover:border-emerald-200 transition-all">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 text-xl font-bold">
                                  {visit.date.split('-')[2]}
                                </div>
                                <div>
                                  <p className="text-sm font-black text-gray-900">Dr. {visit.doctorName}</p>
                                  <p className="text-[10px] text-gray-400 font-bold uppercase">{visit.date} • {visit.time}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${visit.status === 'confirmada' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'
                                  }`}>
                                  {visit.status}
                                </span>
                                <button
                                  onClick={() => setSelectedAdminAppointment(visit)}
                                  className="text-[10px] text-emerald-600 font-bold mt-1 hover:underline cursor-pointer"
                                >
                                  Ver Detalles →
                                </button>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setEditPatientData({ ...selectedAdminPatient });
                    setShowEditPatientForm(true);
                  }}
                  className="px-6 py-3 bg-white border border-gray-200 text-gray-600 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-gray-100 transition-all"
                >
                  Editar Información
                </button>
                <button
                  onClick={() => {
                    const patientName = selectedAdminPatient.nombre_completo || selectedAdminPatient.fullName;
                    alert(`Redirigiendo al flujo de reserva para ${patientName}.`);
                    setSelectedAdminPatient(null);
                    setCurrentPage('landing'); // O el flujo de booking directamente si estuviera separado
                    setTimeout(() => {
                      const bookingSection = document.getElementById('booking');
                      if (bookingSection) bookingSection.scrollIntoView({ behavior: 'smooth' });
                    }, 500);
                  }}
                  className="px-6 py-3 bg-emerald-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all"
                >
                  Nueva Cita
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Patient Modal */}
        {showEditPatientForm && editPatientData && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-900/80 backdrop-blur-md p-4 animate-in">
            <div className="max-w-md w-full bg-white rounded-[2.5rem] p-0 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
              <div className="p-8 pb-4">
                <h3 className="text-2xl font-black text-gray-900">Editar Perfil</h3>
              </div>
              <div className="p-8 pt-0 overflow-y-auto custom-scrollbar flex-1 space-y-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Nombre Completo</label>
                  <input
                    type="text"
                    value={editPatientData.nombre_completo || editPatientData.fullName}
                    onChange={e => setEditPatientData({ ...editPatientData, nombre_completo: e.target.value, fullName: e.target.value })}
                    className="w-full p-4 rounded-2xl border border-gray-100 bg-white outline-none focus:border-emerald-500 transition-all mt-1"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email</label>
                  <input
                    type="email"
                    value={editPatientData.email}
                    onChange={e => setEditPatientData({ ...editPatientData, email: e.target.value })}
                    className="w-full p-4 rounded-2xl border border-gray-100 bg-white outline-none focus:border-emerald-500 transition-all mt-1"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Teléfono</label>
                  <input
                    type="tel"
                    value={editPatientData.telefono || editPatientData.phone}
                    onChange={e => setEditPatientData({ ...editPatientData, telefono: e.target.value, phone: e.target.value })}
                    className="w-full p-4 rounded-2xl border border-gray-100 bg-white outline-none focus:border-emerald-500 transition-all mt-1"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Dirección</label>
                  <input
                    type="text"
                    value={editPatientData.direccion || ''}
                    onChange={e => setEditPatientData({ ...editPatientData, direccion: e.target.value })}
                    className="w-full p-4 rounded-2xl border border-gray-100 bg-white outline-none focus:border-emerald-500 transition-all mt-1"
                  />
                </div>
              </div>
              <div className="p-6 bg-gray-50 border-t border-gray-100 flex gap-3">
                <button onClick={() => setShowEditPatientForm(false)} className="flex-1 py-4 bg-gray-100 text-gray-500 font-bold rounded-2xl">Cancelar</button>
                <button onClick={handleUpdatePatient} className="flex-1 py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200">Guardar Cambios</button>
              </div>
            </div>
          </div>
        )}

        {/* Full Screen Image Viewer */}
        {fullScreenImage && (
          <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 sm:p-20 animate-in" onClick={() => setFullScreenImage(null)}>
            <button className="absolute top-10 right-10 text-white/50 hover:text-white text-4xl">✕</button>
            <img src={fullScreenImage} alt="Examen ampliado" className="max-w-full max-h-full object-contain shadow-2xl rounded-lg" />
          </div>
        )}

        {/* Consentimiento Modal */}
        <ConsentimientoModal
          isOpen={showConsentimiento}
          onClose={() => { setShowConsentimiento(false); setPendingRegisterData(null); }}
          onAccept={handleAcceptConsentAndRegister}
        />
      </>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 mx-auto border-4 border-emerald-200 border-t-emerald-600 rounded-full mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  const renderClinicalRecordModal = () => {
    console.log('renderClinicalRecordModal called, clinicalRecord:', clinicalRecord);
    if (!clinicalRecord) return null;

    const defaultSpecialtyId = 2;
    
    return (
      <MedicalRecordForm
        citaId={clinicalRecord.appointmentId}
        pacienteId={clinicalRecord.patientId}
        doctorId={clinicalRecord.doctorId || 1}
        especialidadId={clinicalRecord.specialtyId || defaultSpecialtyId}
        patientName={clinicalRecord.patientName}
        date={clinicalRecord.date}
        time={clinicalRecord.time}
        onClose={() => setClinicalRecord(null)}
      />
    );
  };

  const renderPreviewFichaModal = () => {
    if (!previewFichaId) return null;
    return (
      <MedicalRecordForm
        citaId={-1}
        pacienteId={-1}
        doctorId={-1}
        especialidadId={previewFichaId}
        patientName="Previsualización"
        date={new Date().toLocaleDateString('es-CO')}
        time={new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
        onClose={() => setPreviewFichaId(null)}
        preview
      />
    );
  };

  const renderHistoryModal = () => {
    if (!selectedHistoryModal) return null;
    const h = selectedHistoryModal;
    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-900/80 backdrop-blur-md p-4 animate-in">
        <div className="max-w-3xl w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
          <div className="bg-gradient-to-r from-emerald-600 to-teal-500 px-8 py-6 flex justify-between items-start">
            <div>
              <span className="text-xs font-black text-white/70 uppercase tracking-widest">Historia Clínica</span>
              <h3 className="text-2xl font-black text-white mt-1">Cita #{h.id}</h3>
              <p className="text-sm text-white/80 mt-1">{h.doctorName} — {h.doctorSpecialty}</p>
            </div>
            <button onClick={() => setSelectedHistoryModal(null)} className="text-white/70 hover:text-white text-2xl font-bold">✕</button>
          </div>
          <div className="px-8 py-4 bg-emerald-50 border-b border-emerald-100 flex items-center gap-4">
            <div className="bg-white rounded-xl px-4 py-2 shadow-sm">
              <p className="text-[10px] text-gray-400 font-bold uppercase">Fecha</p>
              <p className="text-sm font-bold text-gray-900">{h.historyDate}</p>
            </div>
            <div className="bg-white rounded-xl px-4 py-2 shadow-sm">
              <p className="text-[10px] text-gray-400 font-bold uppercase">Hora</p>
              <p className="text-sm font-bold text-gray-900">{h.time}</p>
            </div>
            <div className="bg-white rounded-xl px-4 py-2 shadow-sm">
              <p className="text-[10px] text-gray-400 font-bold uppercase">Tipo</p>
              <p className="text-sm font-bold text-gray-900">{h.appointmentType}</p>
            </div>
          </div>
          <div className="p-8 overflow-y-auto flex-1 space-y-6">
            {h.historyReason && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">Motivo de Consulta</h4>
                <p className="text-sm text-gray-800 mt-1">{h.historyReason}</p>
              </div>
            )}
            {h.historyEvolution && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">Tiempo de Evolución</h4>
                <p className="text-sm text-gray-800 mt-1">{h.historyEvolution}</p>
              </div>
            )}
            {h.historySymptoms && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">Síntomas Principales</h4>
                <p className="text-sm text-gray-800 mt-1">{h.historySymptoms}</p>
              </div>
            )}
            {h.historyPathological && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">Antecedentes Patológicos</h4>
                <p className="text-sm text-gray-800 mt-1">{h.historyPathological}</p>
              </div>
            )}
            {h.historyFamily && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">Antecedentes Familiares</h4>
                <p className="text-sm text-gray-800 mt-1">{h.historyFamily}</p>
              </div>
            )}
            {h.historyCurrentMeds && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">Medicamentos Actuales</h4>
                <p className="text-sm text-gray-800 mt-1">{h.historyCurrentMeds}</p>
                {h.historyDose && <p className="text-xs text-gray-500 mt-1">Dosis: {h.historyDose}</p>}
                {h.historyFrequency && <p className="text-xs text-gray-500">Frecuencia: {h.historyFrequency}</p>}
              </div>
            )}
            {h.historySelfMedication && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">Automedicación</h4>
                <p className="text-sm text-gray-800 mt-1">{h.historySelfMedication}</p>
              </div>
            )}
            {(h.historyPaSystolic || h.historyPaDiastolic || h.historyHeartRate || h.historyTemperature || h.historyO2Saturation) && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider mb-3">Signos Vitales</h4>
                <div className="grid grid-cols-5 gap-3">
                  {h.historyPaSystolic && h.historyPaDiastolic && (
                    <div className="bg-blue-50 rounded-xl p-3 text-center border border-blue-100">
                      <p className="text-[10px] text-blue-600 font-bold uppercase">P/A</p>
                      <p className="text-lg font-black text-blue-800 mt-1">{h.historyPaSystolic}/{h.historyPaDiastolic}</p>
                    </div>
                  )}
                  {h.historyHeartRate && (
                    <div className="bg-red-50 rounded-xl p-3 text-center border border-red-100">
                      <p className="text-[10px] text-red-600 font-bold uppercase">FC</p>
                      <p className="text-lg font-black text-red-800 mt-1">{h.historyHeartRate}</p>
                      <p className="text-[9px] text-red-500">lpm</p>
                    </div>
                  )}
                  {h.historyTemperature && (
                    <div className="bg-orange-50 rounded-xl p-3 text-center border border-orange-100">
                      <p className="text-[10px] text-orange-600 font-bold uppercase">Temp</p>
                      <p className="text-lg font-black text-orange-800 mt-1">{h.historyTemperature}</p>
                      <p className="text-[9px] text-orange-500">°C</p>
                    </div>
                  )}
                  {h.historyO2Saturation && (
                    <div className="bg-cyan-50 rounded-xl p-3 text-center border border-cyan-100">
                      <p className="text-[10px] text-cyan-600 font-bold uppercase">SpO2</p>
                      <p className="text-lg font-black text-cyan-800 mt-1">{h.historyO2Saturation}</p>
                      <p className="text-[9px] text-cyan-500">%</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            {h.historyFindings && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">Hallazgos Relevantes</h4>
                <p className="text-sm text-gray-800 mt-1">{h.historyFindings}</p>
              </div>
            )}
            {h.historyDiagnosis && (
              <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                <h4 className="text-xs font-black text-emerald-700 uppercase tracking-wider">Diagnóstico Presuntivo</h4>
                <p className="text-sm text-emerald-900 font-medium mt-1">{h.historyDiagnosis}</p>
              </div>
            )}
            {h.historyDifferential && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">Diagnóstico Diferencial</h4>
                <p className="text-sm text-gray-800 mt-1">{h.historyDifferential}</p>
              </div>
            )}
            {h.historyStudies && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">Estudios Solicitados</h4>
                <p className="text-sm text-gray-800 mt-1">{h.historyStudies}</p>
              </div>
            )}
            {h.historyTreatment && (
              <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                <h4 className="text-xs font-black text-purple-700 uppercase tracking-wider">Tratamiento Indicado</h4>
                <p className="text-sm text-purple-900 font-medium mt-1">{h.historyTreatment}</p>
              </div>
            )}
            {h.historyPrescribed && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">Medicación Recetada</h4>
                <p className="text-sm text-gray-800 mt-1">{h.historyPrescribed}</p>
              </div>
            )}
            {h.historyRecommendations && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">Recomendaciones</h4>
                <p className="text-sm text-gray-800 mt-1">{h.historyRecommendations}</p>
              </div>
            )}
            {h.historyFollowUp && (
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider">Seguimiento</h4>
                <p className="text-sm text-gray-800 mt-1">{h.historyFollowUp}</p>
              </div>
            )}
          </div>
          <div className="px-8 py-4 border-t border-gray-100 flex justify-end">
            <button onClick={() => setSelectedHistoryModal(null)} className="px-6 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all">
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderBookingFlow = () => {
    const specialties = [
      { nombre: 'Medicina Familiar', icono: '👨‍👩‍👧‍👦' },
      { nombre: 'Medicina General', icono: '🩺' },
      { nombre: 'Pediatría', icono: '👶' },
      { nombre: 'Cardiología', icono: '❤️' },
      { nombre: 'Dermatología', icono: '🧴' },
      { nombre: 'Psiquiatría', icono: '🧠' },
      { nombre: 'Psicología', icono: '💭' },
      { nombre: 'Ortopedia', icono: '🦴' },
      { nombre: 'Otorrinolaringología', icono: '👂' },
      { nombre: 'Oftalmología', icono: '👁️' },
      { nombre: 'Urología', icono: '💧' },
      { nombre: 'Gastroenterología', icono: '🔬' },
      { nombre: 'Endocrinología', icono: '🧪' },
      { nombre: 'Neurología', icono: '⚡' },
      { nombre: 'Nutrición', icono: '🥗' },
      { nombre: 'Fisiatría', icono: '💪' },
      { nombre: 'Medicina Interna', icono: '📋' },
      { nombre: 'Neumología', icono: '🫁' },
      { nombre: 'Reumatología', icono: '🦾' },
      { nombre: 'Oncología', icono: '🎗️' },
      { nombre: 'Nefrología', icono: '🫘' },
      { nombre: 'Geriatría', icono: '👴' },
      { nombre: 'Ginecología', icono: '♀️' },
      { nombre: 'Ecografía', icono: '📺' },
      { nombre: 'Hematología', icono: '🩸' },
      { nombre: 'Infectología', icono: '🦠' },
    ];

const steps = [
    { key: 'patient-login', label: 'Iniciar Sesión', number: 0 },
    { key: 'specialty', label: 'Especialidad', number: 1 },
    { key: 'doctor', label: 'Médico', number: 2 },
    { key: 'datetime', label: 'Fecha y Hora', number: 3 },
    { key: 'summary', label: 'Resumen', number: 4 },
    { key: 'payment', label: 'Pago', number: 5 },
  ];

    const currentStepIndex = steps.findIndex(s => s.key === bookingStep);

    const renderStepIndicator = () => (
    <div className="flex items-center justify-center gap-2 mb-8">
      {steps.map((step, idx) => (
        <div key={step.key} className="flex items-center">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${idx <= currentStepIndex
              ? 'bg-emerald-600 text-white'
              : 'bg-gray-200 text-gray-500'
            }`}>
            {idx < currentStepIndex ? '✓' : step.number}
          </div>
          <span className={`ml-2 text-sm font-medium hidden sm:inline ${idx <= currentStepIndex ? 'text-gray-900' : 'text-gray-400'
            }`}>{step.label}</span>
          {idx < steps.length - 1 && (
            <div className={`w-8 sm:w-16 h-0.5 mx-2 ${idx < currentStepIndex ? 'bg-emerald-600' : 'bg-gray-200'
              }`}></div>
          )}
        </div>
      ))}
    </div>
  );

  const renderPatientLoginStep = () => (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">Iniciar Sesión para Agendar Cita</h2>
      <p className="text-gray-600 text-center mb-8">Ingresa tus credenciales para continuar</p>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Correo electrónico</label>
          <input
            type="email"
            value={bookingEmail}
            onChange={e => { setBookingEmail(e.target.value); setBookingError(''); }}
            className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500"
            placeholder="tucorreo@ejemplo.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Contraseña</label>
          <input
            type="password"
            value={bookingPassword}
            onChange={e => { setBookingPassword(e.target.value); setBookingError(''); }}
            className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500"
            placeholder="••••••••"
          />
        </div>
        {bookingError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-sm text-red-600">{bookingError}</p>
          </div>
        )}
        <button onClick={handlePatientLoginForBooking} className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition">
          Continuar
        </button>
        <div className="text-center">
          <p className="text-sm text-gray-500">¿No tienes cuenta?</p>
          <button onClick={() => { setCurrentPage('register'); setBookingEmail(''); setBookingPassword(''); setBookingError(''); }} className="mt-2 text-emerald-600 font-medium">Regístrate aquí</button>
        </div>
      </div>
    </div>
  );

  const renderSpecialtyStep = () => (
      <div>
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">¿Qué especialidad necesitas?</h2>
        <p className="text-gray-600 text-center mb-8">Selecciona la especialidad de tu médico</p>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 max-w-5xl mx-auto">
          {specialties.map((spec) => (
            <button
              key={spec.nombre}
              onClick={() => {
                setSelectedSpecialty(spec.nombre);
                const filtered = doctors.filter(d =>
                  d.specialty === spec.nombre || d.secondarySpecialty === spec.nombre
                );
                setFilteredDoctors(filtered);
                setBookingStep('doctor');
              }}
              className="bg-white rounded-xl p-4 text-center shadow-sm border border-gray-200 hover:border-emerald-500 hover:shadow-md transition-all flex flex-col items-center gap-2 min-h-[110px]"
            >
              <span className="text-3xl">{spec.icono}</span>
              <p className="text-xs font-medium text-gray-800 leading-tight">{spec.nombre}</p>
            </button>
          ))}
        </div>
      </div>
    );

    const renderDoctorStep = () => (
      <div>
        <div className="flex items-center mb-6">
          <button onClick={() => setBookingStep('specialty')} className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
            ← Volver
          </button>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">Médicos de {selectedSpecialty}</h2>
        <p className="text-gray-600 text-center mb-8">Selecciona el médico de tu preferencia</p>
        {filteredDoctors.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No hay médicos disponibles para esta especialidad</p>
            <button onClick={() => setBookingStep('specialty')} className="text-emerald-600 hover:text-emerald-700 font-medium">
              Seleccionar otra especialidad
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
            {filteredDoctors.map((doctor) => (
              <div key={doctor.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 hover:border-emerald-500 hover:shadow-lg transition-all">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-600 to-emerald-700 flex items-center justify-center text-white text-xl font-bold">
                    {doctor.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">{doctor.name}</h3>
                    <p className="text-sm text-emerald-600">{doctor.specialty}</p>
                    {doctor.city && <p className="text-xs text-gray-500 mt-1">📍 {doctor.city}</p>}
                  </div>
                </div>
                {doctor.about && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{doctor.about}</p>
                )}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <span className="text-lg font-bold text-emerald-600">${doctor.consultationFee}</span>
                  <button
                    onClick={() => {
                      setSelectedBookingDoctor(doctor);
                      setBookingStep('datetime');
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-all text-sm"
                  >
                    Seleccionar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );

    const renderDateTimeStep = () => {
      const today = new Date();
      const dates = [];
      for (let i = 0; i < 14; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        dates.push(date);
      }

      const generateTimeSlots = () => {
        const slots = [];
        for (let h = 8; h <= 18; h++) {
          for (let m = 0; m < 60; m += 30) {
            slots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
          }
        }
        return slots;
      };

      const formatDate = (date: Date) => {
        return date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
      };

      const getDayOfWeek = (date: Date) => date.getDay();

      return (
        <div>
          <div className="flex items-center mb-6">
            <button onClick={() => setBookingStep('doctor')} className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
              ← Volver
            </button>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">¿Cuándo te gustaría?</h2>
          <p className="text-gray-600 text-center mb-8">Selecciona fecha y hora para tu cita con {selectedBookingDoctor?.name}</p>

          {/* Selector de fecha */}
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Selecciona una fecha</h3>
            <div className="flex gap-3 overflow-x-auto pb-2 justify-center flex-wrap">
              {dates.map((date, idx) => {
                const dayOfWeek = getDayOfWeek(date);
                const isAvailable = dayOfWeek >= 1 && dayOfWeek <= 5;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      if (isAvailable) {
                        const localDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                        setBookingDate(localDate);
                        setAvailableTimeSlots(generateTimeSlots());
                        setBookingTime('');
                      }
                    }}
                    disabled={!isAvailable}
                    className={`flex-shrink-0 p-4 rounded-xl border-2 transition-all min-w-[80px] ${bookingDate === `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
                        ? 'border-emerald-500 bg-emerald-50'
                        : isAvailable
                          ? 'border-gray-200 hover:border-emerald-300 bg-white'
                          : 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                      }`}
                  >
                    <p className="text-xs text-gray-500 uppercase">{date.toLocaleDateString('es-ES', { weekday: 'short' })}</p>
                    <p className="text-2xl font-bold text-gray-900">{date.getDate()}</p>
                    <p className="text-xs text-gray-500">{date.toLocaleDateString('es-ES', { month: 'short' })}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selector de hora */}
          {bookingDate && (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Selecciona una hora</h3>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 max-w-3xl mx-auto">
                {availableTimeSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => setBookingTime(time)}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${bookingTime === time
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-emerald-100'
                      }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
          )}

          {bookingDate && bookingTime && (
            <div className="mt-12 max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Selección de Tipo de Consulta */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="text-xl">🏥</span> ¿Qué tipo de consulta prefieres?
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {selectedBookingDoctor?.servicios?.filter(s => s.activo).map((servicio) => (
                    <button
                      key={servicio.tipo}
                      onClick={() => {
                        setSelectedAppointmentType(servicio.tipo);
                        if (servicio.tipo === 'consultorio') {
                          setSelectedAddress(servicio.direccionConsultorio || '');
                        } else {
                          setSelectedAddress('');
                        }
                      }}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${selectedAppointmentType === servicio.tipo
                          ? 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-500/10'
                          : 'border-gray-100 hover:border-emerald-200'
                        }`}
                    >
                      <div className="flex flex-col gap-1">
                        <span className="text-2xl mb-2">
                          {servicio.tipo === 'online' ? '💻' : servicio.tipo === 'consultorio' ? '🏢' : '🏠'}
                        </span>
                        <p className="font-bold text-gray-900 capitalize">{servicio.tipo}</p>
                        <p className="text-emerald-600 font-bold">${servicio.precio} USD</p>
                        {servicio.tipo === 'consultorio' && servicio.direccionConsultorio && (
                          <p className="text-[10px] text-gray-500 mt-2 line-clamp-2">{servicio.direccionConsultorio}</p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Síntomas / Motivo */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <span className="text-xl">📝</span> ¿Cuál es el motivo de tu consulta?
                </h3>
                <p className="text-sm text-gray-500 mb-4">Cuéntanos brevemente tus síntomas para que el médico esté preparado.</p>
                <textarea
                  value={bookingSymptoms}
                  onChange={(e) => setBookingSymptoms(e.target.value)}
                  placeholder="Ej: Tengo dolor de garganta y fiebre desde hace 2 días..."
                  className="w-full h-32 p-4 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none transition-all resize-none"
                />
              </div>

              {/* Dirección para domicilio */}
              {selectedAppointmentType === 'domicilio' && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-in zoom-in-95 duration-300">
                  <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                    <span className="text-xl">📍</span> Dirección de atención
                  </h3>
                  <input
                    type="text"
                    value={selectedAddress}
                    onChange={(e) => setSelectedAddress(e.target.value)}
                    placeholder="Ingresa tu dirección completa..."
                    className="w-full p-4 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>
              )}

              <div className="text-center pt-4">
                <button
                  onClick={() => setBookingStep('summary')}
                  disabled={selectedAppointmentType === 'domicilio' && !selectedAddress}
                  className={`px-12 py-4 font-bold rounded-2xl transition-all shadow-lg ${selectedAppointmentType === 'domicilio' && !selectedAddress
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white hover:scale-105 active:scale-95'
                    }`}
                >
                  Continuar al resumen
                </button>
              </div>
            </div>
          )}
        </div>
      );
    };

    const renderSummaryStep = () => {
      const selectedService = selectedBookingDoctor?.servicios?.find(s => s.tipo === selectedAppointmentType);
      const consultationPrice = selectedService ? selectedService.precio : selectedBookingDoctor?.consultationFee;

      return (
        <div>
          <div className="flex items-center mb-6">
            <button onClick={() => setBookingStep('datetime')} className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
              ← Volver
            </button>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">Resumen de tu cita</h2>

          <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="bg-emerald-600 p-4 text-white text-center">
              <p className="font-bold">Detalles de la cita</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-600 to-emerald-700 flex items-center justify-center text-white font-bold">
                  {selectedBookingDoctor?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{selectedBookingDoctor?.name}</p>
                  <p className="text-sm text-emerald-600">{selectedSpecialty}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 uppercase font-black">Fecha</p>
                  <p className="font-bold text-gray-900">{new Date(bookingDate).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 uppercase font-black">Hora</p>
                  <p className="font-bold text-gray-900">{bookingTime}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                <p className="text-xs text-gray-500 uppercase font-black mb-1">Tipo de Consulta</p>
                <div className="flex items-center gap-2">
                  <span className="text-xl">
                    {selectedAppointmentType === 'online' ? '💻' : selectedAppointmentType === 'consultorio' ? '🏢' : '🏠'}
                  </span>
                  <p className="font-bold text-gray-900 capitalize">{selectedAppointmentType}</p>
                </div>
                {selectedAddress && (
                  <p className="text-xs text-gray-500 mt-2 italic">📍 {selectedAddress}</p>
                )}
              </div>

              <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                <p className="text-sm font-bold text-emerald-800 mb-2 uppercase tracking-wider text-[10px]">💰 Precio de la consulta</p>
                <p className="text-3xl font-extrabold text-emerald-600">${consultationPrice} USD</p>
              </div>

              {/* Política de cancelación */}
              <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div>
                    <p className="font-bold text-amber-800 mb-2">Política de Cancelación</p>
                    <ul className="text-sm text-amber-700 space-y-1">
                      <li>• Cancelas <strong>más de 24h</strong> antes → <span className="text-emerald-600 font-bold">100% reembolso</span></li>
                      <li>• Cancelas <strong>24h o menos</strong> antes → <span className="text-red-600 font-bold">15% penalización</span> (reembolso 85%)</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Checkbox de aceptación */}
              <label className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-all">
                <input
                  type="checkbox"
                  checked={cancellationAccepted}
                  onChange={(e) => setCancellationAccepted(e.target.checked)}
                  className="mt-1 w-5 h-5 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                />
                <span className="text-sm text-gray-700">
                  He leído y acepto la <strong>política de cancelación</strong>. Entiendo que si cancelo con menos de 24h de anticipación, se aplicará una penalización del 15%.
                </span>
              </label>

              <button
                onClick={() => setBookingStep('payment')}
                disabled={!cancellationAccepted}
                className={`w-full py-4 font-bold rounded-xl transition-all ${cancellationAccepted
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
              >
                Proceder al Pago
              </button>
            </div>
          </div>
        </div>
      );
    };

    const renderPaymentStep = () => {
      const savedConfig = localStorage.getItem('medify_payment_config');
      const config = savedConfig ? JSON.parse(savedConfig) : { gateway: 'stripe' };

      const selectedService = selectedBookingDoctor?.servicios?.find(s => s.tipo === selectedAppointmentType);
      const consultationPrice = selectedService ? selectedService.precio : selectedBookingDoctor?.consultationFee;

      return (
        <div>
          <div className="flex items-center mb-6">
            <button onClick={() => setBookingStep('summary')} className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
              ← Volver
            </button>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">Realiza tu pago</h2>
          <p className="text-sm text-gray-500 text-center mb-8">Pasarela activa: <span className="font-bold text-emerald-600">{config.gateway === 'stripe' ? 'Stripe' : config.gateway === 'paypal' ? 'PayPal' : config.gateway === 'mercadopago' ? 'MercadoPago' : 'No configurada'}</span></p>

          <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="bg-emerald-600 p-4 text-white text-center">
              <p className="font-bold">Resumen del pago</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center py-4 border-b border-gray-100">
                <div className="text-left">
                  <p className="text-gray-600">Consulta médica ({selectedAppointmentType})</p>
                  <p className="text-[10px] text-gray-400 font-medium">{selectedBookingDoctor?.name}</p>
                </div>
                <span className="font-bold text-gray-900">${consultationPrice} USD</span>
              </div>
              <div className="flex justify-between items-center py-4 border-b border-gray-100">
                <span className="text-gray-600">Pasarela de pago</span>
                <span className="text-xs font-medium text-gray-500">{config.gateway.toUpperCase()}</span>
              </div>
              <div className="flex justify-between items-center py-4 border-b border-gray-100">
                <span className="text-gray-600 font-bold">Total a pagar</span>
                <span className="text-2xl font-extrabold text-emerald-600">${consultationPrice} USD</span>
              </div>

              <p className="text-sm text-gray-500 text-center mb-4">Selecciona tu método de pago</p>

              {/* Opciones de pago basadas en configuración */}
              <div className="grid gap-3">
                <button
                  onClick={async () => {
                    setBookingLoading(true);
                    try {
                      const response = await apiClient.post('/citas', {
                        patientId: currentPatient?.id || 0,
                        doctorId: selectedBookingDoctor?.id,
                        date: bookingDate,
                        time: bookingTime,
                        pathologySummary: bookingSymptoms,
                        paymentMethod: 'tarjeta',
                        appointmentType: selectedAppointmentType || 'online',
                        address: selectedAddress,
                        zonaHorariaPaciente: Intl.DateTimeFormat().resolvedOptions().timeZone
                      });

                      if (response.id) {
                        setBookingStep('confirmation');
                      }
                    } catch (error: any) {
                      alert('Error al procesar el pago: ' + (error.response?.data?.message || 'Intenta de nuevo'));
                    } finally {
                      setBookingLoading(false);
                    }
                  }}
                  disabled={bookingLoading}
                  className="flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 transition-all"
                >
                  <span className="text-2xl">💳</span>
                  <div className="text-left">
                    <p className="font-bold text-gray-900">Tarjeta de Crédito/Débito</p>
                    <p className="text-xs text-gray-500">Visa, Mastercard, Amex - {config.gateway === 'stripe' ? 'Procesado por Stripe' : config.gateway === 'mercadopago' ? 'Procesado por MercadoPago' : 'Disponible'}</p>
                  </div>
                </button>

                {config.gateway === 'mercadopago' && (
                  <button
                    onClick={async () => {
                      setBookingLoading(true);
                      await new Promise(r => setTimeout(r, 1500));
                      try {
                        const response = await apiClient.post('/citas', {
                          patientId: currentPatient?.id || 0,
                          doctorId: selectedBookingDoctor?.id,
                          date: bookingDate,
                          time: bookingTime,
                          pathologySummary: bookingSymptoms,
                          paymentMethod: 'mercadopago',
                          appointmentType: selectedAppointmentType || 'online',
                          address: selectedAddress,
                          zonaHorariaPaciente: Intl.DateTimeFormat().resolvedOptions().timeZone
                        });
                        if (response.id) {
                          setBookingStep('confirmation');
                        }
                      } catch (error: any) {
                        alert('Error al procesar: ' + (error.response?.data?.message || 'Intenta de nuevo'));
                      } finally {
                        setBookingLoading(false);
                      }
                    }}
                    disabled={bookingLoading}
                    className="flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 transition-all"
                  >
                    <span className="text-2xl">📱</span>
                    <div className="text-left">
                      <p className="font-bold text-gray-900">MercadoPago</p>
                      <p className="text-xs text-gray-500">Pagos con saldo, tarjeta o efectivo</p>
                    </div>
                  </button>
                )}

                {config.gateway === 'paypal' && (
                  <button
                    onClick={async () => {
                      setBookingLoading(true);
                      await new Promise(r => setTimeout(r, 1500));
                      try {
                        const response = await apiClient.post('/citas', {
                          patientId: currentPatient?.id || 0,
                          doctorId: selectedBookingDoctor?.id,
                          date: bookingDate,
                          time: bookingTime,
                          pathologySummary: bookingSymptoms,
                          paymentMethod: 'paypal',
                          appointmentType: selectedAppointmentType || 'online',
                          address: selectedAddress,
                          zonaHorariaPaciente: Intl.DateTimeFormat().resolvedOptions().timeZone
                        });
                        if (response.id) {
                          setBookingStep('confirmation');
                        }
                      } catch (error: any) {
                        alert('Error al procesar: ' + (error.response?.data?.message || 'Intenta de nuevo'));
                      } finally {
                        setBookingLoading(false);
                      }
                    }}
                    disabled={bookingLoading}
                    className="flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 transition-all"
                  >
                    <span className="text-2xl">🅿️</span>
                    <div className="text-left">
                      <p className="font-bold text-gray-900">PayPal</p>
                      <p className="text-xs text-gray-500">Pago rápido y seguro con tu cuenta PayPal</p>
                    </div>
                  </button>
                )}

                <button
                  onClick={async () => {
                    setBookingLoading(true);
                    await new Promise(r => setTimeout(r, 1500));
                    try {
                      const response = await apiClient.post('/citas', {
                        patientId: currentPatient?.id || 0,
                        doctorId: selectedBookingDoctor?.id,
                        date: bookingDate,
                        time: bookingTime,
                        pathologySummary: bookingSymptoms,
                        paymentMethod: 'transferencia',
                        appointmentType: selectedAppointmentType || 'online',
                        address: selectedAddress,
                        zonaHorariaPaciente: Intl.DateTimeFormat().resolvedOptions().timeZone
                      });
                      if (response.id) {
                        setBookingStep('confirmation');
                      }
                    } catch (error: any) {
                      alert('Error al procesar: ' + (error.response?.data?.message || 'Intenta de nuevo'));
                    } finally {
                      setBookingLoading(false);
                    }
                  }}
                  disabled={bookingLoading}
                  className="flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 transition-all"
                >
                  <span className="text-2xl">🏦</span>
                  <div className="text-left">
                    <p className="font-bold text-gray-900">Transferencia Bancaria</p>
                    <p className="text-xs text-gray-500">Solo disponible para citas &gt;$100 USD</p>
                  </div>
                </button>
              </div>

              {bookingLoading && (
                <div className="text-center py-4">
                  <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-gray-500 mt-2">Conectando con {config.gateway === 'stripe' ? 'Stripe' : config.gateway === 'paypal' ? 'PayPal' : config.gateway === 'mercadopago' ? 'MercadoPago' : 'pasarela de pago'}...</p>
                </div>
              )}
            </div>
          </div>

          {config.testMode && (
            <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-200 text-center">
              <p className="text-xs text-amber-700">
                ⚠️ <strong>Modo pruebas activo:</strong> Los pagos no son reales. Configure las claves de producción para habilitar pagos reales.
              </p>
            </div>
          )}
        </div>
      );
    };

    const renderConfirmationStep = () => (
      <div className="text-center">
        <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
          <span className="text-5xl">✅</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">¡Pago exitoso!</h2>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          Tu cita ha sido programada correctamente. El médico recibirá tu solicitud y la aprobará en las próximas horas.
          Recibirás una notificación por email y WhatsApp.
        </p>

        <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-8 text-left">
          <h3 className="font-bold text-gray-900 mb-4">Detalles de tu cita</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Médico:</span>
              <span className="font-bold text-gray-900">{selectedBookingDoctor?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Especialidad:</span>
              <span className="font-medium text-gray-900">{selectedSpecialty}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Tipo:</span>
              <span className="font-bold text-gray-900 capitalize">{selectedAppointmentType}</span>
            </div>
            {selectedAddress && (
              <div className="flex justify-between">
                <span className="text-gray-500">Ubicación:</span>
                <span className="font-medium text-gray-900 text-right max-w-[200px]">{selectedAddress}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-gray-100 pt-2">
              <span className="text-gray-500">Fecha:</span>
              <span className="font-medium text-gray-900">{new Date(bookingDate).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Hora:</span>
              <span className="font-medium text-gray-900">{bookingTime} <span className="text-xs text-gray-400">({Intl.DateTimeFormat().resolvedOptions().timeZone.replace('_', ' ').split('/').pop()})</span></span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Monto pagado:</span>
              <span className="font-bold text-emerald-600">
                ${selectedBookingDoctor?.servicios?.find(s => s.tipo === selectedAppointmentType)?.precio || selectedBookingDoctor?.consultationFee} USD
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-gray-100">
              <span className="text-gray-500">Estado:</span>
              <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold">PENDIENTE APROBACIÓN</span>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 rounded-xl p-4 border border-amber-200 max-w-md mx-auto mb-8">
          <p className="text-amber-800 text-sm">
            <strong>⏱️ Recuerda:</strong> Si el médico no aprueba tu cita en <strong>5 horas</strong>, se aprobará automáticamente.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => {
              setBookingStep('specialty');
              setSelectedSpecialty('');
              setSelectedBookingDoctor(null);
              setBookingDate('');
              setBookingTime('');
              setCancellationAccepted(false);
              setCurrentPage('landing');
            }}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all"
          >
            Volver al inicio
          </button>
          <button
            onClick={() => {
              setBookingStep('specialty');
              setSelectedSpecialty('');
              setSelectedBookingDoctor(null);
              setBookingDate('');
              setBookingTime('');
              setCancellationAccepted(false);
            }}
            className="px-6 py-3 bg-white hover:bg-gray-50 text-emerald-700 font-bold rounded-xl border border-emerald-200 transition-all"
          >
            Agendar otra cita
          </button>
        </div>
      </div>
    );

    return (
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white shadow-sm sticky top-0 z-40">
          <nav className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8 flex items-center justify-between">
            <button onClick={() => setCurrentPage('landing')} className="flex items-center gap-2">
              <span className="text-2xl">🏥</span>
              <span className="text-xl font-bold text-emerald-700">Medify_Med</span>
            </button>
            <button onClick={() => setCurrentPage('landing')} className="text-gray-500 hover:text-emerald-600 font-medium">
              Cancelar
            </button>
          </nav>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
{bookingStep !== 'confirmation' && renderStepIndicator()}

           {bookingStep === 'patient-login' && renderPatientLoginStep()}
           {bookingStep === 'specialty' && renderSpecialtyStep()}
           {bookingStep === 'doctor' && renderDoctorStep()}
           {bookingStep === 'datetime' && renderDateTimeStep()}
           {bookingStep === 'summary' && renderSummaryStep()}
           {bookingStep === 'payment' && renderPaymentStep()}
           {bookingStep === 'confirmation' && renderConfirmationStep()}
        </main>
      </div>
    );
  };

  return (
    <>
      {renderClinicalRecordModal()}
      {renderHistoryModal()}
      {renderPatientHistoryModal()}
      {renderPreviewFichaModal()}
      {currentPage === 'landing' && renderLanding()}
      {currentPage === 'register' && renderRegister()}
      {currentPage === 'login' && renderLogin()}
      {currentPage === 'patient-portal' && renderPatientPortal()}
      {currentPage === 'doctor-portal' && renderDoctorPortal()}
      {currentPage === 'admin-portal' && renderAdminPortal()}
      {currentPage === 'booking' && renderBooking()}
      {currentPage === 'booking-flow' && renderBookingFlow()}
      {currentPage === 'validate-booking' && renderValidateBooking()}
      {currentPage === 'terms' && <TermsAndConditions onBack={() => setCurrentPage('landing')} />}
      {currentPage === 'privacy' && <PrivacyPolicy onBack={() => setCurrentPage('landing')} />}
      {currentPage === 'data-policy' && <DataPolicy onBack={() => setCurrentPage('landing')} />}
      {currentPage === 'consentimiento' && <ConsentimientoInformado onBack={() => setCurrentPage('landing')} />}
      {currentPage === 'news-detail' && renderNewsDetail()}
      {renderModals()}
      {renderAdminAppointmentModal()}
      {renderDoctorFormModal()}
    </>
  );
};

export default App;