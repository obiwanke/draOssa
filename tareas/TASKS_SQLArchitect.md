# 📋 TAREAS: Cumplimiento Normativo - SQLArchitect

## Rol
Senior Database Administrator & Backend Security Specialist

## Reglas del Proyecto
- Consultas optimizadas, evitar SELECT *
- Seguridad: Row Level Security, protección contra SQL injection
- Scripts SQL listos para ejecutar
- snake_case para tablas/columnas
- Documentar Foreign Keys
- **NO intervenir en CSS o componentes React**

---

## 🔴 TAREA 1: Tabla de Consentimientos

### Descripción
Crear tabla para almacenar el consentimiento informado de los pacientes según Art. 5 Ley 25.326.

### Script SQL
```sql
-- Migration: Tabla de Consentimientos
-- Requisito: Art. 5, 6 Ley 25.326

CREATE TABLE IF NOT EXISTS consentimientos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paciente_id INT NOT NULL,
    tipo ENUM('registro', 'tratamiento', 'privacidad', 'terminos') NOT NULL,
    texto TEXT NOT NULL COMMENT 'Texto completo del consentimiento mostrado',
    version VARCHAR(20) NOT NULL COMMENT 'Versión del texto de consentimiento',
    aceptado BOOLEAN NOT NULL DEFAULT FALSE,
    ip_address VARCHAR(45) COMMENT 'IP del usuario al momento del consentimiento',
    user_agent TEXT COMMENT 'Navegador/dispositivo',
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índice para búsqueda rápida por paciente
CREATE INDEX idx_consentimientos_paciente ON consentimientos(paciente_id);

-- Índice para búsqueda por tipo y fecha
CREATE INDEX idx_consentimientos_tipo_fecha ON consentimientos(tipo, creado_en);
```

### Endpoint Backend Necesario
```typescript
POST /api/consentimientos
Body: { paciente_id, tipo, texto, version, aceptado, ip_address }
```

### Checklist
- [ ] Crear tabla consentimientos
- [ ] Crear índices
- [ ] Agregar a schema.sql
- [ ] Crear script de migración

---

## 🔴 TAREA 2: Tabla de Auditoría de Accesos

### Descripción
Registrar todos los accesos a datos sensibles (Art. 13 Ley 26.529 - integridad de historia clínica).

### Script SQL
```sql
-- Migration: Tabla de Auditoría de Accesos
-- Requisito: Art. 13 Ley 26.529 - Historia clínica informatizada

CREATE TABLE IF NOT EXISTS logs_acceso_datos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paciente_id INT NOT NULL,
    usuario_id INT NOT NULL COMMENT 'ID del médico/admin que accede',
    usuario_tipo ENUM('medico', 'admin', 'paciente', 'sistema') NOT NULL,
    tipo_operacion ENUM('ver', 'crear', 'editar', 'eliminar', 'exportar', 'imprimir') NOT NULL,
    recurso_tipo ENUM('paciente', 'historia_clinica', 'imagen', 'cita') NOT NULL,
    recurso_id INT COMMENT 'ID del recurso específico accedido',
    detalle TEXT COMMENT 'Campos específicos accedidos',
    ip_address VARCHAR(45),
    user_agent TEXT,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índice para búsqueda por paciente
CREATE INDEX idx_auditoria_paciente ON logs_acceso_datos(paciente_id);

-- Índice para búsqueda por médico
CREATE INDEX idx_auditoria_usuario ON logs_acceso_datos(usuario_id, usuario_tipo);

-- Índice para búsqueda por fecha (retención 5 años)
CREATE INDEX idx_auditoria_fecha ON logs_acceso_datos(creado_en);

-- Índice para búsquedas de seguridad
CREATE INDEX idx_auditoria_operacion ON logs_acceso_datos(tipo_operacion);
```

### Checklist
- [ ] Crear tabla logs_acceso_datos
- [ ] Crear índices
- [ ] Agregar a schema.sql
- [ ] Crear script de migración
- [ ] Considerar particionamiento por fecha (logs grandes)

---

## 🔴 TAREA 3: Tabla de Auditoría de Historia Clínica

### Descripción
Registrar cambios en historias clínicas para garantizar integridad e inalterabilidad (Art. 13 Ley 26.529).

