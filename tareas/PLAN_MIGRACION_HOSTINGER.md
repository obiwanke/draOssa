# Plan de Migración a Hostinger (Producción)

¡Hola! Soy tu agente PMO. Como solicitaste, he analizado la estructura de nuestro proyecto y he diseñado un plan extremadamente detallado para la migración a producción usando **Hostinger**.

> [!IMPORTANT]
> **Elección del Plan de Hostinger:** Nuestro proyecto consta de un Frontend en React (Vite), un Backend en Node.js (Express) y una base de datos MySQL. Los planes de **Hosting Compartido (Shared Hosting)** tradicionales de Hostinger están optimizados para PHP y estáticos, pero **NO** son adecuados para levantar aplicaciones Node.js permanentemente.
>
> Para este stack, es **estrictamente necesario** que adquieras un plan **VPS (Virtual Private Server)** en Hostinger (por ejemplo, el VPS KVM 1 o VPS KVM 2, que suelen venir con Ubuntu). 

A continuación, presento los pasos exactos que debemos seguir.

---

## 🏗️ Fase 1: Preparación Local del Proyecto

Antes de subir nada a Hostinger, debemos "empaquetar" nuestro proyecto de desarrollo a versiones optimizadas para producción.

### 1. Preparar la Base de Datos
1. Exporta tu base de datos MySQL local actual. Puedes usar una interfaz gráfica como phpMyAdmin o DBeaver, o desde la consola:
   ```bash
   mysqldump -u tu_usuario_local -p draossa_db > draossa_backup.sql
   ```
2. Guarda este archivo `draossa_backup.sql`, lo necesitaremos más adelante.

### 2. Compilar el Backend
1. Abre tu terminal y ve a la carpeta del backend: `cd backend`
2. Instala dependencias si no lo has hecho: `npm install`
3. Ejecuta el build de TypeScript: 
   ```bash
   npm run build
   ```
4. Esto creará una carpeta `backend/dist` con el código JavaScript nativo listo para el servidor.

### 3. Compilar el Frontend
1. Ve a la carpeta raíz del proyecto (donde está el frontend) y asegúrate de que las rutas a la API (el backend) apunten al dominio de producción (o a sus rutas relativas `/api/...`).
2. Ejecuta:
   ```bash
   npm run build
   ```
3. Esto generará una carpeta `dist/` en la raíz con todo el React minificado y compilado.

---

## 🌐 Fase 2: Configuración Inicial del VPS en Hostinger

Una vez adquirido el VPS en Hostinger y que tengas acceso a sus credenciales de panel:

### 1. Acceder por SSH
En el panel de Hostinger, busca la IP, usuario (usualmente `root`) y contraseña de tu servidor VPS. Desde tu terminal local, ingresa:
```bash
ssh root@<IP_DEL_VPS_HOSTINGER>
```

### 2. Actualizar el Servidor (Ubuntu)
Al entrar por primera vez, actualiza los paquetes:
```bash
sudo apt update && sudo apt upgrade -y
```

### 3. Instalar Node.js, Nginx y MySQL
Vamos a instalar el software necesario en el servidor.
```bash
# Instalar Nginx (Servidor Web)
sudo apt install nginx -y

# Instalar MySQL Server
sudo apt install mysql-server -y

# Instalar Node.js (Recomiendo usar el repositorio oficial de NodeSource para tener la versión 20+)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

### 4. Instalar PM2 (Gestor de Procesos de Node)
PM2 se encarga de que tu backend se ejecute en segundo plano y se reinicie automáticamente si falla.
```bash
sudo npm install pm2 -g
```

---

## 🗄️ Fase 3: Restaurar la Base de Datos en Producción

### 1. Configurar MySQL en el VPS
Ejecuta la configuración de seguridad:
```bash
sudo mysql_secure_installation
```
*(Sigue los pasos y establece una contraseña fuerte para el root de MySQL).*

### 2. Crear las Credenciales y Base de Datos
Entra a MySQL:
```bash
sudo mysql -u root -p
```
Y ejecuta los comandos para crear la base de datos y usuario:
```sql
CREATE DATABASE draossa_db;
CREATE USER 'draossa_user'@'localhost' IDENTIFIED BY 'Tu_Contrasena_Segura_123!';
GRANT ALL PRIVILEGES ON draossa_db.* TO 'draossa_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. Subir el archivo `.sql` e importarlo
1. Sube tu archivo `draossa_backup.sql` desde tu PC local al VPS de Hostinger. Puedes usar `scp` o un cliente como FileZilla (SFTP).
   *Comando SCP desde tu PC:* `scp draossa_backup.sql root@<IP_DEL_VPS>:/root/`
2. En el VPS, importa la base de datos:
   ```bash
   mysql -u draossa_user -p draossa_db < /root/draossa_backup.sql
   ```

---

## ⚙️ Fase 4: Despliegue del Backend

### 1. Subir los Archivos
Usando un gestor de archivos (FileZilla) o SSH, crea un directorio para tu app en el servidor:
```bash
mkdir -p /var/www/draOssa/backend
```
**Solo debes subir** los siguientes archivos desde tu carpeta `backend/` local hacia `/var/www/draOssa/backend` en el VPS:
* La carpeta `dist/` completa (que generaste en la Fase 1)
* El archivo `package.json`
* El archivo `package-lock.json`
* El archivo `.env` (Opcional si prefieres crearlo directo allá).

