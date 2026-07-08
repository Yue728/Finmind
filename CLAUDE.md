# CLAUDE.md

## Required Reading Before Code Changes

Important: before writing any code, read every file in `memory-bank/`.

Important: before writing any code, read `memory-bank/architecture.md`.

Important: before writing any code, read `memory-bank/design-document.md`.

Important: after every major feature or milestone, update `memory-bank/progress.md`.

Important: after every major feature or architecture change, update `memory-bank/architecture.md`.

## Product Safety Rules

- Fin mind is a research and learning assistant, not an investment advisor.
- Do not add buy, sell, hold, add, reduce, short, target price, stop-loss, take-profit, or short-term prediction features.
- If data is stale or insufficient, say so clearly.
- Keep API keys server-side only.

## Development Workflow

- Follow `memory-bank/implementation-plan.md` one step at a time.
- Do not start the next implementation step until the user confirms verification passed.
- Keep changes small and easy to review.
- Add or update tests when behavior changes.
- Preserve current user-facing safety disclaimers.
