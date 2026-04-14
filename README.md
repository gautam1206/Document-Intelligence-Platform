# Document Intelligence Platform (RAG System)

Full-stack multi-user document chat platform built with:
- Frontend: Next.js + Tailwind CSS + Zustand
- Backend: Node.js + Express + TypeScript
- Database: MongoDB (Atlas/local)
- Background pipeline: BullMQ + Redis (optional; graceful fallback enabled)

## Live Features
- JWT authentication (`/api/auth/register`, `/api/auth/login`)
- User-isolated data (documents/chats scoped by `userId`)
- Multi-format upload (`.pdf`, `.docx`, `.ppt`, `.pptx`)
- Document management (list, fetch single, delete)
- Processing pipeline:
  - file extraction
  - chunking
  - embedding
  - retrieval-ready storage
- Chat with grounded responses + source citations
- Conversation history per chat
- “Explain Docs” quick action (advanced feature)

## High-Level Architecture
```mermaid
flowchart LR
  A["User (Next.js UI)"] --> B["Auth API (Express)"]
  A --> C["Document API (Express)"]
  A --> D["Chat API (Express)"]

  B --> M["MongoDB: Users"]
  C --> M2["MongoDB: Documents + Chunks + Embeddings"]
  D --> M3["MongoDB: Chats + Messages"]

  C --> Q["Processing Queue Layer"]
  Q --> E["Extraction (PDF/DOCX/PPTX)"]
  E --> F["Chunking"]
  F --> G["Embedding Generation"]
  G --> M2

  D --> R["Retrieval Service"]
  R --> M2
  R --> K["Ranking/Filtering (Cosine Similarity)"]
  K --> L["LLM Response (Gemini/OpenAI fallback pipeline)"]
  L --> D
  D --> M3
```

## Document Ingestion Flow
1. User uploads file via frontend.
2. Backend validates MIME/size and stores metadata with `status=processing`.
3. Background processor runs extraction and chunking.
4. Embeddings are generated and stored per chunk.
5. Document status updates to `completed` (or `failed` on error).

## Retrieval Flow
1. User asks a question.
2. Query embedding is generated.
3. Chunks for current user (and selected docs) are loaded.
4. Cosine similarity ranks relevant chunks.
5. Top chunks form grounded context.
6. LLM answer generated with source references.
7. If insufficient context, system returns safe fallback response.

## Advanced Feature
### Explain Docs Quick Action
- Added a one-click “Explain Docs” action in chat UI.
- Why: users often need quick summary before deep Q&A.
- Problem solved: reduces prompt friction and improves first-time experience.

## Backend Structure
- `controllers/`: request handling and response shaping
- `routes/`: route definitions + middleware composition
- `services/`: business logic (auth, retrieval, chat generation, embeddings)
- `models/`: MongoDB schemas
- `queue/`: processing worker + queue abstraction
- `utils/`: extractors and helpers

## Setup
### 1) Backend
```bash
cd backend
npm install
```

Create `backend/.env`:
```env
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_secret
PORT=5000
ENABLE_REDIS_QUEUE=false
GOOGLE_API_KEY=optional
OPENAI_API_KEY=optional
EMBEDDING_MODEL=text-embedding-3-small
REDIS_URL=redis://127.0.0.1:6379
```

Run:
```bash
npm run dev
```

### 2) Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:3000`  
Backend URL: `http://localhost:5000`

## Free Deployment Guide (Mandatory Submission)

### Option Used
- Frontend: Vercel (free tier)
- Backend: Render Web Service (free tier)
- Database: MongoDB Atlas (free tier)

### A) Deploy Backend on Render
1. Push this repo to GitHub.
2. Go to Render -> New -> Web Service.
3. Connect repo and set:
   - Root Directory: `backend`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm run start`
4. Add environment variables:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `PORT=10000` (Render sets its own port internally but this is safe)
   - `ENABLE_REDIS_QUEUE=false`
   - Optional: `GOOGLE_API_KEY`, `OPENAI_API_KEY`, `EMBEDDING_MODEL`
5. Deploy and copy backend URL, example:
   - `https://your-backend.onrender.com`

### B) Deploy Frontend on Vercel
1. Go to Vercel -> New Project.
2. Import same GitHub repo.
3. Set Root Directory to `frontend`.
4. Add environment variable:
   - `NEXT_PUBLIC_API_URL=https://your-backend.onrender.com`
5. Deploy and copy frontend URL.

### C) Production CORS Note
- Backend currently allows all origins via `cors()`.
- For stricter production security, restrict to your Vercel domain.

### D) Deployment Links (fill before submission)
- Frontend: `https://YOUR-FRONTEND-URL`
- Backend: `https://YOUR-BACKEND-URL`

## Design Decisions & Trade-offs
- Queue is optional for local reliability (no Docker/Redis required).
- When queue disabled, processing still runs asynchronously from request path.
- Deterministic embedding fallback ensures retrieval works even without external keys.
- LLM response includes timeout + fallback to avoid hanging UX.
- PPTX extraction implemented; legacy PPT extraction is limited.

## Known Limitations
- Legacy `.ppt` extraction quality is limited.
- DNS/network issues can block `mongodb+srv`; use standard URI if needed.
- Production deployment + observability + scaling policies are not auto-provisioned.

## Submission Checklist Mapping
- Architecture diagram included in this README.
- Processing and retrieval explained.
- Advanced feature included and explained.
- Remaining manual items: public deployment URL + walkthrough video (script provided in `docs/walkthrough-video-script.md`).
