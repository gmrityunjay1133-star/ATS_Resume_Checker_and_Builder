# ATS Resume Maker (ResumeAI)

A full-stack MERN application combining a **Semantic ATS Resume Analyzer**, **AI Resume Rewriter**, **Live Resume Builder**, and **Individual User Dashboard** with JWT authentication and protected routes.

## Features
- **Semantic ATS Matching**: Stemmed cosine similarity + concept cluster overlap across resume and job descriptions.
- **Contextual Skill Recognition**: Detects both explicit skills (`React`, `C++`, `Node.js`, `Docker`) and contextually inferred skills (`MERN` → MongoDB/Express/React/Node.js, `JWT` → Authentication & Security, etc.).
- **Job-Specific Recommendations**: Detects target roles (Full Stack, Frontend, Backend, Data Science/ML, DevOps/Cloud, QA) and returns prioritized improvement actions.
- **AI Resume Rewriting**: Rewrites bullets, summaries, projects, and experience using an optional Gemini/OpenAI API (`GEMINI_API_KEY` or `OPENAI_API_KEY`) with a built-in NLP rewriting engine fallback that works out of the box.
- **JWT Authentication & Protected Routes**: Register/login with `bcryptjs` password hashing and Bearer JWT tokens protecting `/dashboard`, `/builder`, `/rewriter`, and all user-scoped backend APIs.
- **Individual User Dashboard**: Tracks saved resumes, total ATS scans, average/best ATS scores, semantic match averages, top skill gaps, and recent scan history.
- **PDF Upload & A4 Export**: Extract text from uploaded PDF resumes (`pdf-parse`) and print/export clean A4 PDFs directly from the Resume Builder.
- **Light Grey & Charcoal Theme**: Clean minimal light-grey background (`#e8eaed`) with soft light-black/charcoal buttons (`#2c2f34`).

## Local Setup

### 1. Backend
```bash
cd ResumeAI/backend
npm install
cp .env.example .env   # set MONGO_URI and a strong JWT_SECRET
npm run dev
```

### 2. Frontend
```bash
cd ResumeAI/frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5001/api
npm run dev
```

## Deploy on Vercel
Deploy two Vercel projects from this GitHub repository:

1. **Backend Project** (`Root Directory`: `ResumeAI/backend`)
   - Already configured with `vercel.json` and Express entrypoint `server.js`.
   - Set Environment Variables in Vercel:
     - `MONGO_URI` (MongoDB Atlas connection string)
     - `JWT_SECRET` (long random string)
     - `JWT_EXPIRES_IN=7d`
     - `CLIENT_URL` (your deployed frontend Vercel URL)
     - Optional: `GEMINI_API_KEY` or `OPENAI_API_KEY`
2. **Frontend Project** (`Root Directory`: `ResumeAI/frontend`)
   - Framework Preset: `Vite` (already configured with SPA rewrite in `vercel.json`).
   - Set Environment Variable in Vercel:
     - `VITE_API_URL=https://<your-backend-vercel-domain>/api`
# ATS_Resume_Checker_and_Builder
# ATS_Resume_Checker_and_Builder
# ATS_Resume_Checker_and_Builder
