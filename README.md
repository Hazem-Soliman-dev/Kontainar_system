# 🚀 KONTAINAR System

A comprehensive multi-platform ERP/CRM and E-commerce ecosystem built for wholesale and retail distribution management.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [System Architecture](#-system-architecture)
- [Project Components](#-project-components)
- [Technology Stack](#-technology-stack)
- [Getting Started](#-getting-started)
- [Project Flow](#-project-flow)
- [API Documentation](#-api-documentation)
- [Deployment](#-deployment)
- [Contributing](#-contributing)

---

## 🎯 Overview

**KONTAINAR** is an integrated business management system designed for wholesale distribution networks. It connects suppliers, traders (retailers), and end customers through a unified platform that handles:

- **Product Management** – Centralized product catalog with multi-store distribution
- **Order Processing** – End-to-end order flow from customer to supplier
- **Inventory Control** – Real-time stock tracking across all stores
- **User Management** – Role-based access for suppliers, traders, and administrators
- **Analytics & Reporting** – Business intelligence dashboards for all stakeholders

---

## 🏗 System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            KONTAINAR ECOSYSTEM                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐         │
│  │  KONTAINAR-HUB  │    │ KONTAINAR-SYSTEM│    │  HADOOLA-STORE  │         │
│  │   (Dashboard)   │    │    (ERP/CRM)    │    │  (E-commerce)   │         │
│  │   Next.js 16    │    │   React + Vite  │    │   Next.js 15    │         │
│  │                 │    │                 │    │                 │         │
│  │ • Trader Portal │    │ • Admin Panel   │    │ • Customer Shop │         │
│  │ • Supplier Hub  │    │ • Product Mgmt  │    │ • Product Browse│         │
│  │ • SSO Auth      │    │ • Order Mgmt    │    │ • Cart/Checkout │         │
│  │ • Analytics     │    │ • Inventory     │    │ • User Accounts │         │
│  └────────┬────────┘    └────────┬────────┘    └────────┬────────┘         │
│           │                      │                      │                   │
│           └──────────────────────┼──────────────────────┘                   │
│                                  ▼                                          │
│                    ┌─────────────────────────┐                              │
│                    │  KONTAINAR-BACKEND API  │                              │
│                    │      Laravel 12         │                              │
│                    │                         │                              │
│                    │  • RESTful API          │                              │
│                    │  • Authentication       │                              │
│                    │  • Database Operations  │                              │
│                    │  • Business Logic       │                              │
│                    └────────────┬────────────┘                              │
│                                 ▼                                           │
│                    ┌─────────────────────────┐                              │
│                    │     MySQL Database      │                              │
│                    │   (Multi-tenant Data)   │                              │
│                    └─────────────────────────┘                              │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Components

### 1. Kontainar-Hub (Dashboard Portal)

**Path:** `/Kontainar-hub`  
**Framework:** Next.js 16 (App Router) + TypeScript  
**Port:** `3000`

The central dashboard for Traders and Suppliers with SSO authentication.

```
Kontainar-hub/
├── app/
│   ├── (auth)/           # Authentication pages (login, register)
│   ├── (dashboard)/      # Protected dashboard routes
│   │   ├── trader/       # Trader-specific pages
│   │   │   ├── overview/ # Trader dashboard overview
│   │   │   ├── store/    # Store management
│   │   │   ├── orders/   # Order management
│   │   │   └── inventory/# Inventory management
│   │   └── supplier/     # Supplier-specific pages
│   │       ├── overview/ # Supplier dashboard overview
│   │       ├── products/ # Product management
│   │       ├── orders/   # Order fulfillment
│   │       └── analytics/# Sales analytics
│   ├── (public)/         # Public pages
│   └── api/              # API routes (proxy to backend)
├── components/           # React components
├── lib/                  # Utilities, stores, i18n
└── prisma/               # Database schema (Prisma ORM)
```

**Key Features:**
- 🔐 JWT-based SSO authentication
- 🌐 Bilingual support (Arabic/English)
- 📊 Real-time analytics dashboards
- 🛒 Store and inventory management
- 📦 Order tracking and fulfillment

---

### 2. Kontainar-System (ERP/CRM Admin)

**Path:** `/Kontainar-system`  
**Framework:** React 19 + Vite + Material-UI  
**Port:** `3001`

The main ERP/CRM administration panel for system-wide management.

```
Kontainar-system/
├── src/
│   ├── api/              # API service layer
│   ├── components/       # Reusable UI components
│   ├── context/          # React context providers
│   ├── layouts/          # Page layouts
│   ├── routes/           # Route definitions
│   ├── services/         # Business logic services
│   ├── views/            # Page components
│   │   ├── apps/         # Application modules
│   │   │   ├── eCommerce/# E-commerce management
│   │   │   ├── catalog/  # Product catalog
│   │   │   └── crm/      # Customer management
│   │   └── dashboards/   # Dashboard views
│   └── utils/            # Utility functions
└── public/               # Static assets
```

**Key Features:**
- 📦 Product and catalog management
- 🏪 Store type configuration
- 👥 User and role management
- 📊 Advanced analytics
- 🏷️ Brand and department management
- 📋 Order processing workflow

---

### 3. Kontainar-System Backend (API)

**Path:** `/Kontainar-system_Backend`  
**Framework:** Laravel 12 + PHP 8.2  
**Port:** `8000`

The central RESTful API powering all frontend applications.

```
Kontainar-system_Backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   └── Api/
│   │   │       ├── System/     # System admin endpoints
│   │   │       ├── MainStore/  # Main store endpoints
│   │   │       └── SubStore/   # Sub-store endpoints
│   │   ├── Requests/           # Form validation
│   │   └── Resources/          # API transformers
│   └── Models/                 # Eloquent models
├── database/
│   └── migrations/             # Database schema
├── routes/
│   └── api.php                 # API route definitions
└── config/                     # App configuration
```

**Key API Endpoints:**

| Endpoint | Description |
|----------|-------------|
| `/api/auth/*` | Authentication (login, register, logout) |
| `/api/v1/system/products` | Product CRUD operations |
| `/api/v1/system/departments` | Department management |
| `/api/v1/system/brands` | Brand management |
| `/api/v1/system/store-types` | Store type configuration |
| `/api/v1/system/sub-stores` | Sub-store management |
| `/api/v1/system/orders` | Order processing |

---

### 4. Hadoola-Store (E-commerce Frontend)

**Path:** `/hadoola-store`  
**Framework:** Next.js 15 (Full-Stack)  
**Port:** `3002`

Customer-facing e-commerce storefront with integrated backend.

```
hadoola-store/
├── app/
│   ├── api/              # Next.js API routes
│   ├── (shop)/           # Shopping pages
│   │   ├── products/     # Product listings
│   │   ├── cart/         # Shopping cart
│   │   └── checkout/     # Checkout flow
│   └── (account)/        # User account pages
├── components/           # React components
├── data/                 # SQLite database & seed data
├── lib/                  # Auth, database, utilities
└── services/             # Frontend API services
```

**Key Features:**
- 🛍️ Multi-category product browsing
- 🛒 Shopping cart and wishlist
- 💳 Checkout and payment flow
- 👤 User accounts and order history
- 📱 Responsive mobile-first design

---

## 🛠 Technology Stack

### Frontend
| Technology | Version | Usage |
|------------|---------|-------|
| Next.js | 15-16 | Hub & Store frameworks |
| React | 19 | UI library |
| TypeScript | 5 | Type safety |
| Tailwind CSS | 4 | Styling (Hub) |
| Material-UI | 7 | UI components (System) |
| Zustand | 5 | State management |
| SWR | 2 | Data fetching |
| Framer Motion | 12 | Animations |

### Backend
| Technology | Version | Usage |
|------------|---------|-------|
| Laravel | 12 | PHP framework |
| PHP | 8.2+ | Server language |
| MySQL | 8.0+ | Primary database |
| SQLite | 3 | Hadoola-store local DB |
| Laravel Sanctum | - | API authentication |
| Prisma | 6 | Hub ORM |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18.x
- **PHP** >= 8.2
- **Composer** >= 2.x
- **MySQL** >= 8.0
- **Git**

### Installation

#### 1. Clone the Repository
```bash
git clone https://github.com/your-username/Kontainar_system.git
cd Kontainar_system
```

#### 2. Backend Setup (Laravel)
```bash
cd Kontainar-system_Backend

# Install dependencies
composer install

# Environment setup
cp .env.example .env
php artisan key:generate

# Configure database in .env
# DB_CONNECTION=mysql
# DB_DATABASE=KONTAINAR
# DB_USERNAME=your_user
# DB_PASSWORD=your_password

# Run migrations
php artisan migrate

# Start server
php artisan serve
# Runs on http://localhost:8000
```

#### 3. ERP/CRM System Setup (Vite)
```bash
cd ../Kontainar-system

# Install dependencies
npm install

# Start development server
npm run dev
# Runs on http://localhost:3001
```

#### 4. Hub Dashboard Setup (Next.js)
```bash
cd ../Kontainar-hub

# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Start development server
npm run dev
# Runs on http://localhost:3000
```

#### 5. Hadoola Store Setup (Next.js)
```bash
cd ../hadoola-store

# Install dependencies
npm install

# Setup environment
cp .env.example .env.local

# Seed the database
node lib/seed.js

# Start development server
npm run dev
# Runs on http://localhost:3002
```

---

## 🔄 Project Flow

### User Journey Flow

```
┌──────────────────────────────────────────────────────────────────┐
│                        USER FLOWS                                │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  CUSTOMER FLOW                                                   │
│  ─────────────                                                   │
│  1. Browse products on Hadoola-Store                            │
│  2. Add items to cart                                           │
│  3. Checkout and create order                                   │
│  4. Order synced to Backend → Sub-Store receives order          │
│                                                                  │
│  TRADER FLOW (Retailer)                                         │
│  ───────────────────────                                        │
│  1. Login via Kontainar-Hub (SSO)                               │
│  2. View dashboard analytics                                    │
│  3. Manage store settings                                       │
│  4. View/process incoming orders                                │
│  5. Manage inventory                                            │
│  6. Order stock from suppliers                                  │
│                                                                  │
│  SUPPLIER FLOW                                                  │
│  ─────────────                                                  │
│  1. Login via Kontainar-Hub (SSO)                               │
│  2. View dashboard analytics                                    │
│  3. Manage product catalog                                      │
│  4. Fulfill trader orders                                       │
│  5. View sales analytics                                        │
│                                                                  │
│  ADMIN FLOW                                                     │
│  ──────────                                                     │
│  1. Login via Kontainar-System                                  │
│  2. Manage all products, brands, departments                    │
│  3. Configure store types                                       │
│  4. Manage users and permissions                                │
│  5. View system-wide analytics                                  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### Data Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Customer   │────▶│ Hadoola     │────▶│   Backend   │
│  (Browser)  │     │ Store       │     │   API       │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
                    ┌─────────────┐            │
                    │    Hub      │◀───────────┤
                    │ (Trader/    │            │
                    │  Supplier)  │            │
                    └─────────────┘            │
                                               │
                    ┌─────────────┐            │
                    │   System    │◀───────────┘
                    │   (Admin)   │
                    └─────────────┘
```

### Order Processing Flow

```
1. CUSTOMER places order on Hadoola-Store
                    ↓
2. Order sent to BACKEND API
                    ↓
3. BACKEND records order in database
                    ↓
4. TRADER sees order in Hub dashboard
                    ↓
5. TRADER approves/processes order
                    ↓
6. If stock needed → Order placed with SUPPLIER
                    ↓
7. SUPPLIER fulfills order via Hub
                    ↓
8. Stock updated across system
                    ↓
9. CUSTOMER notified of shipment
```

---

## 📚 API Documentation

### Authentication

All protected endpoints require Bearer token authentication:

```http
Authorization: Bearer {your_jwt_token}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password"
}
```

#### Response
```json
{
  "success": true,
  "data": {
    "user": { "id": 1, "name": "User", "email": "user@example.com" },
    "token": "1|abc123..."
  }
}
```

### Products API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/system/products` | List all products |
| GET | `/api/v1/system/products/{id}` | Get single product |
| POST | `/api/v1/system/products` | Create product |
| PUT | `/api/v1/system/products/{id}` | Update product |
| DELETE | `/api/v1/system/products/{id}` | Delete product |

### Orders API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/system/orders` | List all orders |
| GET | `/api/v1/system/orders/{id}` | Get order details |
| POST | `/api/v1/system/orders` | Create order |
| PUT | `/api/v1/system/orders/{id}/status` | Update order status |

---

## 🚢 Deployment

### Production Build

#### Backend (Laravel)
```bash
cd Kontainar-system_Backend
composer install --optimize-autoloader --no-dev
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

#### Frontend Applications
```bash
# Kontainar-hub
cd Kontainar-hub
npm run build

# Kontainar-system
cd Kontainar-system
npm run build

# hadoola-store
cd hadoola-store
npm run build
```

### Recommended Hosting

| Component | Recommended Platform |
|-----------|---------------------|
| Backend API | VPS (DigitalOcean, AWS EC2) |
| Kontainar-Hub | Vercel |
| Kontainar-System | Netlify / Vercel |
| Hadoola-Store | Vercel |
| Database | Managed MySQL (PlanetScale, AWS RDS) |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is proprietary software. All rights reserved.

---

## 📞 Contact

For questions or support, please open an issue in this repository.

---

**Built with ❤️ by the KONTAINAR Team**
