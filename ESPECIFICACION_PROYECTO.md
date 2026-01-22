# Especificación Técnica del Proyecto SIRSI

**Estado:** Construido (Fase de Maquetado Funcional)
**Fecha:** 16 de Enero de 2026

## resumen Ejecutivo
El **Sistema Interno de Registro y Seguimiento de Incidencias (SIRSI)** ha sido desarrollado como una aplicación web moderna ("Single Page Application") que permite la gestión ágil de reportes internos.

Debido a restricciones técnicas en el entorno de servidor local (bloqueos SSL y de Puertos en XAMPP), la arquitectura evolucionó de un stack LAMP tradicional a un stack **JavaScript Fullstack (MEVN/Node)** altamente portable.

## Stack Tecnológico Definitivo

### Frontend (Interfaz de Usuario)
*   **Framework:** **Vue.js 3** (Composition API).
*   **Enrutamiento:** Vue Router.
*   **Estilos:** CSS Vanilla con Sistema de Diseño Institucional (Variables CSS personalizadas).
*   **Estado:** Pinia (Gestión de sesión).

### Backend (Servidor y API)
*   **Entorno:** **Node.js**.
*   **Framework:** **Express.js**.
*   **Base de Datos:** **SQLite**.
    *   *Nota:* Se eligió SQLite por ser "Serverless" (sin servidor). La base de datos es un archivo local (`backend/database.sqlite`), eliminando por completo los conflictos de puertos (3306/3307) y problemas de conexión de XAMPP.

## Arquitectura del Sistema

### Estructura de Carpetas
```text
Maquetado-SIRSI/
├── frontend/           (Cliente Vue.js)
│   ├── src/views/      (Pantallas: Login, Dashboard, Incidencias)
│   └── src/assets/     (Base.css: Paleta de colores institucional)
│
└── backend/            (Servidor Node.js)
    ├── server.js       (Punto de entrada API: Puerto 3000)
    ├── database.sqlite (Archivo de Base de Datos - Portátil)
    ├── controllers/    (Lógica: Crear, Leer, Actualizar Incidencias)
    └── routes/         (Endpoints: /api/incidents)
```

## Funcionalidades Implementadas

1.  **Autenticación**: Login con validación de credenciales (Simulado/Base).
2.  **Tablero (Dashboard)**: Visualización de indicadores de estado.
3.  **Gestión de Incidencias**:
    *   Listado completo con filtros visuales de estado.
    *   Formulario de registro con validaciones.
    *   **Seguimiento Completo:** Detalle de incidencia, historial de observaciones y cambio de estatus.
    *   API RESTful (`GET`, `POST`, `PUT`) funcional y respondiendo.

## Pasos para Ejecución (Entregable)

Para levantar el sistema completo en cualquier máquina Windows con Node.js instalado:

**1. Iniciar el Servidor (Backend)**
```bash
cd backend
npm start
# Confirma: "Server is running on port 3000"
```

**2. Iniciar la Interfaz (Frontend)**
```bash
cd frontend
npm run dev
# Abrir navegador en enlace mostrado (ej. http://localhost:5173)
```
