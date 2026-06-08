#!/bin/bash
# Script de backup automático para draOssa
# Uso: ./backup.sh

PROYECTO="draOssa"
CARPETA_ORIGEN="/home/mando/Documentos/PaginasWeb/draOssa"
CARPETA_BACKUP="/home/mando/Documentos/PaginasWeb/backups/$PROYECTO"
FECHA=$(date +%Y%m%d_%H%M%S)

mkdir -p "$CARPETA_BACKUP"

# Backup completo del proyecto en una sola carpeta
mkdir -p "$CARPETA_BACKUP/backup_$FECHA"

# Copiar todo el proyecto (incluye archivos ocultos como .agent)
cp -r "$CARPETA_ORIGEN"/* "$CARPETA_BACKUP/backup_$FECHA/" 2>/dev/null
cp -r "$CARPETA_ORIGEN"/.* "$CARPETA_BACKUP/backup_$FECHA/" 2>/dev/null

# Excluir carpetas que no necesitamos guardar
rm -rf "$CARPETA_BACKUP/backup_$FECHA/node_modules"
rm -rf "$CARPETA_BACKUP/backup_$FECHA/dist"
rm -rf "$CARPETA_BACKUP/backup_$FECHA/llm-env"
rm -rf "$CARPETA_BACKUP/backup_$FECHA/node_modules"
rm -rf "$CARPETA_BACKUP/backup_$FECHA/.vite"
rm -rf "$CARPETA_BACKUP/backup_$FECHA/*.log"

# Backup de base de datos MySQL (si está corriendo)
if command -v mysql &> /dev/null; then
    cd "$CARPETA_BACKUP/backup_$FECHA"
    mysqldump -h localhost -u admin -pLadilla12 dra_ossa_db > "draOssa_db_$FECHA.sql" 2>/dev/null
    echo "✅ Base de datos incluida"
fi

# Comprimir para ahorrar espacio
cd "$CARPETA_BACKUP"
tar -czf "backup_$FECHA.tar.gz" "backup_$FECHA"
rm -rf "backup_$FECHA"

echo "✅ Backup completado: $PROYECTO/backup_$FECHA.tar.gz"
echo "📁 Ubicación: $CARPETA_BACKUP"
echo ""
echo "Lista de backups:"
ls -lh "$CARPETA_BACKUP" | grep -v "^total"