# Deployment Documentation

This document provides instructions for deploying **managemybills** to production environments, including Docker configuration and platform-specific guides.

## 🐳 Docker Deployment

The project is fully containerized using Docker. You can deploy the entire stack using the provided Dockerfiles.

### Backend
The backend uses a specialized Puppeteer image to ensure all Chrome dependencies are present for PDF generation.
- **Image**: `ghcr.io/puppeteer/puppeteer:23.0.0`
- **Port**: 3000

### Frontend
The frontend uses a multi-stage build:
1.  **Build Stage**: Node.js 20 environment to compile the Vite application.
2.  **Production Stage**: Nginx stable-alpine to serve the static assets.
- **Port**: 80 (standard HTTP)

### Quick Start with Docker
```bash
# Build and run the backend
cd backend
docker build -t managemybills-backend .
docker run -p 3000:3000 --env-file .env managemybills-backend

# Build and run the frontend
cd ../frontend
docker build -t managemybills-frontend .
docker run -p 8080:80 managemybills-frontend
```

## 🛠️ Environment Variables

Each service requires specific environment variables to function. Use the following as a guide for your production secrets.

### Backend (.env)
- `NODE_ENV`: `production` or `development`
- `PORT`: Default is `3000`
- `SUPABASE_URL`: Your Supabase project URL.
- `SUPABASE_ANON_KEY`: Your Supabase anonymous key.
- `SUPABASE_JWT_SECRET`: Secret used for signing JWTs.
- `DATABASE_URL`: Full PostgreSQL connection string (Supabase Transaction Pooler recommended).
- `FRONTEND_URL`: The URL where your frontend is hosted (for CORS).

### Frontend (.env)
- `VITE_SUPABASE_URL`: Your Supabase project URL.
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key.
- `VITE_API_URL`: The URL of your deployed backend service.

## ☁️ Platform Guides

### Vercel (Frontend)
The frontend is optimized for Vercel. 
1. Connect your repository.
2. Set the root directory to `frontend/`.
3. Add the environment variables (`VITE_*`).
4. Vercel will automatically use the `vercel.json` configuration for routing.

### DigitalOcean / VPS (Backend)
1. Provision a Linux server with Docker installed.
2. Clone the repository.
3. Use a reverse proxy (like Nginx) to handle SSL (HTTPS) and forward traffic to port 3000.
4. Ensure the server has enough RAM (at least 1GB) to handle Puppeteer's Chrome instances.

### Supabase (Database & Auth)
1. Create a new project in Supabase.
2. Enable Email Auth.
3. Use the SQL Editor or maintenance scripts to initialize the schema.
4. Configure RLS policies to match your security requirements.

## 📈 Monitoring & Logging

- **Sentry**: Integrated in both Frontend and Backend for error tracking. Ensure `SENTRY_DSN` is set in your environment variables.
- **Vercel Analytics**: Enabled on the frontend for performance and usage monitoring.

---

For architectural details, see [ARCHITECTURE.md](../ARCHITECTURE.md).
