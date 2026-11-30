# Safe Notes - Proyecto Full-Stack

Aplicación de gestión de notas con frontend en React + Vite (servido con Nginx) conectada a una API REST en Spring Boot (`/api/notas`) y persistencia en MySQL 8.0, orquestada con Docker Compose.

## Estructura del repositorio

- `safenotes-frontend/`: Interfaz web desarrollada en React + Vite con componentes modulares (`App`, `ListaNotas`, `TarjetaNota`), consumo de la API REST mediante `fetch`, `useState` y `useEffect`, `Dockerfile` y `nginx.conf` con proxy inverso `/api/` hacia el backend.
- `safenotes-api extraido/`: Backend en Spring Boot (Java 27) que expone los endpoints en `/api/notas` con manejo de CORS, operaciones CRUD y su `Dockerfile`.
- `evidencia-interfaz-inicial/`: Evidencia de la interfaz estática inicial (HTML, CSS y JavaScript con almacenamiento local en el navegador), separada para mantener el historial sin mezclarla con la versión actual.
- `script_safe_notes.sql` y `DIAGRAMA NOTAS DE SEGURIDAD FINALES.PNG`: Script SQL y diagrama del modelo/seguridad del proyecto.
- `docker-compose.yml`: Orquestación de los servicios de base de datos (`safenotes-db`), backend (`safenotes-backend`) y frontend (`safenotes-frontend`).

## Despliegue con Docker Compose

Desde la raíz del proyecto en PowerShell o terminal:

```bash
docker compose up --build -d
