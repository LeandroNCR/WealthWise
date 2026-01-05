
<div align="center">

![WealthWise](https://img.shields.io/badge/WealthWise-Finance%20Tracker-8A2BE2?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiPjxwYXRoIGQ9Ik0xMiAxdjIyIi8+PHBhdGggZD0iTTE3IDV2MTZIMSI+PC9wYXRoPjwvc3ZnPg==)

[![.NET 8](https://img.shields.io/badge/.NET-8.0-512BD4?style=flat-square&logo=dotnet)](https://dotnet.microsoft.com/)
[![Angular 17](https://img.shields.io/badge/Angular-17-DD0031?style=flat-square&logo=angular)](https://angular.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

**A full-stack personal finance management application for tracking expenses, budgets, and financial goals.**

[🇪🇸 Versión en Español](README.es.md)

[Features](#-features) • [Demo](#-demo) • [Installation](#-installation) • [Tech Stack](#-tech-stack) • [Deployment](#-deployment)

</div>

---

## ✨ Features

### 📊 Dashboard
- Real-time financial overview with interactive charts
- Net worth tracking across all accounts
- Income vs. expense analysis with trends

### 💳 Account Management
- Support for multiple account types (Checking, Savings, Credit, Cash, Investment)
- Balance tracking and transaction history
- Transfer between accounts

### 📝 Transaction Tracking
- Income, expense, and transfer logging
- Category-based organization
- Date filtering and search functionality
- Bulk operations support

### 📈 Budgets
- Monthly budget creation by category
- Progress tracking with visual indicators
- Alerts for overspending

### 🎯 Financial Goals
- Set savings targets with deadlines
- Track progress with percentage completion
- Goal categorization and prioritization

### 📑 Reports
- Cash flow analysis (Sankey diagrams)
- Income/expense breakdown charts
- PDF export functionality

### 🌍 Internationalization
- Multi-language support (English, Spanish)
- Locale-aware date and number formatting

### 🌙 Theming
- Dark/Light mode toggle
- Persistent theme preferences

---

## 🎮 Demo

### Demo Credentials

| User | Email | Password |
|------|-------|----------|
| **Demo User** | `demo@financetracker.com` | `Demo123!` |
| **Guest** | `guest@financetracker.com` | `Guest123!` |

> **Note:** The demo user comes with 6 months of realistic financial data including transactions, budgets, and goals.

---

## 🛠 Tech Stack

### Backend
- **.NET 8** Web API with Clean Architecture
- **Entity Framework Core** with PostgreSQL (Npgsql)
- **JWT Authentication** for secure access
- **Swagger/OpenAPI** documentation

### Frontend
- **Angular 17** with Standalone Components
- **TailwindCSS** for styling
- **ngx-charts** for data visualization
- **Responsive design** for all devices

### Database
- **PostgreSQL 16** for data persistence
- Optimized schema with proper indexing

### DevOps
- **Docker** & **Docker Compose** for containerization
- Production-ready deployment configurations

---

## 📦 Installation

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop) (recommended)
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/) and npm
- [Angular CLI](https://angular.io/cli): `npm install -g @angular/cli`

### Quick Start with Docker

```bash
# Clone the repository
git clone https://github.com/yourusername/WealthWise.git
cd WealthWise

# Start all services (PostgreSQL + API)
docker-compose up --build

# In a new terminal, start the frontend
cd frontend
npm install
npm start
```

**Access the application:**
- 🌐 **Web App:** http://localhost:4200
- 📚 **API Docs:** http://localhost:5000/swagger
- 🐘 **Database:** localhost:5432

### Manual Setup

<details>
<summary><strong>1. Database Setup</strong></summary>

```bash
# Start PostgreSQL with Docker
cd sql
docker-compose up -d

# Verify tables
docker-compose exec postgres psql -U financetracker -d financetracker -c "\dt"
```
</details>

<details>
<summary><strong>2. Backend Setup</strong></summary>

```bash
cd backend/FinanceTracker

# Restore dependencies
dotnet restore

# Run the API
cd FinanceTracker.Api
dotnet run

# API available at http://localhost:5000
```
</details>

<details>
<summary><strong>3. Frontend Setup</strong></summary>

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm start

# App available at http://localhost:4200
```
</details>

---

## 📁 Project Structure

```
WealthWise/
├── backend/                        # .NET 8 Web API
│   ├── FinanceTracker/
│   │   ├── FinanceTracker.Api/           # API Controllers & Config
│   │   ├── FinanceTracker.Application/   # Business Logic & DTOs
│   │   ├── FinanceTracker.Domain/        # Entities & Enums
│   │   ├── FinanceTracker.Infrastructure/# EF Core DbContext
│   │   └── FinanceTracker.Tests/         # Unit Tests
│   ├── Dockerfile
│   └── .env.example
├── frontend/                       # Angular 17 SPA
│   └── src/
│       ├── app/
│       │   ├── core/               # Services, Guards, Interceptors
│       │   ├── shared/             # Reusable Components
│       │   ├── features/           # Feature Modules
│       │   └── models/             # TypeScript Interfaces
│       └── environments/           # Environment Configs
├── sql/                            # Database Scripts
│   ├── 001_initial_schema.sql      # Database Schema
│   ├── 002_seed_categories.sql     # Default Categories
│   └── 003_demo_data.sql           # Demo User Data
├── docker-compose.yml              # Development Stack
└── README.md
```

---

## 🚀 Deployment

### Frontend (Vercel/Netlify)

```bash
cd frontend
npm run build
# Deploy dist/frontend to your hosting platform
```

**Environment Variables:**
- `API_URL`: Your deployed backend URL

### Backend (Render/Fly.io)

The backend includes a `Dockerfile` ready for deployment.

**Required Environment Variables:**
```env
DATABASE_URL=<your-postgresql-connection-string>
ALLOWED_ORIGINS=<your-frontend-url>
ASPNETCORE_ENVIRONMENT=Production
JWT_SECRET=<secure-random-string>
```

### Database (Neon/Supabase/Render)

1. Create a PostgreSQL database
2. Run the SQL scripts in order: `001_`, `002_`, `003_`
3. Update backend connection string

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

Developed as a portfolio project demonstrating full-stack development skills with modern technologies.

---

<div align="center">

**⭐ Star this repository if you find it helpful!**

</div>
