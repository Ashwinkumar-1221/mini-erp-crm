# Cloud Deployment Guide - Vercel + Render + Neon PostgreSQL

## 1. Database Setup (Neon PostgreSQL)
1. Sign up for a free PostgreSQL database at [Neon.tech](https://neon.tech).
2. Create a new database project named `mini-erp-crm`.
3. Copy your Pooled Database Connection String (e.g. `postgres://user:pass@ep-xyz.neon.tech/neondb?sslmode=require`).

## 2. Backend Deployment (Render.com)
1. Push your repository to GitHub.
2. Log in to [Render.com](https://render.com) and create a **Web Service**.
3. Select your repository and set the root directory to `backend`.
4. Configure Build & Start settings:
   - **Build Command**: `npm install && npm run build && npx prisma db push && npm run prisma:seed`
   - **Start Command**: `npm start`
5. Add Environment Variables:
   - `DATABASE_URL`: Your Neon PostgreSQL connection string
   - `JWT_SECRET`: A long random secret string
   - `NODE_ENV`: `production`
   - `PORT`: `5000`
6. Deploy the Web Service and copy the live API URL (e.g. `https://mini-erp-backend.onrender.com`).

## 3. Frontend Deployment (Vercel)
1. Log in to [Vercel.com](https://vercel.com) and click **Add New Project**.
2. Select your repository and set the root directory to `frontend`.
3. Set Environment Variables:
   - `VITE_API_BASE_URL`: `https://mini-erp-backend.onrender.com/api`
4. Click **Deploy**. Vercel will automatically build Vite bundle assets and host your application with worldwide CDN distribution.
