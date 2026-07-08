# Fin mind Product Design Document

## 1. Product Positioning

Fin mind is a search-first, plain-language AI research assistant for investment understanding. It helps users build a structured view of a company, industry, or investment theme, while explicitly avoiding direct investment advice.

The current implementation uses NVIDIA as the default example, but the product direction is broader: users should be able to search for different companies, industries, and themes. It should feel like a patient research analyst sitting next to the user: clear, cautious, evidence-aware, and helpful without pretending to know what the user should trade.

## 2. Design Principles

1. Understanding before action: every module should help the user understand business quality, assumptions, risks, and uncertainty.
2. Plain language first: financial terms must be explained without dumbing down the underlying idea.
3. Safety by design: disclaimers, refusal behavior, and UI copy must consistently avoid trading advice.
4. Evidence awareness: agent responses must be based on retrieved context and should say when information is stale or insufficient.
5. Search-first expansion: the NVIDIA example should evolve into a reusable research result template for many companies, industries, and themes.

## 3. Information Architecture

### 3.1 Frontend Page Structure

- Top navigation and global disclaimer.
- Landing/search hero with product promise and research input.
- Module entry grid.
- Main content column with research sections.
- Sticky or side chat panel for follow-up questions.

### 3.2 Research Sections

- Company overview: explains what the company does and why it matters.
- Business model: revenue sources, customers, and platform logic.
- Historical performance: business and financial trend summary.
- Price history: historical volatility and chart concepts, not trading signals.
- Future drivers: growth assumptions and key variables.
- Risk checklist: industry, competition, policy, supply chain, and valuation risk.
- Recent events: classify news into long-term logic, short-term sentiment, and noise.

### 3.3 AI Assistant

The chat assistant supports:

- Preset question chips.
- Module-level "learn more" buttons.
- Free-form questions.
- Trading-advice refusal.
- Context-grounded answers.
- Local fallback when the model API is unavailable.

## 4. Core Flows

### 4.1 Search And Learn

1. User opens the page.
2. User enters a company, industry, or theme.
3. Fin mind generates or loads a structured research result.
4. User reads the overview and module cards.
5. User jumps to a section that matches their question.
6. User reads the plain-language explanation.
7. User clicks a follow-up button to ask the assistant for deeper context.

### 4.2 Ask A Follow-Up Question

1. User enters a question or clicks a preset prompt.
2. Frontend sends `POST /api/chat`.
3. Backend blocks trading-advice questions early.
4. Backend retrieves local context.
5. Backend sends context and question to Zhipu if configured.
6. Backend returns answer, context metadata, and source status.
7. Frontend displays the response with a disclaimer note.

### 4.3 Generate Research Payload

1. User or future UI submits a research query through `POST /api/research`.
2. Backend reads the internal research SOP and output schema.
3. Backend retrieves local context.
4. Backend asks the model to produce a structured research payload.
5. Backend returns the generated payload. If the model is unavailable, the current local fallback is the NVIDIA sample payload and should be presented as a demo fallback, not as the answer to every query.

## 5. Data And Content Model

The current frontend is mostly static, but the backend already points toward a structured research payload model. Future research pages should be driven by JSON fields such as:

- Entity metadata.
- One-line explanation.
- Business segments.
- Industry-chain position.
- Historical performance summary.
- Financial metric explanations.
- Price and volatility summary.
- Growth drivers.
- Risks and invalidation signals.
- News/events.
- Follow-up questions.
- Source audit and freshness markers.

The canonical shape should align with `docs/research-output-schema.json`.

## 6. Agent Behavior

The agent must:

- Answer from retrieved context.
- Distinguish facts, inference, and uncertainty.
- Explain jargon in ordinary language.
- Refuse trading advice without ending the conversation.
- Suggest research angles instead of actions.
- Mark stale or insufficient information.

The agent must not:

- Fabricate numbers.
- Claim real-time knowledge unless connected to fresh data.
- Recommend buying, selling, holding, adding, reducing, shorting, or timing entries.
- Provide target prices, stop-loss, take-profit, or short-term predictions.

## 7. Visual Design Direction

The interface should feel like a research workspace, not a trading terminal:

- Calm, readable, content-first layout.
- Clear hierarchy between high-level summaries and deeper explanations.
- Muted financial UI styling with restrained accent colors.
- Cards only for repeated content or framed content blocks.
- Charts should support understanding, not imply actionable signals.
- Risk and disclaimer copy should be visible but not alarmist.

## 8. Current Implementation Notes

- The current HTML page uses a fixed NVIDIA research narrative as a demo.
- The chat panel calls the backend and falls back to local keyword answers.
- The backend is dependency-light and uses Node's built-in HTTP server.
- Zhipu integration is optional through `ZHIPU_API_KEY`.
- Research generation exists as a backend foundation but is not yet wired into a full search-driven dynamic frontend flow.

## 9. Open Questions For Future Product Decisions

- The next product milestone should prioritize a real search-driven research flow while keeping the NVIDIA page as the default example.
- Should Fin mind support multiple research modes, such as beginner mode and analyst mode?
- Which data source should become the first external ingestion: filings, earnings transcripts, market data, or news?
- Should saved research histories and user notes be included before deeper external data ingestion?
