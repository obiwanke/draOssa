# Graph Report - .  (2026-06-05)

## Corpus Check
- 121 files · ~210,082 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 428 nodes · 483 edges · 57 communities (28 shown, 29 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 44 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Backend Controllers & Middleware|Backend Controllers & Middleware]]
- [[_COMMUNITY_Frontend Components & Medical Data|Frontend Components & Medical Data]]
- [[_COMMUNITY_Appointment System & Notifications|Appointment System & Notifications]]
- [[_COMMUNITY_Frontend Package Config|Frontend Package Config]]
- [[_COMMUNITY_Architecture & Agent Docs|Architecture & Agent Docs]]
- [[_COMMUNITY_API Client & Medical Records|API Client & Medical Records]]
- [[_COMMUNITY_Backend Package Config|Backend Package Config]]
- [[_COMMUNITY_Testing & Compliance Workflows|Testing & Compliance Workflows]]
- [[_COMMUNITY_TypeScript Config|TypeScript Config]]
- [[_COMMUNITY_Patient Controller|Patient Controller]]
- [[_COMMUNITY_Scheduled Jobs & Reminders|Scheduled Jobs & Reminders]]
- [[_COMMUNITY_Backend TypeScript Config|Backend TypeScript Config]]
- [[_COMMUNITY_Backend Dependencies|Backend Dependencies]]
- [[_COMMUNITY_Doctor Controller|Doctor Controller]]
- [[_COMMUNITY_Legal Compliance & Data Privacy|Legal Compliance & Data Privacy]]
- [[_COMMUNITY_Medify Notifications & Portals|Medify Notifications & Portals]]
- [[_COMMUNITY_Mediconecta Logo Branding|Mediconecta Logo Branding]]
- [[_COMMUNITY_Medical Forms & Scheduling|Medical Forms & Scheduling]]
- [[_COMMUNITY_Doctor Valeria Illustration|Doctor Valeria Illustration]]
- [[_COMMUNITY_Dra. Claudia Ossa Profile|Dra. Claudia Ossa Profile]]
- [[_COMMUNITY_DB Docs Generator Script|DB Docs Generator Script]]
- [[_COMMUNITY_Multi-Doctor Security|Multi-Doctor Security]]
- [[_COMMUNITY_Backend DB Test|Backend DB Test]]
- [[_COMMUNITY_Argentina Legal Requirements|Argentina Legal Requirements]]
- [[_COMMUNITY_Payment Integration|Payment Integration]]
- [[_COMMUNITY_Vite Config|Vite Config]]
- [[_COMMUNITY_Backend Debug DB|Backend Debug DB]]
- [[_COMMUNITY_Backend Connection Test|Backend Connection Test]]
- [[_COMMUNITY_Backend DB Simple Test|Backend DB Simple Test]]
- [[_COMMUNITY_Backup Script|Backup Script]]
- [[_COMMUNITY_DB Migrate Doctors Script|DB Migrate Doctors Script]]
- [[_COMMUNITY_Audit Trail & Access Logs|Audit Trail & Access Logs]]
- [[_COMMUNITY_Security Headers|Security Headers]]
- [[_COMMUNITY_Security Report|Security Report]]
- [[_COMMUNITY_Medify SQL Config|Medify SQL Config]]
- [[_COMMUNITY_Geo Data Utility|Geo Data Utility]]
- [[_COMMUNITY_Historial|Historial]]
- [[_COMMUNITY_Restore|Restore]]
- [[_COMMUNITY_Command Phases|Command Phases]]
- [[_COMMUNITY_Cardiology Forms|Cardiology Forms]]
- [[_COMMUNITY_Gynecology Forms|Gynecology Forms]]
- [[_COMMUNITY_Specialty Medical Forms|Specialty Medical Forms]]
- [[_COMMUNITY_Pediatrics Forms|Pediatrics Forms]]
- [[_COMMUNITY_Medify Landing Page|Medify Landing Page]]
- [[_COMMUNITY_Medical History PDF|Medical History PDF]]
- [[_COMMUNITY_Prepared Statements|Prepared Statements]]
- [[_COMMUNITY_Payment Tasks|Payment Tasks]]
- [[_COMMUNITY_JS Master Tasks|JS Master Tasks]]
- [[_COMMUNITY_JS Master Medify Tasks|JS Master Medify Tasks]]
- [[_COMMUNITY_SQL Architect Tasks|SQL Architect Tasks]]
- [[_COMMUNITY_UX Tasks|UX Tasks]]
- [[_COMMUNITY_Teleasistencia Registry|Teleasistencia Registry]]

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 19 edges
2. `compilerOptions` - 11 edges
3. `Database Schema Documentation` - 9 edges
4. `getTransporter()` - 8 edges
5. `Senior Fullstack Engineer` - 8 edges
6. `Cumplimiento Normativo` - 8 edges
7. `procesarCita()` - 7 edges
8. `System Architecture` - 7 edges
9. `Medical Advisor` - 6 edges
10. `scripts` - 5 edges

