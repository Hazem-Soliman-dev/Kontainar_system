# Database Migration Guide: SQLite to Production (MySQL/PostgreSQL)

This guide outlines the steps to migrate the **Hadoola Store** backend from the development SQLite database to a production-ready database like MySQL, MariaDB, or PostgreSQL.

## 1. Prerequisites
- A running instance of MySQL/PostgreSQL.
- Access to the backend `.env` file.
- PHP `pdo_mysql` or `pdo_pgsql` extension enabled.

## 2. Setting up the Production Database

### For MySQL / MariaDB:
1. Create a new database:
   ```sql
   CREATE DATABASE hadoola_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Create a user and grant permissions:
   ```sql
   CREATE USER 'hadoola_user'@'localhost' IDENTIFIED BY 'your_strong_password';
   GRANT ALL PRIVILEGES ON hadoola_store.* TO 'hadoola_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

## 3. Configure the Backend

Update your `backend/.env` file with the new connection details. Use the `backend/.env.production.example` as a template.

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=hadoola_store
DB_USERNAME=hadoola_user
DB_PASSWORD=your_strong_password
```

## 4. Run Migrations

On the server or your deployment environment, run the Laravel migrations:

```bash
cd backend
php artisan migrate --force
```

> [!CAUTION]
> The `--force` flag is required if `APP_ENV` is set to `production`.

## 5. Seed Initial Data (Optional)

If you need to populate the database with categories or initial setup:

```bash
php artisan db:seed --force
```

## 6. Verifying the Migration

1. Check the database tables using a GUI tool (like TablePlus or phpMyAdmin).
2. Test the API health endpoint:
   ```bash
   curl https://your-api-url.com/api/health
   ```
3. Verify that the `checks.database` field returns `ok`.

## 7. Troubleshooting

- **Connection Refused**: Check if your DB_HOST and DB_PORT are correct and if the database server is running.
- **Access Denied**: Verify the DB_USERNAME and DB_PASSWORD match the user created in Step 2.
- **Missing Extensions**: Ensure `php -m | grep pdo` shows the correct driver.
