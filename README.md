# Resumind

AI-powered resume analysis API. Upload a resume, optionally attach a job description, and get an AI-driven breakdown: ATS compatibility score, skill match/miss, experience fit, section-specific improvement tips, keyword gaps, and a hiring verdict.

## Tech Stack

| Layer      | Tech                                    |
|------------|-----------------------------------------|
| Runtime    | Node.js + TypeScript (ESM)             |
| Framework  | Express 5                             |
| Database   | MongoDB (Mongoose 9)                  |
| AI         | OpenRouter (via Vercel AI SDK)        |
| Auth       | JWT access/refresh tokens, bcrypt     |
| Security   | helmet, express-rate-limit, AES-encrypted resume text |
| File Upload| multer (PDF resumes)                  |
| Validation | Zod                                   |
| Logging    | winston                               |
| Package Mgr| pnpm                                  |

## Project Structure

```
src/
├── @types/            # Custom Express type augmentations
├── controllers/       # Route handlers (auth, resume, analysis)
│   ├── analysis/      #   analyze, fetch, delete analyses
│   ├── auth/          #   register, login, logout, refresh-token
│   └── resume/        #   upload, fetch, delete resumes
├── lib/               # Singleton library config (mongoose, multer, openrouter, winston, rate-limit)
├── middlewares/       # Auth guard, global error handler, 404 handler
├── models/            # Mongoose schemas (User, Resume, Analysis, Token)
├── routes/            # Express routers
├── schemas/           # Zod validation schemas (env, auth, resume, analysis, AI output)
├── utils/             # Helpers (AI analysis, encryption, token generation, text extraction)
├── index.ts           # Express app setup (middleware, routes)
└── server.ts          # Entry point (DB connect, HTTP listen, graceful shutdown)
```

## Getting Started

### Prerequisites

- **Node.js** ≥ 20
- **pnpm** ≥ 12
- **MongoDB** instance (local or Atlas)
- **OpenRouter API key** (from [openrouter.ai](https://openrouter.ai))

### Installation

```sh
pnpm install
```

### Environment Variables

Create a `.env` file in the project root:

| Variable                  | Example                              | Description                          |
|---------------------------|------------------------------------|--------------------------------------|
| `PORT`                    | `5000`                              | Server port                          |
| `NODE_ENV`                | `development` / `production`       | Runtime mode                         |
| `MONGO_URI`               | `mongodb://localhost:27017/resumind` | MongoDB connection string           |
| `JWT_ACCESS_SECRET`       | *(long random string)*             | HMAC secret for access tokens        |
| `JWT_REFRESH_SECRET`      | *(long random string)*             | HMAC secret for refresh tokens       |
| `JWT_ACCESS_EXPIRY`       | `15m`                               | Access token TTL                     |
| `JWT_REFRESH_EXPIRY`      | `7d`                                | Refresh token TTL                    |
| `OPENROUTER_API_KEY`      | `sk-or-…`                          | OpenRouter API key                   |
| `OPENROUTER_BASE_URL`     | `https://openrouter.ai/api/v1`     | OpenRouter endpoint                  |
| `OPENROUTER_PRIMARY_MODEL`| `anthropic/claude-sonnet-4`        | Primary LLM for analysis             |
| `OPENROUTER_FALLBACK_MODEL`| `openai/gpt-4o-mini`              | Fallback LLM if primary fails        |
| `RESUME_ENCRYPTION_KEY`   | *(32-char hex)*                    | AES key for encrypting stored resume text |

All variables are validated on boot with Zod; the server exits with an error if any are missing or invalid.

### Running

```sh
# Development (tsx watch)
pnpm dev

# Production
pnpm build
pnpm start
```

### Linting & Formatting

```sh
pnpm lint:fix
pnpm format:fix
```

## API

All API routes are mounted under `/api`. Auth-protected routes require a valid access token (cookie or `Authorization: Bearer` header).

### Auth

| Method | Endpoint             | Body / Notes                                  |
|--------|----------------------|-----------------------------------------------|
| POST   | `/api/auth/register` | `{ userName, email, password }` → creates account |
| POST   | `/api/auth/login`    | `{ email, password }` → sets access + refresh cookies |
| POST   | `/api/auth/logout`   | Clears cookies                                |
| GET    | `/api/auth/refresh-token` | Rotates access token (requires refresh cookie) |

### Resumes (auth required)

| Method | Endpoint             | Body / Notes                                |
|--------|----------------------|---------------------------------------------|
| POST   | `/api/resume`        | multipart form, field `resume` (PDF)       |
| GET    | `/api/resume`        | Lists user's resumes                         |
| GET    | `/api/resume/:id`    | Single resume metadata                       |
| DELETE | `/api/resume/:id`    | Delete a resume                              |

### Analysis (auth required)

| Method | Endpoint                  | Body / Notes                                    |
|--------|---------------------------|-------------------------------------------------|
| POST   | `/api/analysis/:resumeId` | `{ jobTitle, company?, jobDescription? }` → triggers AI analysis |
| GET    | `/api/analysis/:id`       | Fetch a saved analysis result                    |

### Health

| Method | Endpoint    |
|--------|-------------|
| GET    | `/health`   |

### Analysis Response (example)

```json
{
  "success": true,
  "message": "Resume analyzed successfully",
  "data": {
    "atsScore": 72,
    "summary": "Strong backend developer with solid Node.js and MongoDB experience…",
    "matchedSkills": [
      { "skill": "TypeScript", "relevance": "high" },
      { "skill": "Express", "relevance": "high" }
    ],
    "missingSkills": [
      { "skill": "Docker", "importance": "required" }
    ],
    "experienceMatch": {
      "yearsRequired": 3,
      "yearsFound": 5,
      "levelMatch": "over-qualified"
    },
    "strengths": ["Led a team of 4", "Reduced API latency by 40%"],
    "improvements": [
      { "section": "Summary", "issue": "Too generic", "suggestion": "Tailor to the target role" }
    ],
    "keywordGaps": ["Kubernetes", "AWS", "CI/CD"],
    "recommendations": [
      "Add quantified metrics to each project bullet",
      "Include a dedicated DevOps tools section"
    ],
    "verdict": "good-match",
    "aiModel": "anthropic/claude-sonnet-4"
  }
}
```

## How It Works

1. **Upload** — A PDF resume is stored and its text is extracted (`pdf-parse`), then encrypted and saved to MongoDB.
2. **Analyze** — The stored text is decrypted and sent to the primary LLM (OpenRouter) via the Vercel AI SDK with a structured Zod output schema. If the primary model fails, the fallback model is tried.
3. **Result** — The structured analysis (scores, skill lists, verdict, etc.) is persisted and returned.

## Security Notes

- Passwords hashed with bcrypt (10 rounds).
- Resume text and job descriptions are AES-encrypted at rest using `RESUME_ENCRYPTION_KEY`.
- JWT access tokens (short-lived, cookie-based) + refresh tokens (long-lived, httpOnly cookie).
- `helmet` for security headers, `express-rate-limit` for brute-force protection.