> [!CAUTION]
> ¡NO subas la carpeta `node_modules` ni la carpeta `src` (el código fuente TypeScript) al servidor de producción!

### 2. Levantar el Backend
1. En el VPS, dirígete a la carpeta:
   ```bash
   cd /var/www/draOssa/backend
   ```
2. Instala solo las dependencias de producción:
   ```bash
   npm install --omit=dev
   ```
3. Configura tu `.env`. Asegúrate de poner las credenciales de la DB recién creadas (`draossa_user` y tu contraseña) y el puerto deseado (ej. 5000).
4. Arranca el servicio con PM2 apuntando al archivo transpilado:
   ```bash
   pm2 start dist/server.js --name "api-draossa"
   # Guardar el estado para el reinicio del servidor
   pm2 save
   pm2 startup
   ```

---

## 🎨 Fase 5: Despliegue del Frontend (React Vite)

### 1. Archivos del Frontend
Crea la carpeta para los archivos estáticos en Nginx:
```bash
mkdir -p /var/www/draOssa/frontend
```
Sube el contenido completo de tu carpeta local `dist/` (del frontend) hacia la carpeta `/var/www/draOssa/frontend` en el servidor VPS.

---

## 🚦 Fase 6: Configurar Nginx (Dominio y Ruteo)

Acá le decimos a Nginx cómo comportarse cuando alguien entra a tu dominio web.

1. Crea un archivo de configuración de Nginx:
   ```bash
   sudo nano /etc/nginx/sites-available/draossa
   ```
2. Pega la siguiente configuración (Asegúrate de cambiar `tu-dominio.com` por tu dominio de Hostinger configurado a esa IP):

```nginx
server {
    listen 80;
    server_name tu-dominio.com www.tu-dominio.com;

    # 1. Configuración del Frontend
    root /var/www/draOssa/frontend;
    index index.html index.htm;

    location / {
        try_files $uri $uri/ /index.html; # Fundamental para que React Router funcione
    }

    # 2. Configuración del Reverse Proxy para el Backend (Node.js)
    # Suponiendo que tu backend tiene rutas que inician con /api y corre en el puerto 5000
    location /api/ {
        proxy_pass http://localhost:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```
3. Guarda el archivo (Ctrl+O, Enter, Ctrl+X).
4. Habilita el sitio y reinicia Nginx:
   ```bash
   sudo ln -s /etc/nginx/sites-available/draossa /etc/nginx/sites-enabled/
   sudo nginx -t   # Esto verifica que no haya errores de sintaxis
   sudo systemctl restart nginx
   ```

---

## 🔒 Fase 7: Aplicar Seguridad (Certificado SSL - HTTPS)

Para que tu sitio muestre "La conexión es segura" y tus peticiones encriptadas.
1. Instala Certbot:
   ```bash
   sudo apt install certbot python3-certbot-nginx -y
   ```
2. Aplica el certificado (Sigue las instrucciones en pantalla, pedirá un correo):
   ```bash
   sudo certbot --nginx -d tu-dominio.com -d www.tu-dominio.com
   ```

### ✅ ¡Migración Completa!
Con este plan, hemos llevado exitosamente toda la arquitectura de desarrollo a un entorno de producción robusto (`VPS Hostinger` + `Nginx` + `PM2` + `MySQL`).

---

## 🔄 Fase 8: Mantenimiento y Actualizaciones Futuras (Workflow Correcto)

En respuesta a tu duda: **Sí y No**. 

**La forma manual (La más rudimentaria):**
Si detectas un error, tendrías que arreglarlo en este proyecto local, volver a compilar (`npm run build`), y subir por FTP/SFTP **únicamente los archivos modificados** a la carpeta `/var/www/draOssa/...` y reiniciar `pm2` (si tocaste el backend). Es tedioso.

**La forma profesional (Lo que recomiendo como PMO):**
Para evitar tener que subir archivos manualmente en cada cambio, debemos configurar un flujo utilizando **Git**.

### La estrategia con Git (Recomendada)
1. Convertimos este proyecto local en un repositorio de **GitHub** (o GitLab).
2. En el servidor VPS de Hostinger, instalamos **Git** y clonamos el repositorio directamente en `/var/www/draOssa/`.
3. Cuando hagas un arreglo local, simplemente ejecutas:
   ```bash
   git add .
   git commit -m "Arreglo de error en el perfil"
   git push origin main
   ```
4. Luego, entras al servidor por SSH, haces `git pull`, y ejecutas un pequeño "script" (que construiremos luego) que haga el `npm run build` y reinicie PM2 de forma automática directamente dentro del servidor.

### La estrategia 100% Automática (CI/CD con GitHub Actions)
Un paso más allá: Configuraremos tu GitHub para que, al momento en que tú haces un *push* desde tu computadora, los servidores de GitHub se conecten a tu Hostinger, compilen todo y suban la actualización de manera **totalmente automática**. Tu única tarea sería programar y hacer "push". 

¿Te gustaría que añadamos el flujo de Git / GitHub Actions como parte del plan de migración inicial para no tener que sufrir subiendo archivos manualmente?

**¿Necesitas que ejecutemos alguno de los pasos de la Fase 1 ahora mismo para adelantarnos?**
