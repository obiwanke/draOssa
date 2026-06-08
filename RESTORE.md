# 📦 BACKUP Y RESTAURACIÓN - draOssa

## Hacer Backup

Ejecutar antes de descansar:
```bash
cd /home/mando/Documentos/PaginasWeb/draOssa
./backup.sh
```

Los backups se guardan en:
```
/home/mando/Documentos/PaginasWeb/backups/draOssa/
```

---

## Restaurar Backup

### Paso 1: Extraer el backup
```bash
mkdir -p /tmp/restore
tar -xzf /home/mando/Documentos/PaginasWeb/backups/draOssa/backup_AAAAMMDD_HHMMSS.tar.gz -C /tmp/restore
cd /tmp/restore/backup_AAAAMMDD_HHMMSS
```

### Paso 2: Copiar archivos al proyecto
```bash
cp -r src backend db tareas .agent package.json vite.config.ts tailwind.config.js tsconfig.json index.html backup.sh /home/mando/Documentos/PaginasWeb/draOssa/
```

### Paso 3: Instalar dependencias
```bash
cd /home/mando/Documentos/PaginasWeb/draOssa
npm install
```

### Paso 4: Restaurar base de datos
```bash
# Crear base de datos (si no existe)
mysql -u admin -pLadilla12 -e "CREATE DATABASE IF NOT EXISTS dra_ossa_db;"

# Restaurar datos
mysql -u admin -pLadilla12 dra_ossa_db < draOssa_db_AAAAMMDD_HHMMSS.sql
```

### Paso 5: Iniciar el proyecto
```bash
# Terminal 1: Backend
cd backend
npm install
npm run dev

# Terminal 2: Frontend
npm run dev
```

---

## Contenido del Backup

El backup incluye:
- `src/` - Código React (frontend)
- `backend/` - Servidor Node.js (API)
- `db/` - Scripts SQL y migraciones
- `tareas/` - Documentación del proyecto
- `.agent/` - Agentes del proyecto
- `.env` - Configuración
- `draOssa_db_*.sql` - Base de datos completa
- Archivos de configuración (package.json, vite.config.ts, etc.)

---

## Notas Importantes

- Los backups NO incluyen: `node_modules/`, `dist/`, `llm-env/` (se regeneran automáticamente)
- La contraseña de MySQL está en `.env` (no compartir)
- Ejecutar `npm run build` antes de desplegar en producción