# Fin mind Architecture

## Overview

Fin mind is currently a dependency-light local web app:

- Static frontend files currently render the NVIDIA example for the broader search-first research product.
- A Node HTTP server serves the frontend and exposes API endpoints.
- The backend can call Zhipu when configured, but works with local fallback behavior when no API key exists.
- Local Markdown and JSON files serve as the first research corpus and demo fallback.

## Root Files

- `PRD.md`: Product requirements document. Defines product vision, target users, scope, safety boundaries, and open product questions.
- `AGENTS.md`: Instructions for Codex and other coding agents working in this repository.
- `CLAUDE.md`: Instructions for Claude-style coding agents working in this repository.
- `.env.example`: Example environment variables for model integration.
- `.gitignore`: Keeps local OS files, secrets, and dependency folders out of git.
- `index.html`: Main static frontend page. Currently shows the NVIDIA example; should evolve into a search-first research interface.
- `styles.css`: Visual styling for layout, cards, charts, chat panel, responsive behavior, and disclaimers.
- `script.js`: Frontend behavior for chat submission, preset prompts, local fallback answers, blocked question fallback, and range tab UI.

## Backend

- `backend/server.js`: Creates the HTTP server, serves static files, exposes `POST /api/chat` and `POST /api/research`, and handles JSON responses.
- `backend/config.js`: Centralizes root directory, port, Zhipu model, API key, and base URL configuration.
- `backend/agent.js`: Orchestrates chat answers and research generation. Enforces backend trading-advice guardrail before model calls.
- `backend/prompts.js`: Defines investment safety rules and builds messages for chat and research agent calls.
- `backend/retrieval.js`: Builds a local text corpus from docs and sample JSON, scores chunks lexically, and formats retrieved context.
- `backend/zhipuClient.js`: Calls a Zhipu-compatible chat completions endpoint. Returns structured failure when no API key or API error occurs.

## Docs

- `docs/agent-runtime.md`: Explains how the backend research agent is used in the product and how to run it locally.
- `docs/agent-research-sop.md`: Internal research standard for company, industry, and investment-theme analysis.
- `docs/research-output-schema.json`: Target structure for frontend-consumable research output.
- `docs/nvidia-research-output-example.json`: Example research payload and local demo fallback payload. It must not be presented as the answer to unrelated user queries.

## Memory Bank

- `memory-bank/design-document.md`: Product design document derived from the PRD and current implementation.
- `memory-bank/tech-stack.md`: Current and recommended technical stack.
- `memory-bank/implementation-plan.md`: Step-by-step implementation plan for future AI developers.
- `memory-bank/progress.md`: Running log of completed work and current project status.
- `memory-bank/architecture.md`: This file. Explains the role of each project file and major architecture decisions.

## Request Flow

### Static Page

1. Browser requests `/`.
2. `backend/server.js` serves `index.html`.
3. Browser loads `styles.css` and `script.js`.

### Chat

1. User submits a question in the chat panel.
2. `script.js` sends `POST /api/chat`.
3. `backend/server.js` parses JSON and calls `answerChat`.
4. `backend/agent.js` blocks trading-advice questions or retrieves context.
5. `backend/prompts.js` builds model messages.
6. `backend/zhipuClient.js` calls Zhipu if configured.
7. Backend returns either a model answer or fallback answer.
8. Frontend displays the response with a disclaimer.

### Research

1. Caller sends `POST /api/research`.
2. `backend/agent.js` reads the research SOP and schema.
3. Local retrieval supplies relevant context.
4. Zhipu is called if configured.
5. If unavailable, the NVIDIA sample payload is returned as a demo fallback only.

## Key Architecture Constraints

- API keys must never be exposed in frontend files.
- Backend safety guardrails are authoritative.
- Frontend fallback safety is useful but not sufficient by itself.
- Current financial data should not be treated as fresh unless connected to a verified data source.
- The current static page should evolve toward search-first structured payload rendering for companies, industries, and themes.
