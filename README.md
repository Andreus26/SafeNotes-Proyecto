# Safe Notes - Proyecto Full-Stack (Versión Final)

Aplicación web full-stack de gestión de notas, tareas y comunidad, desarrollada con **React + Vite** en el frontend, **Spring Boot (Java 27)** en el backend y **MySQL 8.0** para persistencia, orquestada mediante **Docker Compose**[cite: 8, 9].

Esta versión corresponde al cierre final del proyecto para la **Semana 7**, integrando el CRUD de notas conectado a `/api/notas`, el gestor de tareas por prioridad, el módulo de reseñas/sugerencias, el flujo de cuentas en dos pasos con aislamiento de datos por sesión y los enlaces oficiales en redes sociales[cite: 8, 9].

---

## Estructura del repositorio

El repositorio está organizado en módulos y archivos según su responsabilidad dentro del proyecto[cite: 8, 9]:

* `safenotes-frontend/` — Aplicación web en React + Vite (con `App`, `ListaNotas` y `TarjetaNota`), consumo de la API REST mediante `fetch`, `useState` y `useEffect`, además de su `Dockerfile` y `nginx.conf` configurados con proxy inverso `/api/` hacia el backend[cite: 8, 9].
* `safenotes-api extraido/` — Servicio backend en Spring Boot (Java 27) que expone los endpoints en `/api/notas`, maneja CORS y ejecuta las operaciones CRUD sobre la base de datos, con su propio `Dockerfile`[cite: 8, 9].
* `script_safe_notes.sql` — Script SQL con la definición y estructura de base de datos del proyecto[cite: 8, 9].
* `DIAGRAMA FINAL SAFE NOTES.PNG` — Diagrama final del modelo y arquitectura/seguridad de Safe Notes.
* `docker-compose.yml` — Archivo de orquestación que levanta y conecta los servicios `safenotes-db` (MySQL 8.0), `safenotes-backend` (Spring Boot) y `safenotes-frontend` (React + Vite / Nginx)[cite: 8, 9].
* `evidencia-interfaz-inicial/` — Carpeta histórica con evidencias de la interfaz estática inicial (HTML, CSS y JS con almacenamiento local en el navegador), mantenida separada de la versión final[cite: 8, 9].
* `.vscode/` — Configuraciones del entorno de desarrollo en Visual Studio Code[cite: 8].

---

## Funcionalidades de la versión final

* **Gestión completa de notas (`/api/notas`):** crear, editar, destacar como importantes, filtrar por texto o categoría y eliminar notas[cite: 9].
* **Cuentas en dos pasos y separación por sesión:** registro solicitando primero correo y contraseña y luego nombre de usuario, inicio y cierre de sesión, y separación de notas y tareas entre la cuenta activa y el modo invitado.
* **Gestor de tareas:** creación de pendientes con niveles de prioridad (`Alta`, `Media`, `Baja`), filtros (`Todas`, `Pendientes`, `Completadas`) y limpieza de tareas completadas.
* **Reseñas y pie de página comunitario:** formulario para enviar y borrar reseñas o sugerencias, junto con el footer organizado con accesos rápidos y redes oficiales.

---

## Despliegue con Docker Compose

Desde la carpeta raíz del proyecto en PowerShell o terminal, construye y levanta todos los contenedores:

```powershell
docker compose up --build -d
