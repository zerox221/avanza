# Avanza Deployment Guide: Vercel (Frontend) + Render (Backend)

This guide walks you through deploying **Avanza** with the **frontend on Vercel** and the **backend API on Render**.

---

## Architecture Overview

```
[ User Browser ]
       │
       ▼ (HTTPS)
[ Vercel (Frontend SPA) ]
  https://avanza-frontend.vercel.app
       │
       ▼ (REST API / JWT Auth / HTTPS)
[ Render (Node.js Backend) ]
  https://avanza-backend.onrender.com
       │
       ├─► MongoDB Atlas (Metadata & Tracking Documents)
       └─► Cloudinary (Daily Camera Photo Storage)
```

---

## Step 1: Push Project to GitHub

If you haven't pushed this project to your GitHub account yet, run these commands in the root directory:

```bash
git add .
git commit -m "feat: complete Avanza visual tracking app with Vercel and Render deployment configs"
git remote add origin https://github.com/YOUR_USERNAME/avanza.git
git branch -M main
git push -u origin main
```

---

## Step 2: Deploy Backend to Render

1. Log in to your [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository.
4. Configure the service settings:
   - **Name**: `avanza-backend` (or your preferred name)
   - **Region**: Choose the closest region to you (e.g., Oregon, Frankfurt)
   - **Branch**: `main` (or `master`)
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node src/server.js`
   - **Instance Type**: `Free`
5. Scroll down to **Environment Variables** and add the following:

| Key | Example Value / Description |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `PORT` | `10000` (Render assigns automatically, but 10000 is standard) |
| `JWT_SECRET` | A secure random string (e.g. `avanza_live_jwt_prod_key_2026`) |
| `JWT_EXPIRES_IN` | `30d` |
| `MONGODB_URI` | Your MongoDB Atlas connection string (e.g. `mongodb+srv://user:pass@cluster.mongodb.net/avanza?retryWrites=true&w=majority`) |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary Cloud Name |
| `CLOUDINARY_API_KEY` | Your Cloudinary API Key |
| `CLOUDINARY_API_SECRET` | Your Cloudinary API Secret |
| `CLIENT_URL` | Temporary placeholder (e.g. `http://localhost:5173`), you will update this after Vercel deploys |

6. Click **Deploy Web Service**.
7. Once deployed, Render will provide your public backend URL, for example:
   `https://avanza-backend.onrender.com`

---

## Step 3: Deploy Frontend to Vercel

1. Log in to your [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **Add New...** → **Project**.
3. Import your GitHub repository (`avanza`).
4. Configure the build and project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: Click *Edit* and select **`frontend`**
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Expand **Environment Variables** and add:

| Key | Value |
| :--- | :--- |
| `VITE_API_URL` | `https://avanza-backend.onrender.com/api` *(Your Render backend URL + `/api`)* |
| `VITE_SERVER_URL` | `https://avanza-backend.onrender.com` *(Your Render backend URL)* |

6. Click **Deploy**.
7. Vercel will build and deploy your application. You will receive your public URL (e.g. `https://avanza-frontend.vercel.app`).
   *(The included [frontend/vercel.json](file:///c:/Users/pc/Documents/avanza/frontend/vercel.json) handles SPA client-side routing rewrites automatically, ensuring routes like `/tracker/:id` and `/progress` never 404).*

---

## Step 4: Final Link (CORS & Cookies)

1. Return to your [Render Dashboard](https://dashboard.render.com/) → **avanza-backend** → **Environment**.
2. Update the `CLIENT_URL` variable with your newly generated Vercel domain:
   ```
   CLIENT_URL=https://avanza-frontend.vercel.app
   ```
3. Save changes. Render will automatically redeploy the backend with the new allowed origin.

---

## Verification Checklist

- [x] Open Vercel URL in browser (loads `Home` screen cleanly).
- [x] Sign up / Log in (JWT token stored and authenticated against Render API).
- [x] Create a Tracker (records to MongoDB via Render).
- [x] Live Camera Capture (saves frame to Cloudinary, stores metadata in MongoDB).
- [x] Before & After Comparison & Instagram Share Cards working seamlessly.
