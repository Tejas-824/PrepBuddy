# PrepBuddy

Your AI buddy for interview practice. Paste a job description, upload your resume, and get personalized questions, a live mock interview with feedback, a tailored resume, and a cover letter.

## Features

- JWT auth with httpOnly cookies
- Resume PDF upload and parsing
- AI interview report: technical and behavioral questions, skill gaps, 7-day prep plan
- Live mock interview with scored feedback, streamed over SSE
- Voice answers using the Web Speech API
- ATS-optimized resume builder and cover letter generator
- Progress dashboard with score trends across sessions

## Architecture

```mermaid
flowchart LR
    U[User] --> F[React + Vite]
    F -->|REST + SSE| B[Express API]
    B --> M[(MongoDB Atlas)]
    B --> R[(Upstash Redis cache)]
    B --> G[Gemini API]
```

## Engineering highlights

- **Security:** helmet, tiered rate limiting (general, auth, AI), zod request validation, token blacklist on logout
- **AI reliability:** retry with backoff on 429/5xx, request timeout, model name set via env
- **Cost control:** Redis caching of generated reports, strict limits on AI routes (built for a free-tier API key)
- **Streaming:** mock interview feedback arrives over SSE before the next question finishes generating
- **Quality:** Jest + Supertest API tests, GitHub Actions CI on every push
- **Safer AI output:** resume and cover letter use only facts from your PDF 
- **Fair practice:** question difficulty and scoring adapt to the candidate's level (fresher vs experienced), with per-user AI rate limits

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React (Vite), React Router, Axios, SCSS/CSS, Recharts |
| Backend | Node.js, Express, Mongoose, Multer, pdf-parse, zod |
| AI | Google Gemini API |
| Data | MongoDB Atlas, Upstash Redis |
| Testing/CI | Jest, Supertest, GitHub Actions |

## Run locally

```bash
# Backend
cd Backend
npm install
npm run dev

# Frontend (new terminal)
cd Frontend
npm install
npm run dev
```

**Backend `.env`**

```env
PORT=5000
MONGO_URI=
JWT_SECRET=
GOOGLE_GENAI_API_KEY=
GEMINI_MODEL=
CLIENT_URL=http://localhost:5173
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

**Frontend `.env`**

```env
VITE_API_URL=http://localhost:5000
```

## Tests

```bash
cd Backend
npm test
```