const API_URL = `${window.location.protocol}//${window.location.hostname}:3000/api`;
export const PATIENT_TOKEN_KEY = 'draOssa_patient_token';
export const PATIENT_EMAIL_KEY = 'draOssa_patient_email';

export const apiClient = {
  get: async (endpoint: string, requiresAuth: boolean = false) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };

    if (requiresAuth) {
      const doctorToken = localStorage.getItem('draOssa_doctor_token');
      if (doctorToken) {
        headers['Authorization'] = `Bearer ${doctorToken}`;
      } else {
        const token = localStorage.getItem(PATIENT_TOKEN_KEY);
        const email = localStorage.getItem(PATIENT_EMAIL_KEY);
        if (token) headers['Authorization'] = `Bearer ${token}`;
        if (email) headers['x-patient-email'] = email;
      }
    }

    const res = await fetch(`${API_URL}${endpoint}`, { headers });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      const error = new Error(errorData.message || `Error ${res.status}`);
      error.status = res.status;
      error.response = errorData;
      throw error;
    }
    return res.json();
  },

  post: async (endpoint: string, data: Record<string, unknown> = {}, requiresAuth: boolean = false) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };

    if (requiresAuth) {
      const doctorToken = localStorage.getItem('draOssa_doctor_token');
      console.log("API Client - doctorToken:", doctorToken ? "exists" : "null");
      if (doctorToken) {
        headers['Authorization'] = `Bearer ${doctorToken}`;
      } else {
        const token = localStorage.getItem(PATIENT_TOKEN_KEY);
        const email = localStorage.getItem(PATIENT_EMAIL_KEY);
        if (token) headers['Authorization'] = `Bearer ${token}`;
        if (email) headers['x-patient-email'] = email;
      }
    }

    console.log("API POST:", endpoint, "auth:", requiresAuth, "headers:", headers['Authorization'] ? "Bearer set" : "none");
     const res = await fetch(`${API_URL}${endpoint}`, {
       method: 'POST',
       headers,
       body: JSON.stringify(data),
     });
     if (!res.ok) {
       const errorData = await res.json().catch(() => ({}));
       const error = new Error(errorData.message || 'Error en la petición');
       error.status = res.status;
       error.response = errorData;
       throw error;
     }
    return res.json();
  },

  put: async (endpoint: string, data: Record<string, unknown> = {}, requiresAuth: boolean = false) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };

    if (requiresAuth) {
      const doctorToken = localStorage.getItem('draOssa_doctor_token');
      if (doctorToken) {
        headers['Authorization'] = `Bearer ${doctorToken}`;
      } else {
        const token = localStorage.getItem(PATIENT_TOKEN_KEY);
        const email = localStorage.getItem(PATIENT_EMAIL_KEY);
        if (token) headers['Authorization'] = `Bearer ${token}`;
        if (email) headers['x-patient-email'] = email;
      }
    }

     const res = await fetch(`${API_URL}${endpoint}`, {
       method: 'PUT',
       headers,
       body: JSON.stringify(data),
     });
     if (!res.ok) {
       const errorData = await res.json().catch(() => ({}));
       const error = new Error(errorData.message || 'Error en la petición');
       error.status = res.status;
       error.response = errorData;
       throw error;
     }
    return res.json();
  },

  delete: async (endpoint: string, requiresAuth: boolean = false) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };

    if (requiresAuth) {
      const doctorToken = localStorage.getItem('draOssa_doctor_token');
      if (doctorToken) {
        headers['Authorization'] = `Bearer ${doctorToken}`;
      } else {
        const token = localStorage.getItem(PATIENT_TOKEN_KEY);
        const email = localStorage.getItem(PATIENT_EMAIL_KEY);
        if (token) headers['Authorization'] = `Bearer ${token}`;
        if (email) headers['x-patient-email'] = email;
      }
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'DELETE',
      headers,
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Error en la petición');
    }
    return res.json();
  },

  setPatientAuth: (email: string, token: string) => {
    localStorage.setItem(PATIENT_EMAIL_KEY, email);
    localStorage.setItem(PATIENT_TOKEN_KEY, token);
  },

  clearPatientAuth: () => {
    localStorage.removeItem(PATIENT_TOKEN_KEY);
    localStorage.removeItem(PATIENT_EMAIL_KEY);
  },

  hasPatientAuth: (): boolean => {
    return !!localStorage.getItem(PATIENT_TOKEN_KEY) && !!localStorage.getItem(PATIENT_EMAIL_KEY);
  },

  setDoctorAuth: (token: string) => {
    localStorage.setItem('draOssa_doctor_token', token);
  },

  clearDoctorAuth: () => {
    localStorage.removeItem('draOssa_doctor_token');
  },

  hasDoctorAuth: (): boolean => {
    return !!localStorage.getItem('draOssa_doctor_token');
  },
};