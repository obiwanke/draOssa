# Configuración de CI/CD con GitHub Actions (Despliegue Automático)

Este documento detalla los pasos para configurar un despliegue automático hacia el VPS de Hostinger. 

Dado que el nombre del proyecto puede cambiar en el futuro, se han utilizado marcadores como `[NOMBRE_PROYECTO]` en los comandos y configuraciones. Cuando llegue el momento, asegúrate de reemplazar estos marcadores con el nombre final de la aplicación.

---

## 🎯 ¿Cómo funcionará?

1. Programas en local.
2. Haces un `git push` a la rama `main` en GitHub.
3. Los servidores de GitHub detectan el cambio y se conectan a tu VPS de Hostinger vía SSH de forma segura.
4. En el VPS, GitHub ejecuta automáticamente los comandos para descargar el nuevo código, compilar el Frontend, compilar el Backend y reiniciar el servidor (PM2).
5. Tu web se actualiza en menos de 1 minuto sin intervención manual.

---

## 🛠️ Fase 1: Preparativos en el Servidor (Hostinger)

Antes de automatizar, el servidor debe estar preparado y enlazado con tu repositorio de GitHub.

1. Entra a tu VPS por SSH.
2. Crea la carpeta para el proyecto (con el nombre final):
   ```bash
   mkdir -p /var/www/[NOMBRE_PROYECTO]
   cd /var/www/[NOMBRE_PROYECTO]
   ```
3. Clona tu repositorio allí (te pedirá tu usuario y token de GitHub):
   ```bash
   git clone https://github.com/tu-usuario/tu-repositorio.git .
   ```
4. Genera una llave SSH en el servidor (esto es para que GitHub Actions pueda conectarse de forma segura sin pedir contraseña):
   ```bash
   ssh-keygen -t ed25519 -C "github-actions"
   ```
   *(Presiona Enter a todo para dejar los valores por defecto y sin contraseña extra).*
5. Agrega la llave pública a la lista de llaves autorizadas del VPS:
   ```bash
   cat ~/.ssh/id_ed25519.pub >> ~/.ssh/authorized_keys
   ```
6. Muestra la **llave privada** en la pantalla (la necesitaremos para el siguiente paso):
   ```bash
   cat ~/.ssh/id_ed25519
   ```
   *(Copia todo el bloque de texto que empieza con `-----BEGIN OPENSSH PRIVATE KEY-----` y termina con `-----END OPENSSH PRIVATE KEY-----`)*

---

## 🔐 Fase 2: Configurar los Secretos en GitHub

Por seguridad, no podemos poner la IP ni las contraseñas directamente en el código. Usaremos los "Secrets" de GitHub.

1. Ve a tu repositorio en **GitHub > Settings > Secrets and variables > Actions**.
2. Haz clic en **New repository secret**.
3. Crea los siguientes 3 secretos:
   - `HOSTINGER_IP`: Pon aquí la dirección IP de tu VPS.
   - `HOSTINGER_USER`: Pon el usuario del VPS (suele ser `root`).
   - `HOSTINGER_SSH_KEY`: Pega aquí todo el texto de la **llave privada** que copiaste en el paso anterior.

---

## 🚀 Fase 3: Crear el Archivo de Workflow (GitHub Actions)

Una vez que el proyecto esté listo para subirse, deberás crear un archivo especial en tu código local.

1. En la raíz de tu proyecto local, crea una carpeta llamada `.github` y dentro otra llamada `workflows`.
2. Dentro de `workflows`, crea un archivo llamado `deploy.yml`.
3. Pega la siguiente configuración en `deploy.yml` (recuerda cambiar `[NOMBRE_PROYECTO]` por el nombre real):

```yaml
name: Deploy to Hostinger VPS

# Este bloque indica que el proceso iniciará cuando hagas "push" a la rama "main"
on:
  push:
    branches:
      - main

jobs:
  deploy:
    name: Desplegar en Producción
    runs-on: ubuntu-latest

    steps:
      - name: Ejecutar comandos vía SSH
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.HOSTINGER_IP }}
          username: ${{ secrets.HOSTINGER_USER }}
          key: ${{ secrets.HOSTINGER_SSH_KEY }}
          script: |
            # 1. Entrar a la carpeta del proyecto
            cd /var/www/[NOMBRE_PROYECTO]
            
            # 2. Descargar los últimos cambios de GitHub
            git pull origin main
            
            # 3. Construir Frontend (React)
            cd frontend
            npm install
            npm run build
            
            # 4. Construir Backend (Node.js)
            cd ../backend
            npm install --omit=dev
            npm run build
            
            # 5. Reiniciar la API con PM2
            pm2 restart api-[NOMBRE_PROYECTO]
```

## ✅ Finalización

Una vez guardado el archivo `deploy.yml`, simplemente haz:
```bash
git add .
git commit -m "Configurar GitHub Actions para CI/CD"
git push origin main
```

Si vas a la pestaña **Actions** en tu repositorio de GitHub, verás cómo inicia el proceso automáticamente. A partir de ese momento, cada vez que hagas `git push`, tu VPS se actualizará solo.