## Surprising Connections (you probably didn't know these)
- `Senior Fullstack Engineer` --references--> `Backend Nodejs Express Typescript`  [INFERRED]
  .agent/agents/JSMaster.md → ARCHITECTURE.md
- `Database Administrator & Backend Security` --references--> `Database MySQL 8`  [INFERRED]
  .agent/agents/SQLArchitect.md → ARCHITECTURE.md
- `Notification Reminder Flow With Cron Tokens And Confirm` --references--> `Config Notificaciones Table`  [INFERRED]
  ARCHITECTURE.md → docs/database_schema.html
- `Notification Reminder Flow With Cron Tokens And Confirm` --references--> `Recordatorios Enviados Table`  [INFERRED]
  ARCHITECTURE.md → docs/database_schema.html
- `Notification Reminder Flow With Cron Tokens And Confirm` --references--> `Tokens Confirmacion Table`  [INFERRED]
  ARCHITECTURE.md → docs/database_schema.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Development Agent Team** — agents_jmaster, agents_sqlarchitect, agents_tester_flash, agents_ux, agents_legal, agents_medic, agents_pmo [EXTRACTED 1.00]
- **Notification Reminder System Tables** — docs_database_schema_citas, docs_database_schema_tokens_confirmacion, docs_database_schema_config_notificaciones, docs_database_schema_recordatorios_enviados [INFERRED 0.85]
- **Appointment Booking Core Tables** — docs_database_schema_pacientes, docs_database_schema_doctores, docs_database_schema_citas, docs_database_schema_historias_clinicas, docs_database_schema_tokens_confirmacion, docs_database_schema_consentimientos [EXTRACTED 1.00]
- **Marco Legal de Cumplimiento** — tareas_compliance_ley_25326, tareas_compliance_ley_26529, tareas_compliance_consentimiento_informado, tareas_compliance_rnbd [EXTRACTED 1.00]
- **Pipeline de Despliegue a Produccion** — tareas_plan_migracion_hostinger_vps_deploy, tareas_configuracion_ci_cd_deploy_workflow, tareas_plan_migracion_hostinger [INFERRED 0.85]
- **Legal Compliance Workflow (Ley 25.326 + Ley 26.529)** — tareas_ley_25326, tareas_ley_26529, tareas_registro_aaip, tareas_consentimiento_informado_legal, tareas_modal_consentimiento, tareas_derechos_arco, tareas_sql_tabla_consentimientos, tareas_sql_tabla_auditoria, tareas_sql_soft_delete, tareas_sql_retencion_datos [INFERRED 0.85]
- **Medify_Med Patient Booking Flow** — tareas_medify_flujo_agendamiento, tareas_medify_especialidad_selector, tareas_medify_calendario, tareas_medify_portal_medico, tareas_medify_portal_paciente, tareas_medify_notificaciones, tareas_medify_timeout_5h, tareas_sql_medify_estados_cita, tareas_sql_medify_reembolsos, tareas_sql_medify_propuestas_fecha [INFERRED 0.85]
- **Application Security Controls** — tareas_jwt_auth_middleware, tareas_csrf_protection, tareas_rate_limiting, tareas_security_headers_helmet, tareas_prepared_statements, tareas_rbac [INFERRED 0.85]

