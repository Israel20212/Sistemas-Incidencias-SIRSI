# Guía de Ejecución - SIRSI

Este documento explica cómo ejecutar el sistema completo (Frontend + Backend) en su entorno local.

## Prerrequisitos
- Node.js instalado.
- Terminal (PowerShell o CMD).

## 1. Iniciar el Backend (Servidor)
El backend maneja la base de datos (SQLite) y la lógica de negocio.

1.  Abra una terminal.
2.  Navegue a la carpeta del backend:
    ```bash
    cd backend
    ```
3.  Arrancar el servidor:
    ```bash
    node server.js
    ```
    *Debería ver:* `Server is running on port 3000.` y `Connected to the SQLite database.`

## 2. Iniciar el Frontend (Interfaz)
1.  Abra **otra** terminal nueva.
2.  Navegue a la carpeta del frontend:
    ```bash
    cd frontend
    ```
3.  Arrancar el modo desarrollo:
    ```bash
    npm run dev
    ```
4.  Abra el enlace que aparece (ej. `http://localhost:5173`) en su navegador.

## Notas Técnicas
- **Base de Datos**: Se encuentra en el archivo `backend/database.sqlite`. No requiere instalar nada extra.
- **Puertos**:
    - Backend: 3000
    - Frontend: 5173
