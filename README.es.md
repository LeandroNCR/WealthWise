
<div align="center">

![WealthWise](https://img.shields.io/badge/WealthWise-Finance%20Tracker-8A2BE2?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiPjxwYXRoIGQ9Ik0xMiAxdjIyIi8+PHBhdGggZD0iTTE3IDV2MTZIMSI+PC9wYXRoPjwvc3ZnPg==)

[![.NET 8](https://img.shields.io/badge/.NET-8.0-512BD4?style=flat-square&logo=dotnet)](https://dotnet.microsoft.com/)
[![Angular 17](https://img.shields.io/badge/Angular-17-DD0031?style=flat-square&logo=angular)](https://angular.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

**Una aplicación de gestión financiera personal "Full-Stack" para el seguimiento de gastos, presupuestos y metas financieras.**

[🇺🇸 English Version](README.md)

[Características](#-características) • [Demo](#-demo) • [Instalación](#-instalación) • [Tecnologías](#-tecnologías) • [Despliegue](#-despliegue)

</div>

---

## ✨ Características

### 📊 Panel de Control (Dashboard)
- Resumen financiero en tiempo real con gráficos interactivos
- Seguimiento del valor neto (net worth) en todas las cuentas
- Análisis de ingresos vs. gastos con tendencias

### 💳 Gestión de Cuentas
- Soporte para múltiples tipos de cuentas (Corriente, Ahorros, Crédito, Efectivo, Inversión)
- Seguimiento de saldos e historial de transacciones
- Transferencias entre cuentas

### 📝 Seguimiento de Transacciones
- Registro de ingresos, gastos y transferencias
- Organización por categorías
- Filtrado por fecha y funcionalidad de búsqueda
- Soporte para operaciones masivas

### 📈 Presupuestos
- Creación de presupuestos mensuales por categoría
- Seguimiento del progreso con indicadores visuales
- Alertas por exceso de gastos

### 🎯 Metas Financieras
- Establecimiento de objetivos de ahorro con fechas límite
- Seguimiento del progreso con porcentaje de completado
- Categorización y priorización de metas

### 📑 Reportes
- Análisis de flujo de efectivo (Diagramas Sankey)
- Gráficos de desglose de ingresos/gastos
- Funcionalidad de exportación a PDF

### 🌍 Internacionalización
- Soporte multi-idioma (Inglés, Español)
- Formato de fechas y números adaptado a la configuración regional

### 🌙 Temas
- Cambio entre modo Oscuro/Claro
- Preferencias de tema persistentes

---

## 🎮 Demo

### Credenciales de Demo

| Usuario | Email | Contraseña |
|------|-------|----------|
| **Usuario Demo** | `demo@financetracker.com` | `Demo123!` |
| **Invitado** | `guest@financetracker.com` | `Guest123!` |

> **Nota:** El usuario demo incluye 6 meses de datos financieros realistas, incluyendo transacciones, presupuestos y metas.

---

## 🛠 Tecnologías

### Backend
- **.NET 8** Web API con Clean Architecture
- **Entity Framework Core** con PostgreSQL (Npgsql)
- **Autenticación JWT** para acceso seguro
- Documentación **Swagger/OpenAPI**

### Frontend
- **Angular 17** con Componentes Standalone
- **TailwindCSS** para estilos
- **ngx-charts** para visualización de datos
- **Diseño Responsivo** para todos los dispositivos

### Base de Datos
- **PostgreSQL 16** para persistencia de datos
- Esquema optimizado con indexación adecuada

### DevOps
- **Docker** y **Docker Compose** para contenerización
- Configuraciones de despliegue listas para producción

---

## 📦 Instalación

### Prerrequisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop) (recomendado)
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/) y npm
- [Angular CLI](https://angular.io/cli): `npm install -g @angular/cli`

### Inicio Rápido con Docker

```bash
# Clonar el repositorio
git clone https://github.com/tuusuario/WealthWise.git
cd WealthWise

# Iniciar todos los servicios (PostgreSQL + API)
docker-compose up --build

# En una nueva terminal, iniciar el frontend
cd frontend
npm install
npm start
```

**Acceder a la aplicación:**
- 🌐 **Web App:** http://localhost:4200
- 📚 **Docs API:** http://localhost:5000/swagger
- 🐘 **Base de Datos:** localhost:5432

### Configuración Manual

<details>
<summary><strong>1. Configuración de Base de Datos</strong></summary>

```bash
# Iniciar PostgreSQL con Docker
cd sql
docker-compose up -d

# Verificar tablas
docker-compose exec postgres psql -U financetracker -d financetracker -c "\dt"
```
</details>

<details>
<summary><strong>2. Configuración del Backend</strong></summary>

```bash
cd backend/FinanceTracker

# Restaurar dependencias
dotnet restore

# Ejecutar la API
cd FinanceTracker.Api
dotnet run

# La API estará disponible en http://localhost:5000
```
</details>

<details>
<summary><strong>3. Configuración del Frontend</strong></summary>

```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm start

# La App estará disponible en http://localhost:4200
```
</details>

---

## 📁 Estructura del Proyecto

```
WealthWise/
├── backend/                        # .NET 8 Web API
│   ├── FinanceTracker/
│   │   ├── FinanceTracker.Api/           # Controladores API y Configuración
│   │   ├── FinanceTracker.Application/   # Lógica de Negocio y DTOs
│   │   ├── FinanceTracker.Domain/        # Entidades y Enums
│   │   ├── FinanceTracker.Infrastructure/# EF Core DbContext
│   │   └── FinanceTracker.Tests/         # Tests Unitarios
│   ├── Dockerfile
│   └── .env.example
├── frontend/                       # Angular 17 SPA
│   └── src/
│       ├── app/
│       │   ├── core/               # Servicios, Guards, Interceptores
│       │   ├── shared/             # Componentes Reutilizables
│       │   ├── features/           # Módulos de Funcionalidades
│       │   └── models/             # Interfaces TypeScript
│       └── environments/           # Configuración de Entornos
├── sql/                            # Scripts de Base de Datos
│   ├── 001_initial_schema.sql      # Esquema de Base de Datos
│   ├── 002_seed_categories.sql     # Categorías por Defecto
│   └── 003_demo_data.sql           # Datos de Usuario Demo
├── docker-compose.yml              # Stack de Desarrollo
└── README.md
```

---

## 🚀 Despliegue

### Frontend (Vercel/Netlify)

```bash
cd frontend
npm run build
# Desplegar dist/frontend en tu plataforma de hosting
```

**Variables de Entorno:**
- `API_URL`: URL de tu backend desplegado

### Backend (Render/Fly.io)

El backend incluye un `Dockerfile` listo para despliegue.

**Variables de Entorno Requeridas:**
```env
DATABASE_URL=<tu-cadena-de-conexion-postgresql>
ALLOWED_ORIGINS=<tu-url-frontend>
ASPNETCORE_ENVIRONMENT=Production
JWT_SECRET=<cadena-aleatoria-segura>
```

### Base de Datos (Neon/Supabase/Render)

1. Crear una base de datos PostgreSQL
2. Ejecutar los scripts SQL en orden: `001_`, `002_`, `003_`
3. Actualizar la cadena de conexión del backend

---

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Por favor, siéntete libre de enviar un Pull Request.

1. Haz un Fork del repositorio
2. Crea tu rama de funcionalidad (`git checkout -b feature/FuncionalidadIncreible`)
3. Haz Commit de tus cambios (`git commit -m 'Agregar alguna FuncionalidadIncreible'`)
4. Haz Push a la rama (`git push origin feature/FuncionalidadIncreible`)
5. Abre un Pull Request

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

---

## 👤 Autor

Desarrollado como un proyecto de portafolio para demostrar habilidades de desarrollo full-stack con tecnologías modernas.

---

<div align="center">

**⭐ ¡Dale una estrella a este repositorio si te resulta útil!**

</div>
