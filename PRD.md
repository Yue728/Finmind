# Fin mind PRD

## 1. Product Name

Fin mind is an AI-assisted investment research learning tool for ordinary investors.

## 2. Product Vision

Fin mind helps users understand a company, industry, or investment theme through clear research structure, plain-language explanations, risk framing, and follow-up questions. It does not provide buy/sell advice, price targets, stop-loss levels, short-term predictions, or portfolio instructions.

The product is intended to support many companies, industries, and investment themes through a search-first experience. NVIDIA is only the first example dataset and default demo used to validate the research experience, agent workflow, safety boundaries, and frontend presentation model.

## 3. Target Users

- Ordinary investors who want to understand a company before forming their own view.
- Beginner to intermediate investors who find financial terms, filings, and news overwhelming.
- Users who want a research assistant that explains business logic and risk instead of giving trading signals.

## 4. Core User Need

Users do not just need more financial information. They need help turning scattered information into a clear understanding framework:

- What does the company do?
- How does it make money?
- Where is it positioned in the industry chain?
- What has changed historically?
- What expectations are embedded in the market narrative?
- What future drivers matter most?
- What could invalidate the bull case?
- Which news items matter, and which are noise?

## 5. Current Product Scope

### 5.1 Search-First Research Experience

Users should be able to enter a company, industry, or investment theme and receive a structured research page. The current implementation uses NVIDIA as the first example and includes:

- Company overview in plain language.
- Business and revenue structure explanation.
- Industry-chain position.
- Historical financial and price movement overview.
- Basic term explanations such as valuation percentile, maximum drawdown, gross margin, candlestick chart, moving average, turnover, and volatility.
- Future growth drivers and assumptions.
- Risk checklist.
- Recent event interpretation framework.

### 5.2 AI Follow-Up Assistant

Users can click preset questions or type their own follow-up questions. The assistant should:

- Answer in plain language.
- Base answers on retrieved local research context when available.
- Refuse direct trading advice.
- State uncertainty when data is insufficient.
- Keep the answer focused on business, industry, financial quality, risks, and research method.

### 5.3 Backend Research Agent Foundation

The backend provides:

- `POST /api/chat` for page follow-up questions.
- `POST /api/research` for full research generation from a user query.
- Local retrieval over the research SOP, schema, and sample NVIDIA payload.
- Optional Zhipu API integration through environment variables.
- Local fallback behavior when no API key is configured.

## 6. User Journey

1. User lands on Fin mind and sees a search input plus the product safety disclaimer.
2. User searches for a company, industry, or theme, such as "NVIDIA", "AI chips", "cloud computing", or "new energy vehicles".
3. Fin mind identifies the research object and generates or loads a structured research page.
4. User scans high-level modules: overview, business model or industry structure, historical performance, price or market context where relevant, drivers, risks, and recent events.
5. User clicks module-specific questions to go deeper.
6. User asks custom follow-up questions in the chat panel.
7. The assistant explains the topic without giving trading instructions.
8. User leaves with a clearer research framework and a list of variables to track.

## 7. Safety And Compliance Boundaries

Fin mind must consistently state that content is for learning and research only. The product must not:

- Tell users whether to buy, sell, hold, add, reduce, or short.
- Provide target prices, stop-loss, take-profit, or short-term price predictions.
- Present historical charts as trading signals.
- Claim real-time accuracy when the data is not refreshed.
- Hide uncertainty or invent data.

## 8. Success Criteria

The prototype is successful if:

- A user can search for a research object and understand the resulting company, industry, or theme without needing prior finance knowledge.
- The NVIDIA example proves the target depth and presentation quality for future entities.
- The assistant refuses trading-advice questions while still being helpful.
- The frontend clearly separates business explanation, historical observation, future assumptions, and risk.
- The backend can run locally with no API key and can call Zhipu when configured.
- Future developers can add more companies or data sources without rewriting the whole app.

## 9. Out Of Scope For The Current Prototype

- Brokerage integration.
- User accounts and portfolios.
- Real-time market data.
- Automated buy/sell recommendations.
- Personalized financial advice.
- Production-grade multi-company coverage beyond the first dynamic search flow.
- Production-grade data ingestion from filings, transcripts, news, and market feeds.

## 10. Open Product Questions

- Which market should be prioritized after the NVIDIA example: US tech stocks, Hong Kong stocks, A-shares, ETFs, or industries/themes?
- Should the user experience focus more on beginner education, serious research workflow, or both with separate modes?
- Which data sources are acceptable for the next phase: official filings only, selected news sources, paid APIs, or user-provided documents?
