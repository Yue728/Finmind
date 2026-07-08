# Fin mind Implementation Plan

## Rules For AI Developers

- Before writing any code, read every file in `memory-bank/`.
- Before writing any code, read `AGENTS.md`.
- Complete only one step at a time.
- Each step must include verification.
- Do not start the next step until the user confirms verification passed.
- After each completed step, update `memory-bank/progress.md`.
- After each major feature or architecture change, update `memory-bank/architecture.md`.
- Do not add buy/sell advice, target prices, stop-loss, take-profit, or short-term price prediction features.
- Do not invent current financial data. Mark data as stale or needing refresh when appropriate.

## Step 1: Establish Project Memory And Baseline

Goal: Make the current repository understandable to future agents.

Instructions:

- Confirm `PRD.md` exists at the project root.
- Confirm `memory-bank/design-document.md`, `memory-bank/tech-stack.md`, `memory-bank/implementation-plan.md`, `memory-bank/progress.md`, and `memory-bank/architecture.md` exist.
- Confirm `AGENTS.md` and `CLAUDE.md` exist and require reading `memory-bank/` before code changes.
- Ensure `.gitignore` excludes `.DS_Store`, `.env`, and dependency folders.
- Do not change product behavior in this step.

Verification:

- Run `find . -maxdepth 2 -type f | sort` and confirm all baseline files are present.
- Run `git status --short` and confirm only intentional project files are untracked or modified.
- If committing, ensure `.DS_Store` is not staged.

## Step 2: Add Backend Smoke Tests

Goal: Protect the current backend behavior before making product changes.

Instructions:

- Add a minimal test file using Node's built-in `node:test` and `assert`.
- Test that trading-advice questions sent to the chat logic return the safety guardrail source.
- Test that `/api/chat` can return a fallback answer when `ZHIPU_API_KEY` is not configured.
- Test that `/api/research` returns the sample fallback payload when no API key is configured.
- Keep tests dependency-free.

Verification:

- Run the Node test command chosen for the project.
- Confirm all tests pass without a Zhipu API key.
- Confirm no real external API call is required for tests.

## Step 3: Improve API Error Handling And Request Validation

Goal: Make backend behavior more predictable without changing the product concept.

Instructions:

- Validate JSON request bodies for `/api/chat` and `/api/research`.
- Return clear `400` errors for invalid JSON or missing required fields.
- Keep successful response shapes backward-compatible with the frontend.
- Ensure path traversal protection remains intact for static files.

Verification:

- Add or update tests for invalid JSON, missing question, missing query, and unknown routes.
- Run all backend tests.
- Manually start the server and confirm the page still loads.

## Step 4: Centralize Safety Guardrails

Goal: Avoid duplicated trading-advice blocking logic between frontend and backend.

Instructions:

- Keep the backend as the authoritative safety layer.
- If frontend keyword blocking remains, document it as a user-experience fallback only.
- Move shared safety terms into a clearly named backend helper if useful.
- Ensure refusal messages are helpful and redirect users to research framing.

Verification:

- Test representative blocked questions in backend tests.
- Manually ask at least three blocked questions in the UI and confirm no trading advice appears.
- Manually ask a normal research question and confirm it still receives a useful answer.

## Step 5: Add The Search-First Entry Flow

Goal: Make the product direction clear in the UI by letting users search for a company, industry, or theme.

Instructions:

- Add a prominent search input to the first viewport.
- Allow example searches such as NVIDIA, AI chips, cloud computing, and new energy vehicles.
- On submit, call `POST /api/research` with the user's query.
- If the API returns the local NVIDIA fallback because no model key is configured, clearly label it as demo fallback content.
- Preserve the existing NVIDIA content as the default example state.
- Do not add user accounts, saved searches, or external data ingestion in this step.

Verification:

- Start the server and load the page.
- Submit a NVIDIA query and confirm the page remains coherent.
- Submit a non-NVIDIA query with no API key and confirm the UI does not pretend the NVIDIA fallback is the requested entity.
- Confirm chat buttons, custom chat, and section navigation still work.
- If automated browser tooling is available, capture a desktop and mobile screenshot for visual sanity.

## Step 6: Make Research Results Data-Driven

Goal: Render search results from structured research payloads instead of fixed page copy.

Instructions:

- Choose a small first slice, such as entity metadata, overview, business or industry segments, and risk list.
- Move that slice into a local JSON file or reuse the existing sample payload if practical.
- Render the selected slice through JavaScript.
- Align frontend fields with `docs/research-output-schema.json`.
- Add safe fallback content when fields are missing.
- Keep all investment disclaimers visible.

Verification:

- Test with `docs/nvidia-research-output-example.json`.
- Confirm missing optional fields do not break rendering.
- Confirm blocked trading questions still route to safe responses.

## Step 7: Add Freshness And Source Visibility

Goal: Make data recency and evidence quality visible to users.

Instructions:

- Surface freshness markers from payloads where available.
- Add source audit display for research outputs.
- Make stale data visually clear without making the page feel broken.
- Keep copy plain-language and non-alarmist.

Verification:

- Use sample data with `needs_refresh` markers and confirm the UI displays them.
- Confirm the UI does not claim real-time accuracy.
- Confirm source audit content is readable on desktop and mobile.

## Step 8: Improve Multi-Entity Research Quality

Goal: Make search useful for multiple companies, industries, and themes.

Instructions:

- Add loading, success, empty, and error states.
- Preserve safe fallback behavior when the model API is unavailable.
- Handle companies, industries, and themes with different result labels and module emphasis.
- Ensure ambiguous inputs ask for clarification or mark uncertainty.

Verification:

- Test at least one company query and one industry/theme query.
- Confirm ambiguous inputs are handled with uncertainty rather than silent assumptions.
- Confirm the NVIDIA default example remains available.

## Step 9: Decide Next Product Expansion

Goal: Use the prototype to choose the next major direction.

Instructions:

- Review user feedback and implementation friction.
- Decide whether to prioritize deeper research quality, user notes, saved histories, or external data ingestion.
- Update `PRD.md`, `memory-bank/design-document.md`, and this implementation plan accordingly.

Verification:

- Confirm the chosen direction is documented.
- Confirm `memory-bank/progress.md` records the decision and reasoning.
