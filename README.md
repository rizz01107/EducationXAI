# 🎓 EducationXAI

**AI-Powered Learning Platform** — AI Seekho 2026

> Thousands of high-quality YouTube courses, organized by topic, ranked by engagement, and enriched with Gemini AI summaries — all in one clean dashboard.

---

## ✨ Features

| Feature | Status |
|---------|--------|
| Topic browsing (5 categories, 18 subcategories) | ✅ |
| YouTube API integration (high-quality, long-form only) | ✅ |
| Gemini AI summaries, difficulty & score | ✅ |
| Search across all topics | ✅ |
| JWT Authentication (signup/login) | ✅ |
| Bookmark / Save system | ✅ |
| Progress tracking | ✅ |
| AI Roadmap Generator | ✅ |
| Dark theme + Green accent | ✅ |
| Mobile responsive | ✅ |
| Docker ready | ✅ |
| Cloud Run deployable | ✅ |

---

## 🗂 Project Structure

```
EducationXAI/
├── frontend/
│   ├── index.html          # Main SPA
│   ├── css/
│   │   └── main.css        # All styles (dark theme)
│   └── js/
│       ├── api.js          # API helper
│       ├── auth.js         # Auth state management
│       └── app.js          # Main app logic
├── backend/
│   ├── server.js           # Express entry point
│   ├── package.json
│   ├── .env.example
│   ├── models/
│   │   ├── User.js
│   │   ├── Bookmark.js
│   │   └── Progress.js
│   ├── middleware/
│   │   └── auth.js         # JWT middleware
│   └── routes/
│       ├── auth.js         # POST /api/auth/signup|login
│       ├── videos.js       # GET  /api/videos?topic=ai
│       ├── bookmarks.js    # GET|POST|DELETE /api/bookmarks
│       ├── progress.js     # GET|POST /api/progress
│       └── roadmap.js      # POST /api/roadmap
├── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## 🔑 API Keys Setup

### 1. YouTube Data API v3
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project → Enable **YouTube Data API v3**
3. Credentials → Create API Key
4. Copy the key → set as `YOUTUBE_API_KEY`

### 2. Gemini API
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create API Key
3. Copy → set as `GEMINI_API_KEY`

### 3. MongoDB
- **Local**: `mongodb://localhost:27017/educationxai`
- **Atlas**: `mongodb+srv://user:pass@cluster.mongodb.net/educationxai`

---

## 🚀 Local Development

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Steps

```bash
# 1. Clone / extract project
cd EducationXAI

# 2. Setup backend
cd backend
cp .env.example .env
# Edit .env with your keys

# 3. Install dependencies
npm install

# 4. Run
npm run dev       # with nodemon (hot reload)
# OR
npm start         # production mode
```

Open http://localhost:5000

> **No API keys?** The app falls back to sample/mock data so you can still see the UI.

---

## 🐳 Docker

```bash
# Build and run everything (app + MongoDB)
docker-compose up --build

# With your API keys:
YOUTUBE_API_KEY=xxx GEMINI_API_KEY=yyy docker-compose up --build
```

---

## ☁️ Cloud Run Deployment

```bash
# 1. Build image
docker build -t educationxai .

# 2. Tag for GCR
docker tag educationxai gcr.io/YOUR_PROJECT_ID/educationxai

# 3. Push
docker push gcr.io/YOUR_PROJECT_ID/educationxai

# 4. Deploy
gcloud run deploy educationxai \
  --image gcr.io/YOUR_PROJECT_ID/educationxai \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars YOUTUBE_API_KEY=xxx,GEMINI_API_KEY=yyy,MONGO_URI=your_atlas_uri,JWT_SECRET=your_secret
```

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/videos?topic=ai` | No | Fetch videos by topic |
| POST | `/api/auth/signup` | No | Register user |
| POST | `/api/auth/login` | No | Login → JWT |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/bookmarks` | Yes | List bookmarks |
| POST | `/api/bookmarks` | Yes | Add bookmark |
| DELETE | `/api/bookmarks/:videoId` | Yes | Remove bookmark |
| GET | `/api/progress` | Yes | Get watch history |
| POST | `/api/progress` | Yes | Update progress |
| POST | `/api/roadmap` | Yes | Generate AI roadmap |
| GET | `/api/health` | No | Health check |

---

## 🎨 Topics Covered

**Computer Science**: AI, Machine Learning, Data Science, Web Development, Programming, Databases  
**Science**: Physics, Chemistry, Biology  
**Mathematics**: Algebra, Calculus, Statistics  
**Language**: English, IELTS, Spoken English  
**General**: Study Skills, Productivity, Career Guidance

---

## 🛠 Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JS (no framework overhead)
- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose
- **APIs**: YouTube Data API v3, Google Gemini 1.5 Flash
- **Auth**: JWT + bcrypt
- **Deploy**: Docker + Google Cloud Run

---

## 🏆 Built for AI Seekho 2026

Made by **Muhammad Rizwan** with ❤️ in Pakistan 🇵🇰
