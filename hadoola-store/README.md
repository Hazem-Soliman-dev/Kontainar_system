# Hadoola Store (Full-Stack Next.js)

**Hadoola Store** - A universal multi-category Next.js e-commerce store with an integrated full-stack backend.

## Features

- **Full-Stack Next.js**: Integrated Next.js API routes replacing the legacy Laravel backend.
- **Local Database**: SQLite database powered by `better-sqlite3` for fast, local data management.
- **Authentication**: JWT-based authentication system (register, login, profile, and password management).
- **Multi-Category Support**: Fashion, Electronics, Furniture, Beauty, Food, Sports, Baby Products, and Jewelry.
- **Modern Design**: Responsive, fast, and SEO-optimized using latest Next.js 15 features.

## Getting Started

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Create a `.env.local` file in the root directory:
   ```env
   JWT_SECRET=your-secure-secret-key-here
   DATABASE_PATH=./data/hadoola.sqlite
   ```

3. **Seed the database**:
   Import initial product and category data into the SQLite database:
   ```bash
   node lib/seed.js
   ```

4. **Run development server**:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) to view the store.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
hadoola-store/
├── app/               # Next.js app directory (Pages & API Routes)
├── components/        # React components
├── data/             # Initial product data and SQLite database files
├── lib/              # Core logic: database, auth, api utilities
├── public/           # Static assets (images, fonts, scss)
├── context/          # React context providers
└── services/         # Frontend API service layer (Axios)
```

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: SQLite (`better-sqlite3`)
- **Authentication**: JWT (`jose`), Password hashing (`bcryptjs`)
- **Styling**: Sass, Bootstrap 5
- **Interactive UI**: Swiper, PhotoSwipe

---

Built with Ecomus theme, converted to Full-Stack Next.js by Antigravity.
