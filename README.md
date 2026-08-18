# AI Vibe Coding Mentor — Scaffold

Matches the confirmed architecture:

```
Student → Web App (React + Vite) → Node.js + Express → Ollama / Cloud AI → MongoDB
```

Six tabs, five of which are AI-driven modes; **Progress is a computed view
over Project State**, not a sixth AI mode — see `backend/models/ProjectState.js`
and `backend/routes/progress.js` for that distinction in code.

## Structure

```
ai-vibe-mentor/
├── backend/
│   ├── server.js              # Express entry point, wires up all routes
│   ├── config/db.js           # Mongoose connection
│   ├── models/ProjectState.js # Single source of truth: steps, quiz attempts, history
│   ├── services/ollama.js     # Swappable AI provider wrapper
│   └── routes/
│       ├── planner.js         # 📋 Project Planner
│       ├── learning.js        # 📚 Learning Mode
│       ├── build.js           # 💻 Build Mode
│       ├── debug.js           # 🐛 Debug Mode
│       ├── quiz.js            # 📝 Quiz Mode
│       └── progress.js        # 📊 Progress (read-only view, no AI call)
└── frontend/
    ├── src/App.jsx            # Sidebar + tab routing (6 tabs)
    ├── src/api/client.js      # Thin axios wrapper per mode
    └── src/components/        # One component per tab
```

## Setup

### 1. Prerequisites
- Node.js 18+
- MongoDB running locally (or an Atlas URI)
- [Ollama](https://ollama.com) installed with a model pulled, e.g.:
  ```bash
  ollama pull llama3.1
  ```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev        # nodemon, or `npm start` for plain node
```

Runs on `http://localhost:5000`. Health check: `GET /api/health`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173` and proxies `/api/*` to the backend (see
`vite.config.js`).

## What's stubbed vs. real

- **Real**: full Express route set for all 6 tabs, Mongoose schema with
  step history + quiz attempts + chat history, working React UI wired to
  every endpoint, Ollama call wrapper.
- **Stubbed / simplified for v1**: no auth (single implicit student per
  project id), quiz JSON parsing assumes the model returns clean JSON
  (add a retry/repair step if your local model is inconsistent), no
  streaming responses yet (each AI call is request/response, not token
  streaming).

## Suggested next steps

1. `cd backend && npm install && npm run dev` — confirm `/api/health` returns `{ok:true}`.
2. `cd frontend && npm install && npm run dev` — create a test project in Project Planner.
3. Pull an Ollama model and confirm Learning/Build/Debug/Quiz calls return real text.
4. Style pass on the frontend once the flow is confirmed end-to-end (current UI is functional, not final).
