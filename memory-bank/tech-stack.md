# Fin mind Tech Stack

## 1. Current Stack

Fin mind currently uses a deliberately simple web stack:

- Frontend: static HTML, CSS, and vanilla JavaScript.
- Backend: Node.js with the built-in `http` module.
- Agent provider: Zhipu chat completions API, configured by environment variables.
- Retrieval: local file-based lexical retrieval over docs and example JSON.
- Data files: Markdown and JSON under `docs/`.

This stack is simple, inspectable, and suitable for a prototype where the main unknown is product behavior rather than framework complexity.

## 2. Recommended Near-Term Stack

Keep the current stack for the next few implementation steps:

- Continue using static HTML/CSS/JS while adding the first search-driven research flow.
- Continue using Node built-ins for the backend until routing, middleware, or deployment needs justify Express or another framework.
- Keep local Markdown/JSON research materials as the first corpus.
- Keep environment-based model configuration.
- Add tests using Node's built-in `node:test` module when behavior becomes more modular.

## 3. Why This Stack Fits

- Low setup cost: no package install is needed for the current app.
- Easy local review: a developer can read the whole system quickly.
- Strong enough for current needs: static frontend plus two API endpoints covers the current prototype and first search flow.
- Clear safety boundary: API keys stay server-side.
- Future-compatible: structured JSON payloads can later feed a React/Next.js or server-rendered frontend if the product expands.

## 4. When To Upgrade

Upgrade only when there is a concrete need:

- Add Express or Fastify when route count, validation, middleware, or deployment requirements grow.
- Add a frontend framework when company pages become fully dynamic and component reuse becomes painful.
- Add a database when the product needs saved research sessions, users, notes, or cached external data.
- Add a vector database or search service when local lexical retrieval becomes too weak.
- Add a background job system when external data ingestion becomes scheduled and multi-step.

## 5. Environment Variables

- `PORT`: local server port. Defaults to `4173`.
- `ZHIPU_API_KEY`: optional Zhipu API key.
- `ZHIPU_MODEL`: optional model name. Defaults to `glm-4-flash`.
- `ZHIPU_BASE_URL`: optional compatible chat completions endpoint.

## 6. Local Run Command

```bash
node backend/server.js
```

Then open:

```text
http://127.0.0.1:4173
```

With Zhipu enabled:

```bash
ZHIPU_API_KEY="your-api-key" ZHIPU_MODEL="glm-4-flash" node backend/server.js
```

## 7. Testing Strategy

Near-term testing should focus on:

- Backend safety guardrails for trading-advice questions.
- `/api/chat` fallback behavior without an API key.
- `/api/research` fallback payload shape.
- Static file serving and path traversal protection.
- Frontend smoke testing through a browser once UI changes are made.

Use manual browser checks for visual layout until the app has enough JavaScript logic to justify automated browser tests.
