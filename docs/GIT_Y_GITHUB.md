# Guía de Git y GitHub - Proyecto Dra. Ossa

## ¿Qué es Git y GitHub?

- **Git**: Es un sistema que guarda el historial de cambios de tus archivos. Como un "control de versiones" que te permite volver atrás si algo sale mal.
- **GitHub**: Es una página web donde se sube ese historial para tenerlo en la nube, compartirlo, y tener respaldo.

---

## 1. Autenticación con GitHub (primer paso)

Antes de subir algo, hay que conectar tu computadora con tu cuenta de GitHub.

**Comando:**
```
gh auth login
```

**Qué hacer paso a paso:**
1. Ejecutas `gh auth login` en la terminal
2. Te pregunta: ¿Qué servicio? → Elige `GitHub`
3. Te pregunta: ¿Qué protocolo? → Elige `HTTPS` (es más fácil, no necesita llaves SSH)
4. Te da un código como `XXXX-XXXX`
5. Abres `https://github.com/login/device` en tu navegador
6. Inicias sesión en GitHub (con Google o tu usuario)
7. Pegas el código y confirmas
8. La terminal muestra "Authentication complete" y "Logged in as tu-usuario"

---

## 2. Archivo .gitignore

Es un archivo que le dice a Git "no guardes estos archivos, son basura o cosas privadas".

**¿Qué contiene nuestro `.gitignore`?**

```
node_modules/    # Librerías de JavaScript (se descargan con npm install)
dist/            # Archivos compilados (se generan al construir)
build/           # Archivos compilados
.env             # Variables de entorno (contienen contraseñas)
.env.local       # Lo mismo
*.log            # Archivos de registro
.DS_Store        # Archivos de macOS
*.pid            # Archivos temporales de procesos
llm-env/         # Entorno virtual de Python
```

**¿Por qué?** Porque `node_modules` pesa cientos de megas y cualquiera puede descargarlo con `npm install`. Las claves en `.env` no deben subirse por seguridad.

---

## 3. Hacer el primer commit

Un **commit** es una "foto" del proyecto en un momento dado.

**Comandos:**

```
git add -A                    # Prepara todos los archivos para la foto
git commit -m "mensaje"       # Toma la foto con una descripción
```

El primer commit fue: `chore: initial commit - Dra. Ossa medical appointment system`

---

## 4. Crear el repositorio en GitHub

Un **repositorio** es la carpeta del proyecto en la nube.

**Comando:**
```
gh repo create draOssa --public --source=. --remote=origin --push
```

Esto:
- Crea un repo llamado `draOssa` en GitHub (público)
- Lo conecta con tu carpeta local (`--remote=origin`)
- Sube todo (`--push`)

**Resultado:** `https://github.com/obiwanke/draOssa`

---

## 5. Push (subir cambios a GitHub)

Cuando ya tienes commits locales y quieres subirlos a GitHub:

```
git push origin master
```

O la primera vez:
```
git push -u origin master
```

El `-u` guarda la conexión para que después solo escribas `git push`.

---

## 6. Versiones con tags

Los **tags** marcan puntos importantes (versiones) en el historial.

**Crear un tag:**
```
git tag -a v0.1.0 -m "v0.1.0 - Descripción de lo que hay en esta versión"
```

**Subir el tag a GitHub:**
```
git push origin v0.1.0
```

Las versiones se ven en: `https://github.com/obiwanke/draOssa/releases`

**Convención de versiones (SemVer):**
- `v0.1.0` - Versión inicial de desarrollo
- `v0.2.0` - Nueva funcionalidad
- `v0.2.1` - Corrección de error
- `v1.0.0` - Primera versión estable y completa

---

## 7. Flujo de trabajo diario (cómo trabajar de ahora en adelante)

Cuando hagas cambios en el proyecto y quieras guardarlos:

```
# 1. Ver qué archivos cambiaron
git status

# 2. Ver qué cambios exactos hiciste
git diff

# 3. Preparar los cambios
git add .

# 4. Guardar el cambio con un mensaje
git commit -m "feat: agregué el formulario de registro"

# 5. Subir a GitHub
git push
```

**Consejos:**
- Haz commit cuando completes algo concreto (no cada prueba tonta)
- Borra archivos de prueba que no sirvan antes de hacer commit
- No subas claves, contraseñas ni tokens

---

## 8. Comandos útiles para el día a día

| Comando | Qué hace |
|---------|----------|
| `git status` | Muestra qué archivos están modificados |
| `git diff` | Muestra los cambios línea por línea |
| `git add archivo.ts` | Prepara un archivo específico |
| `git add .` | Prepara todos los archivos |
| `git commit -m "mensaje"` | Guarda los cambios |
| `git push` | Sube los cambios a GitHub |
| `git pull` | Baja los cambios de GitHub (si trabajas con alguien más) |
| `git log --oneline` | Muestra el historial de commits |
| `git tag -a v0.X.X -m "mensaje"` | Crea una versión |

---

## Resumen de lo que hicimos hoy

1. Autenticamos la terminal con GitHub (`gh auth login`)
2. Creamos `.gitignore` para no subir basura
3. Hicimos el primer commit del proyecto completo
4. Creamos el repositorio en GitHub (`draOssa`)
5. Subimos el código a GitHub
6. Marcamos la versión `v0.1.0`

Tu proyecto ahora está en: **https://github.com/obiwanke/draOssa**
