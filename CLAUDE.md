# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a full-stack habit tracking application (习惯打卡程序) built with:

**Backend**: Node.js + Express + TypeScript, MySQL/SQLite database, JWT authentication
**Frontend**: React 18 + TypeScript, Vite build tool, Tailwind CSS, Zustand state management

## Project Structure

```
habit-tracker/
├── backend/              # Express.js API server
│   ├── src/
│   │   ├── controllers/  # Route handlers (auth, habits, checkIns, stats)
│   │   ├── models/       # Database models and queries  
│   │   ├── routes/       # API route definitions
│   │   ├── middleware/   # Authentication and other middleware
│   │   ├── config/       # Database configuration
│   │   ├── types/        # TypeScript type definitions
│   │   └── utils/        # Helper functions
├── frontend/             # React SPA
│   ├── src/
│   │   ├── components/   # Reusable React components
│   │   ├── pages/        # Page components (Login, Dashboard, Calendar, etc.)
│   │   ├── store/        # Zustand state management stores
│   │   ├── hooks/        # Custom React hooks
│   │   ├── types/        # TypeScript interfaces
│   │   └── utils/        # Helper functions
└── database/             # Database schema and setup
    └── schema.sql        # MySQL table definitions
```

## Common Development Commands

### Backend (from `habit-tracker/backend/`)
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm run lint` - Run ESLint code checking
- `npm run typecheck` - Run TypeScript type checking
- `npm start` - Start production server

### Frontend (from `habit-tracker/frontend/`)
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production (runs tsc + vite build)
- `npm run lint` - Run ESLint with React-specific rules
- `npm run typecheck` - Run TypeScript type checking
- `npm run preview` - Preview production build

### Database Setup
```bash
# Setup MySQL database
mysql -u root -p < database/schema.sql

# Configure environment
cd backend && cp .env.example .env
# Edit .env with database credentials and JWT secret
```

## Architecture Notes

**Database**: Uses MySQL by default but also has SQLite support (import from `config/database-sqlite`). The schema includes users, habits, and check_ins tables with proper foreign key relationships.

**Authentication**: JWT-based authentication with bcryptjs password hashing. Protected routes use authentication middleware.

**State Management**: Frontend uses Zustand for state management with separate stores for auth, habits, and other application state.

**API Structure**: RESTful API with separate route files for auth, habits, checkIns, and stats endpoints.

**Frontend Routing**: React Router with route protection - authenticated users access dashboard/calendar/habits/stats pages, unauthenticated users see login/register.

## Database Schema Key Tables
- `users`: User accounts with username, email, password_hash
- `habits`: User habits with name, description, color, active status  
- `check_ins`: Daily habit check-in records with date and notes

## Environment Variables (Backend)
Required in `.env` file:
- `PORT`: Server port (default 3001)
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`: Database connection
- `JWT_SECRET`: Secret key for JWT token signing
- `NODE_ENV`: Environment (development/production)