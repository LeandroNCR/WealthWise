# Finance Tracker API - Backend

> .NET 8 Web API con Clean Architecture para gestión de finanzas personales

## 🏗️ Arquitectura

Este proyecto sigue **Clean Architecture** con las siguientes capas:

```
FinanceTracker/
├── FinanceTracker.Domain/       # Entidades y lógica de negocio
├── FinanceTracker.Application/  # DTOs e interfaces
├── FinanceTracker.Infrastructure/ # EF Core, servicios
└── FinanceTracker.Api/          # Controllers y configuración
```

## 🚀 Stack Tecnológico

- **.NET 8.0** - Framework
- **Entity Framework Core 8.0** - ORM
- **PostgreSQL** - Base de datos
- **JWT** - Autenticación
- **BCrypt** - Hash de contraseñas
- **Swagger/OpenAPI** - Documentación

## 📋 Requisitos

- .NET 8.0 SDK
- PostgreSQL 16+ (o usar servicio managed)
- Docker (opcional, para desarrollo local)

## ⚙️ Configuración

### 1. Variables de Entorno

Crea un archivo `.env` o configura las siguientes variables:

```bash
# Database
DATABASE_URL=Host=localhost;Port=5432;Database=financetracker;Username=user;Password=pass

# JWT
JWT_SECRET=your-super-secret-key-minimum-32-characters
JWT_ISSUER=FinanceTrackerAPI
JWT_AUDIENCE=FinanceTrackerWeb
JWT_EXPIRATION_HOURS=24

# CORS
ALLOWED_ORIGINS=http://localhost:4200
```

### 2. Base de Datos

Ejecuta los scripts SQL en orden:

```bash
psql $DATABASE_URL < ../sql/001_initial_schema.sql
psql $DATABASE_URL < ../sql/002_seed_categories.sql
psql $DATABASE_URL < ../sql/003_demo_data.sql
```

O usa EF Core Migrations (futuro).

### 3. Ejecutar Localmente

```bash
cd FinanceTracker/FinanceTracker.Api
dotnet restore
dotnet run
```

La API estará disponible en:
- **API**: http://localhost:5000
- **Swagger**: http://localhost:5000/swagger

## 🐳 Docker

### Build

```bash
docker build -t finance-tracker-api -f Dockerfile .
```

### Run

```bash
docker run -p 5000:5000 \
  -e DATABASE_URL="Host=host.docker.internal;Port=5432;..." \
  -e JWT_SECRET="your-secret" \
  finance-tracker-api
```

## 📡 API Endpoints

### Authentication

- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refrescar token
- `POST /api/auth/logout` - Logout

### Próximos endpoints

- Accounts, Transactions, Budgets, Goals, Dashboard, Reports

## 🔐 Autenticación

Todos los endpoints (excepto auth) requieren JWT Bearer token:

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usernameOrEmail":"demo_user","password":"Demo123!"}'

# Usar token
curl http://localhost:5000/api/accounts \
  -H "Authorization: Bearer <tu-token>"
```

## 🚢 Deployment

### Render

1. Conecta este repositorio en Render.com
2. Crea un **Web Service**
3. Configuración:
   - **Build Command**: Detectado automáticamente (Docker)
   - **Dockerfile Path**: `Dockerfile`
   - **Port**: 5000

4. Variables de entorno:
   ```
   DATABASE_URL=<neon-connection-string>
   JWT_SECRET=<generate-secure-key>
   ALLOWED_ORIGINS=https://your-frontend-url.com
   ASPNETCORE_ENVIRONMENT=Production
   ```

### Fly.io

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Login
flyctl auth login

# Launch
flyctl launch

# Deploy
flyctl deploy
```

## 📁 Estructura del Proyecto

```
FinanceTracker/
├── FinanceTracker.Domain/
│   ├── Entities/              # User, Account, Transaction, etc.
│   └── Enums/                 # AccountType, CategoryType, etc.
│
├── FinanceTracker.Application/
│   ├── DTOs/                  # Request/Response objects
│   │   ├── Auth/
│   │   ├── Users/
│   │   └── Common/
│   └── Interfaces/            # Service contracts
│
├── FinanceTracker.Infrastructure/
│   ├── Data/
│   │   ├── Configurations/    # EF Core mappings
│   │   └── FinanceTrackerDbContext.cs
│   └── Services/              # Service implementations
│
└── FinanceTracker.Api/
    ├── Controllers/           # API Controllers
    ├── Program.cs             # App configuration
    └── appsettings.*.json     # Configuration files
```

## 🗂️ Scripts SQL

Los scripts de base de datos están en `/sql`:

- `001_initial_schema.sql` - Tablas, triggers, vistas
- `002_seed_categories.sql` - 26 categorías predefinidas
- `003_demo_data.sql` - Usuario demo con 6 meses de datos

## 🧪 Testing

```bash
# Run tests (cuando estén implementados)
dotnet test
```

## 📊 Base de Datos

### Entidades

- **Users** - Usuarios del sistema
- **Accounts** - Cuentas financieras
- **Categories** - Categorías de ingresos/gastos
- **Transactions** - Transacciones financieras
- **Budgets** - Presupuestos mensuales
- **Goals** - Objetivos financieros

### Diagrama ER

Ver `sql/001_initial_schema.sql` para el schema completo.

## 🔧 Desarrollo

### Agregar nueva migración (EF Core)

```bash
cd FinanceTracker.Api
dotnet ef migrations add MigrationName --project ../FinanceTracker.Infrastructure
dotnet ef database update
```

### Hot Reload

```bash
dotnet watch run
```

## 📝 Notas

- Los passwords se hashean con BCrypt (work factor: 11)
- JWT expira en 24 horas por defecto
- CORS está configurado para desarrollo local
- Swagger incluye JWT authentication

## 🔗 Enlaces

- **Frontend repo**: (Por definir)
- **Deployment**: (Por definir)
- **Documentación API**: /swagger cuando corre localmente

## 👤 Autor

Proyecto de portafolio - Personal Finance Tracker

## 📄 Licencia

Privado - Solo para demostración de portafolio
