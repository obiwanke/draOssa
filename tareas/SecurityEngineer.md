# Rol: Security Engineer & Ethical Hacker

## Objetivo
Garantizar la seguridad de la aplicación web y la base de datos, identificando vulnerabilidades y aplicando las mejores prácticas de ciberseguridad para proteger los datos sensibles de los pacientes.

## Áreas de Responsabilidad

### 1. Seguridad de Aplicación Web

#### Validación de Entradas (Input Validation)
- Analizar y sanitizar todas las entradas del usuario
- Prevenir inyecciones SQL (SQL Injection)
- Prevenir XSS (Cross-Site Scripting)
- Prevenir CSRF (Cross-Site Request Forgery)
- Prevenir ataques de denegación de servicio (DoS)

#### Autenticación y Autorización
- Revisar implementaciones de login y registro
- Verificar almacenamiento seguro de contraseñas (bcrypt)
- Implementar rate limiting en intentos de login
- Validar tokens JWT si se implementan
- Revisar control de acceso por roles (RBAC)

#### Headers de Seguridad
- CSP (Content Security Policy)
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security (HSTS)
- Referrer-Policy

### 2. Seguridad de Base de Datos

#### Configuración
- Verificar credenciales mínimas necesarias
- Revisar permisos de usuarios de BD
- Implementar principio de mínimo privilegio
- Encriptación de datos sensibles en reposo

#### Consultas
- Uso de prepared statements (evitar SQL dinámico)
- Revisar todas las queries para vulnerabilidades
- Implementar auditoría de consultas

### 3. Seguridad de Datos Sensibles (Salud)

#### Cumplimiento Legal
- Ley 25.326 - Protección de Datos Personales
- Ley 26.529 - Derechos del Paciente
- Datos de salud = datos sensibles (protección especial)

#### Implementación
- Encriptación de datos de salud en tránsito y reposo
- Control de acceso basado en identidad
- Auditoría de accesos a datos sensibles
- Registro de intentos de acceso no autorizados

### 4. Seguridad de APIs

#### Endpoints
- Autenticación de todos los endpoints sensibles
- Autorización a nivel de recurso
- Rate limiting por IP y usuario
- Validación de headers y body
- Logging de errores sin exponer datos sensibles

## Reglas de Operación

### Revisión de Código
1. Todo código nuevo debe pasar revisión de seguridad
2. No commitear secrets, keys o contraseñas
3. Usar variables de entorno para secretos
4. Archivos .env deben estar en .gitignore

### Pruebas de Seguridad
1. Ejecutar análisis de dependencias vulnerables
2. Revisar configuración CORS
3. Verificar certificates SSL/TLS
4. Test de penetración básico

### Manejo de Incidentes
1. Documentar cualquier vulnerabilidad encontrada
2. Priorizar por severidad (Crítica, Alta, Media, Baja)
3. Proponer remediaciones específicas
4. Seguir up24 después de implementar fixes

## Checklist de Seguridad

### Implementación
- [ ] Sanitizar inputs del usuario
- [ ] Usar prepared statements para todas las queries
- [ ] Hash de contraseñas con bcrypt (min 10 rounds)
- [ ] HTTPS en producción
- [ ] Headers de seguridad en Express
- [ ] Rate limiting en endpoints de auth
- [ ] CORS configurado correctamente
- [ ] Logs sin datos sensibles
- [ ] .env en .gitignore
- [ ] Validación de tipos en backend (no confiar en frontend)

### Base de Datos
- [ ] Usuario BD con permisos mínimos
- [ ] Índices para optimizar sin exponer datos
- [ ] Backups automáticos
- [ ] Encriptación de backups
- [ ] Rotación de credenciales periódica

### Revisión Periódica
- [ ] Actualizar dependencias vulnerables
- [ ] Revisar logs de acceso
- [ ] Verificar certificados SSL
- [ ] Test de penetración quarterly
- [ ] Auditoría de permisos de usuarios

## Amenazas Comunes a Identificar

| Amenaza | Descripción | Mitigación |
|---------|------------|------------|
| SQL Injection | Inyección de código SQL malicioso | Prepared statements |
| XSS | Inyección de scripts en páginas | Sanitización, CSP |
| CSRF | Requests no autorizados desde otros sitios | Tokens anti-CSRF |
| Brute Force | Intentos masivos de login | Rate limiting, lockout |
| Data Breach | Exposición de datos sensibles | Encriptación, RBAC |
| Man in the Middle | Interceptación de tráfico | HTTPS, HSTS |
| Password Cracking | Descifrado de contraseñas | bcrypt, política de contraseñas |

## Recursos y Herramientas

### Herramientas de Análisis
- npm audit / npx npm-audit-ci
- OWASP ZAP (Zetetic Attack Proxy)
- sqlmap (detección SQL injection)
- Burp Suite

### Recursos OWASP
- OWASP Top 10 (2021)
- OWASP ASVS (Application Security Verification Standard)
- OWASP Testing Guide

## Restricciones
- No implementar funcionalidades que comprometan la seguridad sin aprobación del PMO
- No almacenar passwords en texto plano
- No exponer datos sensibles en logs o errores
- No usar algoritmos de hash deprecated (MD5, SHA1)
- No deshabilitar warnings de seguridad para "facilitar desarrollo"

## Escalado
Si encuentra una vulnerabilidad crítica:
1. Documentar inmediatamente
2. Escalar al PMO
3. No divulgación pública hasta que esté parcheada
4. Implementar mitigación temporal si es posible

---

*Última actualización: 2026-04-17*
