<h1 align="center">📚 BookWorm – Full‑Stack React Native App 🚀</h1>

![Demo App](/mobile/assets/images/screenshot-for-readme.png)

## 🎯 What You'll Build

This is a true **full‑stack** project—not just a pretty UI.

✅ Works on **real devices & simulators** (Android / iOS)  
✅ Zero native code, zero paid services  
✅ Complete build in **~7 hours**

---

## 🧑‍🍳 App Features Overview

- 🔐 **Auth** — signup & login with JWT, error handling for bad creds
- 🏠 **Home Feed** — newest‑first posts with **infinite scrolling**
- ➕ **Create Post** — title, rating, cover image & caption (all required)
- 👤 **Profile Screen** — user info + their posts
- 🗑️ **Delete Post** — confirmation alert before removal
- 🎨 **4 instant themes** — just swap one color object
- 🌐 **Web support** — run on `localhost` in the browser
- 🚪 **Logout**

---

## 🧠 What You’ll Learn

- ⚙️ Build a REST API with **Node.js**, **Express** & **MongoDB**
- 🔑 Implement stateless auth using **JSON Web Tokens (JWT)**
- 🔄 Add performant **infinite loading** with pagination cursors
- 🖼️ Handle image uploads the easy way (base64 → Cloudinary)
- 🛫 Deploy the backend **for free** (Render / Railway)
- 🌍 Ship a cross‑platform app with **React Native + Expo Router**
- 🧭 Animate navigation & shared element transitions
- 🧪 Debug on a physical phone—no Android Studio or Xcode needed

---

## 📁 .env Setup

### ⚙️ Backend (`/backend`)

Create a `.env` file in the `backend` directory with the following variables:

```bash
# Server Configuration
PORT=3000

# Database - Get from MongoDB Atlas or local MongoDB instance
MONGO_URI=<YOUR_MONGO_DB_URI>

# JWT Authentication - Use a strong random string
JWT_SECRET=<YOUR_VERY_HARD_TO_FIND_SECRET>

# Cloudinary Configuration - Sign up at cloudinary.com
CLOUDINARY_CLOUD_NAME=<YOUR_CLOUDINARY_CLOUD_NAME>
CLOUDINARY_API_KEY=<YOUR_CLOUDINARY_API_KEY>
CLOUDINARY_API_SECRET=<YOUR_CLOUDINARY_API_SECRET>

# API URL for cron job health check (use deployed URL in production)
API_URL=<YOUR_DEPLOYED_API_URL>

# CORS - Comma-separated list of allowed origins
# For local development with Expo:
ALLOWED_ORIGINS=http://localhost:8081,http://localhost:19006
# For production, add your deployed frontend URLs
```

**Note:** A `.env.example` file is provided in the backend directory for reference.

### 📱 Mobile (`/mobile`)

Create a `.env` file in the `mobile` directory:

```bash
# API URL - Use your computer's local IP for physical device testing
# Find your IP: Windows (ipconfig), Mac/Linux (ifconfig)
EXPO_PUBLIC_API_URL=http://192.168.1.100:3000/api

# For localhost (simulator/emulator only):
# EXPO_PUBLIC_API_URL=http://localhost:3000/api
```

**Important for Physical Devices:**
- Replace `192.168.1.100` with your computer's actual IP address
- Make sure your phone and computer are on the same WiFi network
- For production, use your deployed backend URL

**Note:** A `.env.example` file is provided in the mobile directory for reference.

## ⚙️ Run the backend

```bash
cd backend
npm install
npm run dev

```

## 📱 Run the mobile

```bash
cd mobile
npm install
npx expo
```
