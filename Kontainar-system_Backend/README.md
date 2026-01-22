# KONTAINAR Backend API

Laravel 12 Backend API for KONTAINAR ERP/CRM System

## 📋 Requirements

- PHP >= 8.2
- Composer
- MySQL >= 8.0 or MariaDB >= 10.3
- Laravel 12

## 🚀 Quick Start

1. **Install Dependencies**
   ```bash
   composer install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. **Configure MySQL Database**
   Edit `.env` file:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=KONTAINAR
   DB_USERNAME=kontainar
   DB_PASSWORD=your_password
   ```

4. **Run Migrations**
   ```bash
   php artisan migrate
   ```

5. **Start Server**
   ```bash
   php artisan serve
   ```

## 📁 Project Structure

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   └── Api/
│   │   │       ├── System/          # System Platform Controllers
│   │   │       ├── MainStore/       # Main Store Platform Controllers
│   │   │       ├── SubStore/        # Sub-Store Platform Controllers
│   │   │       └── AuthController.php
│   │   ├── Requests/                # Form Validation Requests
│   │   └── Resources/                # API Resources
│   └── Models/                      # Eloquent Models
├── database/
│   └── migrations/                  # Database Migrations
├── routes/
│   └── api.php                      # API Routes
└── config/
    └── sanctum.php                  # Sanctum Configuration
```

## 🔐 Authentication

This API uses Laravel Sanctum for authentication.

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
    "email": "user@example.com",
    "password": "password"
}
```

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
    "name": "User Name",
    "email": "user@example.com",
    "password": "password",
    "password_confirmation": "password"
}
```

### Authenticated Requests
Include the token in the Authorization header:
```http
Authorization: Bearer {token}
```

## 📚 API Endpoints

### System Platform

#### Products
- `GET /api/v1/system/products` - List all products
- `GET /api/v1/system/products/{id}` - Get product details
- `POST /api/v1/system/products` - Create product
- `PUT /api/v1/system/products/{id}` - Update product
- `DELETE /api/v1/system/products/{id}` - Delete product
- `GET /api/v1/system/products/search?q={query}` - Search products

#### Departments
- `GET /api/v1/system/departments` - List all departments
- `GET /api/v1/system/departments/{id}` - Get department details
- `POST /api/v1/system/departments` - Create department
- `PUT /api/v1/system/departments/{id}` - Update department
- `DELETE /api/v1/system/departments/{id}` - Delete department
- `GET /api/v1/system/departments/main` - Get main departments
- `GET /api/v1/system/departments/sub` - Get sub departments
- `GET /api/v1/system/departments/by-store-type/{storeTypeId}` - Get departments by store type

#### Brands
- `GET /api/v1/system/brands` - List all brands
- `GET /api/v1/system/brands/{id}` - Get brand details
- `POST /api/v1/system/brands` - Create brand
- `PUT /api/v1/system/brands/{id}` - Update brand
- `DELETE /api/v1/system/brands/{id}` - Delete brand
- `GET /api/v1/system/brands/active` - Get active brands

#### Store Types
- `GET /api/v1/system/store-types` - List all store types
- `GET /api/v1/system/store-types/{id}` - Get store type details
- `POST /api/v1/system/store-types` - Create store type
- `PUT /api/v1/system/store-types/{id}` - Update store type
- `DELETE /api/v1/system/store-types/{id}` - Delete store type
- `GET /api/v1/system/store-types/active` - Get active store types

## 🗄️ Database Schema

### Main Tables
- `products` - Products table
- `departments` - Departments/Categories table
- `brands` - Brands table
- `store_types` - Store types table
- `sub_stores` - Sub-stores table
- `orders` - Orders table
- `published_products` - Published products table
- `users` - Users table
- `personal_access_tokens` - Sanctum tokens table

## 🔧 Configuration

### CORS
CORS is configured automatically in Laravel 12. Make sure to add your frontend URL to `SANCTUM_STATEFUL_DOMAINS` in `.env`.

### Sanctum
Sanctum configuration is in `config/sanctum.php`. Make sure to add your frontend URL to `stateful` domains.

### MySQL
The project is configured to use MySQL. Make sure MySQL is installed and running.

## 📝 Next Steps

1. ✅ Implement ProductController Logic - **DONE**
2. ⏳ Implement other Controllers Logic
3. ⏳ Create API Resources for all models
4. ⏳ Add validation rules for all requests
5. ⏳ Implement file upload handling
6. ⏳ Add pagination, filtering, and sorting
7. ⏳ Add caching
8. ⏳ Add rate limiting
9. ⏳ Write tests

## 📚 Documentation

For detailed API documentation, see `API_ENDPOINTS_REQUIRED.md` in the main project directory.

For setup instructions in Arabic, see `BACKEND_SETUP_INSTRUCTIONS.md`.

## 🐛 Troubleshooting

### CORS Issues
Make sure your frontend URL is added to `SANCTUM_STATEFUL_DOMAINS` in `.env`.

### Database Issues
Make sure your MySQL credentials in `.env` are correct and the database exists.

### Migration Issues
If migrations fail, make sure all foreign key constraints are correct and tables are created in the right order.

## 📄 License

This project is proprietary software.