### Script SQL
```sql
-- Migration: Auditoría de Historia Clínica
-- Requisito: Art. 13 Ley 26.529 - Integridad e inalterabilidad

CREATE TABLE IF NOT EXISTS historias_clinicas_auditoria (
    id INT AUTO_INCREMENT PRIMARY KEY,
    historia_id INT NOT NULL,
    historia_cita_id INT,
    historia_paciente_id INT NOT NULL,
    historia_doctor_id INT NOT NULL,
    campo_modificado VARCHAR(100) NOT NULL,
    valor_anterior TEXT,
    valor_nuevo TEXT,
    tipo_cambio ENUM('creacion', 'modificacion', 'eliminacion') NOT NULL DEFAULT 'modificacion',
    modificado_por INT NOT NULL COMMENT 'Doctor/admin que hizo el cambio',
    modificado_por_tipo ENUM('medico', 'admin') NOT NULL,
    ip_address VARCHAR(45),
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (historia_paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índice para búsqueda por historia
CREATE INDEX idx_hc_auditoria_historia ON historias_clinicas_auditoria(historia_id);

-- Índice para búsqueda por paciente
CREATE INDEX idx_hc_auditoria_paciente ON historias_clinicas_auditoria(historia_paciente_id);

-- Índice para búsqueda por fecha
CREATE INDEX idx_hc_auditoria_fecha ON historias_clinicas_auditoria(creado_en);
```

### Checklist
- [ ] Crear tabla historias_clinicas_auditoria
- [ ] Crear índices
- [ ] Agregar a schema.sql
- [ ] Crear script de migración

---

## 🔴 TAREA 4: Agregar Campos a Tabla Pacientes

### Descripción
Agregar campos necesarios para cumplimiento: fecha de baja, solicitud de eliminación.

### Script SQL
```sql
-- Migration: Campos de cumplimiento para pacientes
-- Requisito: Art. 14 Ley 26.529 - Derechos ARCO

ALTER TABLE pacientes ADD COLUMN (
    activo BOOLEAN DEFAULT TRUE COMMENT 'False = solicitud de eliminación pending',
    fecha_solicitud_eliminacion DATETIME COMMENT 'Cuando el paciente pidió eliminar sus datos',
    motivo_eliminacion TEXT COMMENT 'Razón de eliminación solicitada',
    fecha_baja DATETIME COMMENT 'Cuando se eliminaron efectivamente los datos',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Última modificación'
);

-- Índice para pacientes inactivos (eliminaciones pendientes)
CREATE INDEX idx_pacientes_activo ON pacientes(activo);
```

### Endpoint Backend Necesario
```typescript
POST /api/pacientes/:id/solicitar-eliminacion
Body: { motivo }
```

### Checklist
- [ ] Agregar columnas a pacientes
- [ ] Crear índice
- [ ] Agregar a schema.sql
- [ ] Crear script de migración

---

## 🟡 TAREA 5: Índices para Rendimiento Multi-Médico

### Descripción
Optimizar consultas para que cada médico acceda solo a sus pacientes atendidos.

### Script SQL
```sql
-- Migration: Índices para control de acceso multi-médico
-- Requisito: Médico solo ve pacientes que atendió

-- Índice para buscar citas por médico rápidamente
CREATE INDEX idx_citas_medico ON citas(doctor_id, fecha_hora);

-- Índice para buscar historias por médico rápidamente
CREATE INDEX idx_historias_medico ON historias_clinicas(doctor_id, creado_en);

-- Índice para buscar imágenes por médico
CREATE INDEX idx_imagenes_medico ON paciente_imagenes(cita_id);

-- Índice para paciente_médico (futuro control de acceso)
CREATE INDEX idx_paciente_doctor ON citas(paciente_id, doctor_id);
```

### Checklist
- [ ] Crear índices adicionales
- [ ] Agregar a schema.sql
- [ ] Crear script de migración

---

## 🟡 TAREA 6: Procedimientos de Retención de Datos

### Descripción
Crear scripts para manejar la política de retención de datos (10 años historias, 5 años logs).

### Script SQL
```sql
-- Migration: Políticas de retención de datos
-- Requisito: Documentar política de conservación

-- Tabla de configuración de retención
CREATE TABLE IF NOT EXISTS politicas_retencion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo_dato ENUM('historia_clinica', 'datos_paciente', 'log_acceso', 'consentimiento', 'log_sistema') NOT NULL UNIQUE,
    anos_retencion INT NOT NULL DEFAULT 10 COMMENT 'Años que se retiene',
    descripcion TEXT,
    activo BOOLEAN DEFAULT TRUE,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insertar políticas por defecto
INSERT INTO politicas_retencion (tipo_dato, anos_retencion, descripcion) VALUES
('historia_clinica', 10, 'Estándar médico legal Argentina'),
('datos_paciente', 10, 'Datos personales del paciente'),
('log_acceso', 5, 'Logs de auditoría de acceso'),
('consentimiento', 10, 'Registros de consentimiento'),
('log_sistema', 5, 'Logs operativos del sistema');

-- Procedimiento para archivar datos antiguos (ejecutar mensualmente via cron)
DELIMITER //
CREATE PROCEDURE sp_archivar_datos_antiguos()
BEGIN
    DECLARE fecha_corte_historias DATE;
    DECLARE fecha_corte_logs DATE;
    
    SET fecha_corte_historias = DATE_SUB(CURDATE(), INTERVAL 10 YEAR);
    SET fecha_corte_logs = DATE_SUB(CURDATE(), INTERVAL 5 YEAR);
    
    -- Archivar historias clínicas muy antiguas (mover a tabla histórica)
    -- NOTA: Por ley, las historias deben conservarse 10 años mínimo
    -- Este procedimiento es para datos MUY antiguos (>10 años)
    
    -- Eliminar logs de acceso muy antiguos
    DELETE FROM logs_acceso_datos WHERE creado_en < fecha_corte_logs;
    
    -- Registrar limpieza
    INSERT INTO logs_sistema (tipo, mensaje, detalles)
    VALUES ('LIMPIEZA', 'Ejecución de retención de datos', 
            CONCAT('Logs eliminados anteriores a ', fecha_corte_logs));
END //
DELIMITER ;
```