## Communities (57 total, 29 thin omitted)

### Community 0 - "Backend Controllers & Middleware"
Cohesion: 0.08
Nodes (12): app, pool, confirmarCita(), formatDate(), formatTime(), getConfirmarInfo(), TokenInfo, authMiddleware() (+4 more)

### Community 1 - "Frontend Components & Medical Data"
Cohesion: 0.07
Nodes (19): ConsentimientoModal(), ConsentimientoModalProps, appointmentTypes, careFlow, countryOptions, countryPhoneCodes, demoBadges, faqItems (+11 more)

### Community 2 - "Appointment System & Notifications"
Cohesion: 0.10
Nodes (17): approveAppointment(), autoApproveTimeout(), proposeDate(), rejectAppointment(), CancelacionParams, CitaAprobadaParams, CitaInfo, CitaRechazadaParams (+9 more)

### Community 3 - "Frontend Package Config"
Cohesion: 0.07
Nodes (28): dependencies, bcryptjs, clsx, @heroicons/react, jspdf, jspdf-autotable, react, react-dom (+20 more)

### Community 4 - "Architecture & Agent Docs"
Cohesion: 0.13
Nodes (27): Senior Fullstack Engineer, Medical Digital Health & Legal Compliance, Digital Informed Consent, Data Privacy For Special Category Health Data, HIPAA And GDPR Compliance, Medical Advisor, Technical Product Manager, Database Administrator & Backend Security (+19 more)

### Community 5 - "API Client & Medical Records"
Cohesion: 0.11
Nodes (17): apiClient, Campo, ConfiguracionFicha, fichasAPI, HistoriaClinica, Seccion, CitaConfirmInfo, confirmarCita() (+9 more)

### Community 6 - "Backend Package Config"
Cohesion: 0.08
Nodes (24): author, description, devDependencies, ts-node-dev, @types/bcryptjs, @types/cors, @types/express, @types/helmet (+16 more)

### Community 7 - "Testing & Compliance Workflows"
Cohesion: 0.11
Nodes (24): Ciclo Completo de Pruebas, Derechos ARCO del Paciente, Auto-Aprobacion de Citas 5 horas, Cumplimiento Normativo, Consentimiento Informado, Dra Claudia Ossa Responsable Datos, Ley 25.326 Proteccion de Datos Personales, Ley 26.529 Derechos del Paciente (+16 more)

### Community 8 - "TypeScript Config"
Cohesion: 0.09
Nodes (21): compilerOptions, allowImportingTsExtensions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution (+13 more)

### Community 10 - "Scheduled Jobs & Reminders"
Cohesion: 0.22
Nodes (11): iniciarJobLimpiezaDatos(), CitaParaRecordatorio, formatDate(), formatTime(), iniciarJobRecordatorios(), iniciarJobs(), procesarCita(), procesarRecordatorios() (+3 more)

### Community 11 - "Backend TypeScript Config"
Cohesion: 0.14
Nodes (13): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, outDir, resolveJsonModule, rootDir (+5 more)

### Community 12 - "Backend Dependencies"
Cohesion: 0.17
Nodes (12): dependencies, bcryptjs, cors, dotenv, express, express-rate-limit, helmet, jsonwebtoken (+4 more)

### Community 13 - "Doctor Controller"
Cohesion: 0.28
Nodes (4): createDoctor(), DoctorService, saveDoctorServices(), updateDoctor()

### Community 14 - "Legal Compliance & Data Privacy"
Cohesion: 0.29
Nodes (8): Consentimiento Informado (Ley 26.529), Portal del Paciente - Derechos ARCO, Ley 25.326 - Protección de Datos Personales, Ley 26.529 - Derechos del Paciente, ConsentimientoModal Component, Registro Nacional de Bases de Datos (AAIP), Soft Delete / Solicitudes Eliminación (Migration v22), Tabla Consentimientos (Migration v16)

