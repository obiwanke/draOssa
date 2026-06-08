# CUMPLIMIENTO NORMATIVO - Dra. Ossa Telemedicina

## 📋 Resumen del Proyecto

| Aspecto | Detalle |
|---------|---------|
| **Tipo** | Plataforma de Telemedicina Multi-Médico |
| **Responsable** | Profesional Independiente (Dra. Claudia Ossa) |
| **Médicos** | Profesionales independientes que usan la plataforma |
| **Pacientes** | Adultos |
| **Hosting** | Argentina (Hostinger) |
| **SSL/HTTPS** | Pendiente (se configurará al subir a Hostinger) |

---

## ⚖️ MARCO LEGAL APLICABLE

### 1. Ley 25.326 - Protección de Datos Personales
- **Objeto**: Protección integral de datos personales en archivos, registros y bancos de datos
- **Datos sensibles**: Información de salud = dato sensible (Art. 2)
- **Consentimiento**: Debe ser libre, expreso e informado (Art. 5)
- **Información**: Obligatorio informar finalidad, responsables, derechos (Art. 6)
- **Registro**: Inscribirse en RNBD ante la AAIP (Art. 3)

### 2. Ley 26.529 - Derechos del Paciente
- **Consentimiento informado**: Obligatorio antes de cualquier tratamiento (Art. 7)
- **Historia clínica**: Paciente es titular, puede solicitarla en 48h (Art. 12, 14)
- **Confidencialidad**: Obligación de reserva sobre datos de salud (Art. 2d)
- **Intimidad**: Respeto por la dignidad y autonomía del paciente (Art. 2c)
- **Historia clínica informatizada**: Debe garantizar integridad, autenticidad e inalterabilidad (Art. 13)

### 3. Decreto 1558/2001 - Reglamentación
- Detalla procedimientos operativos para cumplimiento

---

## 📊 CHECKLIST DE CUMPLIMIENTO

### 🔴 ALTA PRIORIDAD (Requisito Legal)

- [ ] **1.1** Modal de Consentimiento Informado al registrarse
- [ ] **1.2** Página/Aviso de Privacidad (Art. 6 Ley 25.326)
- [ ] **1.3** Checkbox obligatorio "Acepto tratamiento de datos de salud"
- [ ] **1.4** Guardar consentimiento en BD con timestamp e IP
- [ ] **1.5** Registro en RNBD (AAIP)
- [ ] **1.6** Paciente puede ver/descargar su historia clínica
- [ ] **1.7** Derecho de acceso a datos (ARCO - Art. 14 Ley 26.529)
- [ ] **1.8** Derecho de rectificación de datos
- [ ] **1.9** Derecho de supresión (soft delete)
- [ ] **1.10** Auditoría de accesos a datos sensibles

### 🟡 MEDIA PRIORIDAD (Buenas Prácticas)

- [ ] **2.1** Control de acceso por médico (solo ve pacientes atendidos)
- [ ] **2.2** Consentimiento específico por médico tratante
- [ ] **2.3** Historial de modificaciones de historia clínica
- [ ] **2.4** Exportar historia clínica en PDF
- [ ] **2.5** SSL/HTTPS en producción
- [ ] **2.6** Política de retención de datos documentada
- [ ] **2.7** Términos y Condiciones

### 🟢 BAJA PRIORIDAD (Opcional)

- [ ] **3.1** Notificaciones de breach de datos
- [ ] **3.2** DPIA (Evaluación de Impacto de Protección de Datos)
- [ ] **3.3** Designar Delegado de Protección de Datos (DPO)

---

## 📝 POLÍTICA DE RETENCIÓN DE DATOS

| Tipo de Dato | Período de Retención | Justificación |
|--------------|---------------------|--------------|
| Historias clínicas | 10 años post-última consulta | Estándar médico legal Argentina |
| Datos de pacientes | 10 años post-última actividad | Ley 26.529 |
| Logs de auditoría | 5 años | Art. 13 Ley 26.529 |
| Consentimientos | 10 años | Prueba legal |
| Logs de acceso | 5 años | Seguridad |

---

## 🔐 REQUISITOS DE SEGURIDAD

### Datos Sensibles (Salud)
- Cifrado en tránsito: HTTPS (SSL/TLS)
- Cifrado en reposo: Para datos críticos
- Control de acceso: Basado en roles (RBAC)
- Auditoría: Logs de todas las operaciones
- Autenticación: Contraseñas hasheadas (bcrypt)

### Multi-Médico
- **Principio**: Cada médico solo ve pacientes que atendió
- **Implementación**: FK doctor_id en citas e historias clínicas
- **Acceso**: Validar relación paciente-médico en cada consulta

---

## 📄 DOCUMENTACIÓN REQUERIDA PARA RNBD

### Información del Responsable
- **Nombre/Razón Social**: Dra. Claudia Ossa
- **CUIT**: [POR COMPLETAR]
- **Domicilio**: [POR COMPLETAR]
- **Email de contacto**: [POR COMPLETAR]

### Información de la Base de Datos
- **Nombre**: draOssa_Telemedicina
- **Finalidad**: Gestión de turnos, consultas médicas y telemedicina
- **Datos contenidos**:
  - Identificatorios: nombre, email, teléfono, documento
  - De salud: motivo consulta, diagnósticos, tratamientos, historia clínica
- **Medidas de seguridad**: HTTPS, bcrypt, control de acceso por rol

---

## 🔗 RECURSOS LEGALES

- **AAIP (Agencia de Acceso a la Información Pública)**: https://www.argentina.gob.ar/aaip
- **RNBD (Registro Nacional de Bases de Datos)**: https://tramitesadistancia.cba.gov.ar
- **InfoLEG**: https://servicios.infoleg.gob.ar
- **Ley 25.326**: https://servicios.infoleg.gob.ar/infolegInternet/anexos/60000-64999/64790/norma.htm
- **Ley 26.529**: https://servicios.infoleg.gob.ar/infolegInternet/anexos/160000-164999/160432/norma.htm

---

## 📅 HISTORIAL DE ACTUALIZACIONES

| Fecha | Cambio | Responsable |
|-------|--------|-------------|
| 2026-04-16 | Creación del documento | Sistema |

---

*Documento generado para cumplimiento de Ley 25.326 y Ley 26.529*