### Checklist
- [ ] Crear tabla politicas_retencion
- [ ] Crear procedimiento almacenado
- [ ] Agregar a schema.sql
- [ ] Crear script de migración
- [ ] Documentar cómo ejecutar el procedimiento (cron job)

---

## 🟢 TAREA 7: Soft Delete para Eliminación de Pacientes

### Descripción
Implementar eliminación suave para cumplir con derecho de supresión.

### Script SQL
```sql
-- Migration: Soft delete para pacientes
-- Requisito: Derecho de supresión (Art. 25.326)

-- Los campos ya fueron agregados en TAREA 4
-- Esta tarea es para crear la lógica de eliminación

-- Tabla para solicitudes de eliminación pendientes
CREATE TABLE IF NOT EXISTS solicitudes_eliminacion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paciente_id INT NOT NULL,
    motivo TEXT,
    ip_address VARCHAR(45),
    estado ENUM('pendiente', 'en_proceso', 'completada', 'rechazada') DEFAULT 'pendiente',
    procesado_por INT COMMENT 'Admin que procesó',
    fecha_proceso DATETIME,
    observaciones TEXT,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índice para buscar solicitudes pendientes
CREATE INDEX idx_solicitudes_estado ON solicitudes_eliminacion(estado, creado_en);

-- Índice para paciente
CREATE INDEX idx_solicitudes_paciente ON solicitudes_eliminacion(paciente_id);
```

### Checklist
- [ ] Crear tabla solicitudes_eliminacion
- [ ] Crear índices
- [ ] Agregar a schema.sql
- [ ] Crear script de migración

---

## 🔴 TAREA 8: Solucionar Error al Crear Médico (Derivado de Bug #003)

### Descripción
El agente de QA ha reportado un "Error al guardar el médico en el servidor" al intentar crear un "Nuevo Profesional" en el panel de administrador.
Como SQLArchitect, tu tarea es:
1. Revisar los logs del servidor al momento de recibir un `POST /api/doctores`.
2. Identificar si falta algún campo obligatorio en la tabla `doctores`, o si el payload esperado no concuerda con las restricciones de la base de datos (por ejemplo, longitud de varchar, non-null, etc.).
3. Corregir la validación o estructura de base de datos de ser necesario.

### Checklist
- [ ] Reproducir/investigar el fallo de la consulta SQL (INSERT en doctores).
- [ ] Solucionar restricciones, constraints o campos nulos que están bloqueando el guardado.
- [ ] Confirmar a @JSMaster si el payload enviado era el causante.

---
## 📋 RESUMEN DE MIGRACIONES A CREAR

| # | Archivo | Descripción |
|---|---------|-------------|
| 1 | `migration_v16_consentimientos.sql` | Tabla de consentimientos |
| 2 | `migration_v17_auditoria_accesos.sql` | Tabla de auditoría de accesos |
| 3 | `migration_v18_auditoria_hc.sql` | Auditoría de historia clínica |
| 4 | `migration_v19_campos_pacientes.sql` | Campos de cumplimiento pacientes |
| 5 | `migration_v20_indices_multimedico.sql` | Índices para multi-médico |
| 6 | `migration_v21_politicas_retencion.sql` | Políticas de retención |
| 7 | `migration_v22_solicitudes_eliminacion.sql` | Solicitudes de eliminación |

---

## 📝 NOTAS IMPORTANTES

### Orden de Ejecución
Ejecutar en orden numérico:
1. migration_v16 → 2. migration_v17 → 3. migration_v18 → etc.

### Pruebas
Después de cada migración:
- Verificar que las FK funcionan
- Verificar que los índices mejoran las consultas
- Probar que el soft delete no rompe consultas existentes

### Backup
**IMPORTANTE**: Hacer backup de la BD antes de ejecutar migraciones en producción.

### NO Modificar
- Tablas existentes con datos de producción (usar ALTER谨慎)
- Índices que afecten rendimiento sin pruebas
- Foreign Keys que rompan integridad referencial

---

*Última actualización: 2026-04-16*
