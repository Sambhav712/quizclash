# QuizClash (MERN)

Real-time multiplayer + solo AI quiz race platform built with MongoDB, Express.js, React (JSX + plain CSS BEM), Node.js, Socket.IO, Redis, and BullMQ.

## Quick Setup (5 Steps)

1. **Start infrastructure** (MongoDB replica set + Redis):
   ```bash
   docker compose up -d mongo redis
   ```
2. **Configure server environment**:
   ```bash
   cp server/.env.example server/.env
   ```
3. **Install & run server**:
   ```bash
   cd server && npm install && npm run dev
   ```
4. **Install & run client**:
   ```bash
   cd client && npm install && npm run dev
   ```
5. **Run tests & lint**:
   ```bash
   cd server && npm test && npm run lint
   cd client && npm run build && npm run lint
   ```

## Architecture Highlights
- **Server-authoritative race engine**: Atomic `Round.updateOne` ensures strictly one winner per round even under concurrent submissions.
- **Correct answer isolation**: `QuestionAnswer` is stored in a separate collection and never returned to clients until round reveal.
- **Security**: Argon2id password hashing, JWT access tokens in memory + rotating HttpOnly refresh cookies with reuse detection, Zod validation, `express-mongo-sanitize`, Helmet CSP, IDOR-safe ownership/membership checks, and plain-text XSS-safe chat.
- **Plain CSS + BEM**: Zero Tailwind or CSS-in-JS; mobile-first responsive layout with `prefers-color-scheme` dark mode and `prefers-reduced-motion`.