### Community 15 - "Medify Notifications & Portals"
Cohesion: 0.25
Nodes (8): Sistema de Notificaciones (Email + WhatsApp), Portal Médico Medify_Med, Portal Paciente Medify_Med, Timeout 5h Auto-Aprobación de Citas, Estados Extendidos de Cita (Migration v23), Tabla Propuestas de Fecha (Migration v26), Tabla de Reembolsos (Migration v24), Procedure Timeout 5h (Migration v28)

### Community 16 - "Mediconecta Logo Branding"
Cohesion: 0.52
Nodes (7): Mediconecta brand identity — health-tech / telemedicine platform, Brand color palette: greens, teals, cyan, white (medical/wellness), Rounded square background (emerald-to-teal-to-cyan gradient), Digital health / telemedicine theme (cross + ECG = health monitoring), ECG/pulse waveform line (glowing green-white-green), Mediconecta Logo SVG, Medical cross symbol (white-to-light-green gradient, rounded bars)

### Community 17 - "Medical Forms & Scheduling"
Cohesion: 0.29
Nodes (7): Matriz de Campos Comunes vs Específicos, Ficha Medicina General, Calendario de Disponibilidad, EspecialidadSelector Component, Flujo de Agendamiento Paciente, Índices de Disponibilidad (Migration v27), Sistema de Componentes Reutilizables

### Community 19 - "Doctor Valeria Illustration"
Cohesion: 0.60
Nodes (5): Doctor Valeria SVG Illustration, Depicted Doctor (Valeria), Medical Professional Theme, Teal-Cyan-Light Green Medical Color Palette, Visual Elements: Doctor Coat, Scrubs, Medical Cross, Smile

### Community 20 - "Dra. Claudia Ossa Profile"
Cohesion: 0.40
Nodes (5): Dra. Claudia Ossa, Ecografista (Ultrasonographer), Medicina Familiar (Family Medicine), Primary Doctor of Medify_Med Platform, Professional Portrait Photo

### Community 21 - "DB Docs Generator Script"
Cohesion: 0.40
Nodes (3): fs, mysql, path

### Community 22 - "Multi-Doctor Security"
Cohesion: 0.40
Nodes (5): Control de Acceso Multi-Médico, JWT Authentication Middleware, Rate Limiting (express-rate-limit), Role-Based Access Control (RBAC), Índices para Control Multi-Médico (Migration v20)

### Community 24 - "Argentina Legal Requirements"
Cohesion: 0.67
Nodes (3): Data Processing Agreement (DPA) Hostinger, Checklist de Cumplimiento Legal y Administrativo (SaaS Médico - Argentina), Políticas de Retención de Datos (Migration v21)

### Community 25 - "Payment Integration"
Cohesion: 1.00
Nodes (3): MercadoPago Payment Integration, Payment Webhook System, Stripe Payment Integration

## Knowledge Gaps
- **186 isolated node(s):** `{ Pool }`, `name`, `version`, `description`, `main` (+181 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `Backend Dependencies` to `Backend Package Config`?**
  _High betweenness centrality (0.004) - this node is a cross-community bridge._
- **What connects `{ Pool }`, `name`, `version` to the rest of the system?**
  _188 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Backend Controllers & Middleware` be split into smaller, more focused modules?**
  _Cohesion score 0.0761904761904762 - nodes in this community are weakly interconnected._
- **Should `Frontend Components & Medical Data` be split into smaller, more focused modules?**
  _Cohesion score 0.07096774193548387 - nodes in this community are weakly interconnected._
- **Should `Appointment System & Notifications` be split into smaller, more focused modules?**
  _Cohesion score 0.09885057471264368 - nodes in this community are weakly interconnected._
- **Should `Frontend Package Config` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Should `Architecture & Agent Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.1282051282051282 - nodes in this community are weakly interconnected._