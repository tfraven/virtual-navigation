# 🚀 Deployment Guide for Campus Navigation App

## Overview

This guide helps you deploy your Campus Navigation app to Vercel with dynamic URLs.

## 🔧 Key Changes Made

### Backend CORS Configuration

- ✅ **Dynamic CORS**: Now allows ANY `.vercel.app` domain automatically
- ✅ **No hardcoded URLs**: Works with any frontend URL you deploy
- ✅ **Development friendly**: Still works with localhost for development

### Frontend API Configuration

- ✅ **Dynamic backend detection**: Automatically detects backend URL
- ✅ **Environment variable support**: Uses `VITE_BACKEND_URL` if set
- ✅ **Fallback logic**: Works even without environment variables

## 📋 Deployment Steps

### Step 1: Deploy Backend First

```bash
cd backend
vercel --prod
```

**After deployment, you'll get a URL like:**

```
https://your-backend-abc123.vercel.app
```

### Step 2: Update Frontend Environment (Optional)

If you want to be explicit about the backend URL:

```bash
# From project root
node update-frontend-env.js https://your-backend-abc123.vercel.app
```

**Or manually edit `frontend/.env`:**

```env
VITE_BACKEND_URL=https://your-backend-abc123.vercel.app
VITE_API_URL=https://your-backend-abc123.vercel.app/api
```

### Step 3: Deploy Frontend

```bash
cd frontend
vercel --prod
```

**After deployment, you'll get a URL like:**

```
https://your-frontend-xyz789.vercel.app
```

### Step 4: Set Backend Environment Variables (Optional)

In your backend Vercel project settings, add:

```
FRONTEND_VERCEL_URL=https://your-frontend-xyz789.vercel.app
```

## 🎯 How It Works

### Backend CORS Logic:

1. ✅ Allows any `.vercel.app` domain (your frontend)
2. ✅ Allows any `localhost` for development
3. ✅ Allows specific URLs from environment variables
4. ✅ Logs CORS decisions for debugging

### Frontend API Logic:

1. ✅ Uses `VITE_API_URL` if set in environment
2. ✅ Uses `VITE_BACKEND_URL` + `/api` if set
3. ✅ Falls back to default pattern for Vercel apps
4. ✅ Uses localhost for development

## 🔍 Testing

### Test Backend:

```bash
curl https://your-backend-abc123.vercel.app/health
```

### Test Frontend:

1. Visit your frontend URL
2. Check browser console - should see no CORS errors
3. Test API calls (locations, departments, etc.)

## 🐛 Troubleshooting

### If you still get CORS errors:

1. Check backend logs in Vercel dashboard
2. Look for "CORS: Allowing Vercel app:" messages
3. Verify frontend URL includes `.vercel.app`

### If API calls fail:

1. Check if backend URL is correct in frontend `.env`
2. Test backend health endpoint directly
3. Verify API routes are working in backend

## 📝 Environment Variables

### Backend (.env):

```env
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173
FRONTEND_VERCEL_URL=https://your-frontend-xyz789.vercel.app  # Optional
```

### Frontend (.env):

```env
VITE_BACKEND_URL=https://your-backend-abc123.vercel.app  # Optional
VITE_API_URL=https://your-backend-abc123.vercel.app/api  # Optional
```

## ✅ Benefits

- 🔄 **No more hardcoded URLs**: Works with any Vercel deployment
- 🚀 **Easy deployment**: Just deploy in order (backend → frontend)
- 🔧 **Flexible configuration**: Environment variables override defaults
- 🐛 **Better debugging**: CORS decisions are logged
- 📱 **Development friendly**: Still works with localhost
